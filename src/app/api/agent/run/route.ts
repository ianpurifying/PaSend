import { NextResponse } from "next/server";
import { runUnifiedOrchestrator } from "@/lib/ai/gemini";
import { buildGrammarResult } from "@/lib/services/grammar";
import { buildSEOResult } from "@/lib/services/seo";
import { findStockImage } from "@/lib/services/image";
import { signTransferAuthorization, verifyAndSettle } from "@/lib/x402/verify";
import { getAgentWallet } from "@/lib/blockchain/wallet";
import {
  SERVICE_PRICES,
  SERVICE_LABELS,
  RECIPIENT_ADDRESS,
  MORPH_CONFIG,
  parseUSDC,
} from "@/lib/x402/constants";
import { emitSSE } from "@/lib/sse/emitter";
import {
  logAgentTask,
  logTransaction,
  updateTaskStatus,
} from "@/lib/firebase/collections";
import { recordPayment } from "@/lib/blockchain/registry";

/**
 * POST /api/agent/run
 *
 * Refactored single-orchestrator architecture:
 * 1. ONE Gemini call → article + grammar + seo + imageQuery
 * 2. Local analysis merged with AI SEO data
 * 3. Direct internal function calls (no HTTP round-trips)
 * 4. Sequential x402 payments with inline signing + settlement
 */
export async function POST(req: Request) {
  const { task, sessionId } = (await req.json()) as {
    task: string;
    sessionId: string;
  };

  if (!task || !sessionId) {
    return NextResponse.json(
      { error: "Missing 'task' or 'sessionId'" },
      { status: 400 }
    );
  }

  try {
    // 1. Create task record in Firestore
    const taskId = await logAgentTask({
      sessionId,
      taskDescription: task,
      status: "running",
      services: [],
      totalCost: "0",
    });

    // ─── Phase 1: AI Generation (single Gemini call) ───────────────
    emitSSE(sessionId, {
      step: "generating",
      message: "AI is generating your content...",
    });

    const aiResult = await runUnifiedOrchestrator(task);

    emitSSE(sessionId, {
      step: "draft_complete",
      draft: aiResult.article,
    });

    // ─── Phase 2: Build service results (internal, no HTTP) ────────
    const grammarResult = buildGrammarResult(aiResult.article, aiResult.grammar);
    const seoResult = buildSEOResult(aiResult.article, aiResult.seo);
    const imageResult = await findStockImage(aiResult.imageQuery);

    // ─── Phase 3: x402 Payments (sequential, inline) ──────────────
    const wallet = getAgentWallet();
    const results: Array<{
      service: string;
      data: Record<string, unknown>;
      txHash: string;
      cost: string;
    }> = [];

    // Define the 3 services and their pre-computed results
    const servicePayloads: Array<{
      name: string;
      result: Record<string, unknown>;
    }> = [
      { name: "grammar_check", result: grammarResult as unknown as Record<string, unknown> },
      { name: "seo_analysis", result: seoResult as unknown as Record<string, unknown> },
      { name: "stock_image", result: imageResult as unknown as Record<string, unknown> },
    ];

    for (const svc of servicePayloads) {
      const price = SERVICE_PRICES[svc.name] || "0.01";
      const label = SERVICE_LABELS[svc.name] || svc.name;

      emitSSE(sessionId, {
        step: "paying",
        service: label,
        price,
      });

      try {
        // Sign EIP-3009 authorization
        const amount = parseUSDC(price);
        const payment = await signTransferAuthorization(
          wallet,
          RECIPIENT_ADDRESS,
          amount,
          MORPH_CONFIG.usdc
        );

        // Verify and settle on-chain
        const settlement = await verifyAndSettle(
          payment,
          RECIPIENT_ADDRESS,
          amount
        );

        if (!settlement.success) {
          throw new Error(settlement.error || "Settlement failed");
        }

        const txHash = settlement.txHash || "";

        // Log to Firestore
        await logTransaction({
          taskId,
          service: svc.name as "grammar_check" | "seo_analysis" | "stock_image",
          amount: price,
          txHash,
          fromAddress: wallet.address,
          toAddress: RECIPIENT_ADDRESS,
          timestamp: new Date(),
          status: "confirmed",
        });

        // Record on-chain (non-blocking)
        recordPayment(RECIPIENT_ADDRESS, amount, svc.name).catch((err) =>
          console.warn("[agent] Registry recordPayment failed (non-critical):", err)
        );

        results.push({
          service: svc.name,
          data: { result: svc.result },
          txHash,
          cost: price,
        });

        emitSSE(sessionId, {
          step: "paid",
          service: label,
          txHash,
          cost: price,
          result: { result: svc.result },
        });
      } catch (serviceError: unknown) {
        const errMsg =
          serviceError instanceof Error
            ? serviceError.message
            : "Service payment failed";
        console.error(`[agent] Service ${svc.name} failed:`, errMsg);

        emitSSE(sessionId, {
          step: "error",
          message: `${label} failed: ${errMsg}`,
        });
      }
    }

    // ─── Phase 4: Finalize ─────────────────────────────────────────
    const totalCost = results
      .reduce((sum, r) => sum + parseFloat(r.cost), 0)
      .toFixed(2);

    await updateTaskStatus(taskId, {
      status: "completed",
      draft: aiResult.article,
      totalCost,
      completedAt: new Date(),
      services: results.map((r) => ({
        name: r.service,
        status: "completed" as const,
        txHash: r.txHash,
        cost: r.cost,
      })),
    });

    emitSSE(sessionId, {
      step: "complete",
      totalCost,
      taskId,
    });

    return NextResponse.json({
      success: true,
      taskId,
      draft: aiResult.article,
      results,
      totalCost,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Agent task failed";
    console.error("[agent/run] Error:", message);

    emitSSE(sessionId, {
      step: "error",
      message,
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
