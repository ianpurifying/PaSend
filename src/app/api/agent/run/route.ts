import { NextResponse } from "next/server";
import { runAgentDecision } from "@/lib/ai/gemini";
import { x402Fetch } from "@/lib/x402/client";
import { getAgentWallet } from "@/lib/blockchain/wallet";
import { SERVICE_PRICES, SERVICE_LABELS } from "@/lib/x402/constants";
import { emitSSE } from "@/lib/sse/emitter";
import {
  logAgentTask,
  logTransaction,
  updateTaskStatus,
} from "@/lib/firebase/collections";
import { recordPayment } from "@/lib/blockchain/registry";
import { parseUSDC, RECIPIENT_ADDRESS } from "@/lib/x402/constants";

/**
 * POST /api/agent/run
 *
 * Main entry point for running an AI agent task.
 * Flow:
 * 1. Call Gemini to generate draft + decide services
 * 2. Execute each service via x402 payment
 * 3. Log everything to Firestore
 * 4. Emit SSE events for real-time dashboard updates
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

    // 2. Call Gemini to generate draft + decide services
    emitSSE(sessionId, {
      step: "generating",
      message: "AI is generating your content...",
    });

    const { draft, serviceCalls } = await runAgentDecision(task);

    emitSSE(sessionId, {
      step: "draft_complete",
      draft,
    });

    // 3. Execute each service call via x402 payment
    const wallet = getAgentWallet();
    const baseUrl = getBaseUrl(req);
    const results: Array<{
      service: string;
      data: Record<string, unknown>;
      txHash: string;
      cost: string;
    }> = [];

    for (const call of serviceCalls) {
      const serviceName = call.name;
      const price = SERVICE_PRICES[serviceName] || "0.01";

      emitSSE(sessionId, {
        step: "paying",
        service: SERVICE_LABELS[serviceName] || serviceName,
        price,
      });

      try {
        // Build service URL
        const serviceUrl = buildServiceUrl(
          baseUrl,
          serviceName,
          call.args as Record<string, unknown>
        );

        // Execute x402 payment + service call
        const { data, txHash, cost } = await x402Fetch(serviceUrl, wallet);

        // Log transaction to Firestore
        await logTransaction({
          taskId,
          service: serviceName as "grammar_check" | "seo_analysis" | "stock_image",
          amount: cost || price,
          txHash,
          fromAddress: wallet.address,
          toAddress: RECIPIENT_ADDRESS,
          timestamp: new Date(),
          status: "confirmed",
        });

        // Record on-chain (non-blocking — don't let registry failure break the demo)
        recordPayment(
          RECIPIENT_ADDRESS,
          parseUSDC(price),
          serviceName
        ).catch((err) =>
          console.warn(`[agent] Registry recordPayment failed (non-critical):`, err)
        );

        results.push({ service: serviceName, data, txHash, cost: cost || price });

        emitSSE(sessionId, {
          step: "paid",
          service: SERVICE_LABELS[serviceName] || serviceName,
          txHash,
          cost: cost || price,
          result: data,
        });
      } catch (serviceError: unknown) {
        const errMsg =
          serviceError instanceof Error
            ? serviceError.message
            : "Service call failed";
        console.error(`[agent] Service ${serviceName} failed:`, errMsg);

        emitSSE(sessionId, {
          step: "error",
          message: `${SERVICE_LABELS[serviceName] || serviceName} failed: ${errMsg}`,
        });
      }
    }

    // 4. Calculate total cost
    const totalCost = results
      .reduce((sum, r) => sum + parseFloat(r.cost), 0)
      .toFixed(2);

    // 5. Update task in Firestore
    await updateTaskStatus(taskId, {
      status: "completed",
      draft,
      totalCost,
      completedAt: new Date(),
      services: results.map((r) => ({
        name: r.service,
        status: "completed" as const,
        txHash: r.txHash,
        cost: r.cost,
      })),
    });

    // 6. Emit completion event
    emitSSE(sessionId, {
      step: "complete",
      totalCost,
      taskId,
    });

    return NextResponse.json({
      success: true,
      taskId,
      draft,
      results,
      totalCost,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Agent task failed";
    console.error("[agent/run] Error:", message);

    emitSSE(sessionId, {
      step: "error",
      message,
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Get the base URL of the current deployment
 */
function getBaseUrl(req: Request): string {
  const url = new URL(req.url);
  return `${url.protocol}//${url.host}`;
}

/**
 * Build the service endpoint URL with query parameters
 */
function buildServiceUrl(
  baseUrl: string,
  serviceName: string,
  args: Record<string, unknown>
): string {
  const serviceRoutes: Record<string, string> = {
    grammar_check: "/api/services/grammar-check",
    seo_analysis: "/api/services/seo-analysis",
    stock_image: "/api/services/stock-image",
  };

  const route = serviceRoutes[serviceName];
  if (!route) throw new Error(`Unknown service: ${serviceName}`);

  const url = new URL(route, baseUrl);

  // Map function args to query parameters
  if (serviceName === "stock_image" && args.query) {
    url.searchParams.set("query", String(args.query));
  } else if (args.text) {
    url.searchParams.set("text", String(args.text));
  }

  return url.toString();
}
