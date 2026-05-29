import { NextResponse } from "next/server";
import { runUnifiedOrchestrator } from "@/lib/ai/gemini";
import { buildGrammarResult } from "@/lib/services/grammar";
import { buildSEOResult } from "@/lib/services/seo";
import { findStockImage } from "@/lib/services/image";
import { executeNativeTransfer } from "@/lib/x402/verify";
import { getAgentSigner } from "@/lib/blockchain/wallet";
import {
  SERVICE_PRICES,
  SERVICE_LABELS,
  RECIPIENT_ADDRESS,
  parseETH,
  formatETH,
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

    // ─── Phase 3: SEQUENTIAL x402 Payments ──────────────
    // Use NonceManager to avoid nonce conflicts between transactions.
    // Payments MUST be sequential — parallel sends with the same wallet
    // cause REPLACEMENT_UNDERPRICED errors because multiple txns share a nonce.
    const signer = getAgentSigner();
    const walletAddress = await signer.getAddress();

    const servicePayloads = [
      { name: "grammar_check", result: grammarResult as unknown as Record<string, unknown> },
      { name: "seo_analysis", result: seoResult as unknown as Record<string, unknown> },
      { name: "stock_image", result: imageResult as unknown as Record<string, unknown> },
    ];

    let totalCostBigInt = 0n;
    const results: Array<{ service: string; data: Record<string, unknown>; txHash: string; cost: string }> = [];

    // ── Pre-flight balance check ──
    // Calculate total ETH needed for all service payments + gas buffer
    const totalServiceCost = servicePayloads.reduce((sum, svc) => {
      return sum + parseETH(SERVICE_PRICES[svc.name] || "0.000003");
    }, 0n);
    const GAS_BUFFER = parseETH("0.0005"); // ~0.0005 ETH buffer for gas across 3 txns
    const totalNeeded = totalServiceCost + GAS_BUFFER;

    const walletBalance = await signer.provider!.getBalance(walletAddress);
    if (walletBalance < totalNeeded) {
      const balStr = formatETH(walletBalance);
      const neededStr = formatETH(totalNeeded);
      const errMsg = `Agent wallet has insufficient funds: ${balStr} ETH available, ~${neededStr} ETH needed. Please fund the agent wallet at ${walletAddress} on Morph Hoodi Testnet.`;
      console.error(`[agent] ${errMsg}`);
      emitSSE(sessionId, { step: "error", message: errMsg });

      await updateTaskStatus(taskId, {
        status: "failed" as "completed",
        draft: aiResult.article,
        totalCost: "0",
        completedAt: new Date(),
        services: [],
      });

      return NextResponse.json({ error: errMsg }, { status: 402 });
    }

    // Execute payments one-by-one, waiting for each to confirm before the next
    for (const svc of servicePayloads) {
      const price = SERVICE_PRICES[svc.name] || "0.000003";
      const label = SERVICE_LABELS[svc.name] || svc.name;
      const amount = parseETH(price);

      emitSSE(sessionId, { step: "paying", service: label, price });

      try {
        const settlement = await executeNativeTransfer(signer, RECIPIENT_ADDRESS, amount);

        if (!settlement.success) {
          const errMsg = settlement.error || "Settlement failed";
          console.error(`[agent] Service ${svc.name} failed:`, errMsg);
          emitSSE(sessionId, { step: "error", message: `${label} failed: ${errMsg}` });
          continue; // Skip this service but keep going
        }

        const txHash = settlement.txHash || "";

        // Log to Firestore (fire-and-forget-safe — don't block the loop)
        logTransaction({
          taskId,
          service: svc.name as "grammar_check" | "seo_analysis" | "stock_image",
          amount: price,
          txHash,
          fromAddress: walletAddress,
          toAddress: RECIPIENT_ADDRESS,
          timestamp: new Date(),
          status: "confirmed",
        }).catch((err) =>
          console.warn("[agent] logTransaction failed (non-critical):", err)
        );

        // On-chain registry (non-critical, fire-and-forget)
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

        results.push({
          service: svc.name,
          data: { result: svc.result },
          txHash,
          cost: price,
        });
        totalCostBigInt += amount;
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Service payment failed";
        console.error(`[agent] Service ${svc.name} failed:`, errMsg);
        emitSSE(sessionId, { step: "error", message: `${label} failed: ${errMsg}` });
        // Continue to next service
      }
    }

    // ─── Phase 4: Finalize ─────────────────────────────────────────
    const totalCostStr = formatETH(totalCostBigInt);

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
