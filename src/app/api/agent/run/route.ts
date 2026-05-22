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
  formatUSDC,
} from "@/lib/x402/constants";
import { emitSSE } from "@/lib/sse/emitter";
import {
  logAgentTask,
  logTransaction,
  updateTaskStatus,
} from "@/lib/firebase/collections";
import { recordPayment } from "@/lib/blockchain/registry";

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
    const taskId = await logAgentTask({
      sessionId,
      taskDescription: task,
      status: "running",
      services: [],
      totalCost: "0",
    });

    // ─── Phase 1: AI Generation ───────────────
    emitSSE(sessionId, {
      step: "generating",
      message: "AI is generating your content...",
    });

    const aiResult = await runUnifiedOrchestrator(task);

    emitSSE(sessionId, {
      step: "draft_complete",
      draft: aiResult.article,
    });

    // ─── Phase 2: Build service results ────────
    const grammarResult = buildGrammarResult(aiResult.article, aiResult.grammar);
    const seoResult = buildSEOResult(aiResult.article, aiResult.seo);
    const imageResult = await findStockImage(aiResult.imageQuery);

    // ─── Phase 3: Parallel x402 Payments ──────────────
    const wallet = getAgentWallet();
    const servicePayloads = [
      { name: "grammar_check", result: grammarResult as unknown as Record<string, unknown> },
      { name: "seo_analysis", result: seoResult as unknown as Record<string, unknown> },
      { name: "stock_image", result: imageResult as unknown as Record<string, unknown> },
    ];

    let totalCostBigInt = 0n;

    // Execute all 3 payments in parallel
    const paymentPromises = servicePayloads.map(async (svc) => {
      const price = SERVICE_PRICES[svc.name] || "0.01";
      const label = SERVICE_LABELS[svc.name] || svc.name;
      const amount = parseUSDC(price);

      emitSSE(sessionId, { step: "paying", service: label, price });

      const payment = await signTransferAuthorization(wallet, RECIPIENT_ADDRESS, amount, MORPH_CONFIG.usdc);
      const settlement = await verifyAndSettle(payment, RECIPIENT_ADDRESS, amount);

      if (!settlement.success) {
        throw new Error(settlement.error || "Settlement failed");
      }

      const txHash = settlement.txHash || "";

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

      recordPayment(RECIPIENT_ADDRESS, amount, svc.name).catch((err) =>
        console.warn("[agent] Registry recordPayment failed (non-critical):", err)
      );

      emitSSE(sessionId, {
        step: "paid",
        service: label,
        txHash,
        cost: price,
        result: { result: svc.result },
      });

      return {
        service: svc.name,
        data: { result: svc.result },
        txHash,
        cost: price,
        amountBigInt: amount,
      };
    });

    const paymentResults = await Promise.allSettled(paymentPromises);
    const results: Array<{ service: string; data: Record<string, unknown>; txHash: string; cost: string }> = [];

    for (let i = 0; i < paymentResults.length; i++) {
      const res = paymentResults[i];
      const svc = servicePayloads[i];
      const label = SERVICE_LABELS[svc.name] || svc.name;

      if (res.status === "fulfilled") {
        results.push({
          service: res.value.service,
          data: res.value.data,
          txHash: res.value.txHash,
          cost: res.value.cost,
        });
        totalCostBigInt += res.value.amountBigInt;
      } else {
        const errMsg = res.reason instanceof Error ? res.reason.message : "Service payment failed";
        console.error(`[agent] Service ${svc.name} failed:`, errMsg);
        emitSSE(sessionId, { step: "error", message: `${label} failed: ${errMsg}` });
      }
    }

    // ─── Phase 4: Finalize ─────────────────────────────────────────
    const totalCostStr = formatUSDC(totalCostBigInt);

    await updateTaskStatus(taskId, {
      status: "completed",
      draft: aiResult.article,
      totalCost: totalCostStr,
      completedAt: new Date(),
      services: results.map((r) => ({
        name: r.service,
        status: "completed" as const,
        txHash: r.txHash,
        cost: r.cost,
      })),
    });

    emitSSE(sessionId, { step: "complete", totalCost: totalCostStr, taskId });

    return NextResponse.json({
      success: true,
      taskId,
      draft: aiResult.article,
      results,
      totalCost: totalCostStr,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Agent task failed";
    console.error("[agent/run] Error:", message);
    emitSSE(sessionId, { step: "error", message });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
