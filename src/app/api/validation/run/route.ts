import { NextResponse } from "next/server";
import { validateProof } from "@/lib/validation/engine";

/**
 * POST /api/validation/run
 * Body: { proofId: string }
 * Normally this would be triggered by a Cloud Function / Webhook when a proof is submitted,
 * but for this application we expose it as an endpoint that can be called.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { proofId } = body;

    if (!proofId) {
      return NextResponse.json({ error: "proofId is required" }, { status: 400 });
    }

    // Run the validation process asynchronously so we don't block
    // In a real production system this would be pushed to a queue
    validateProof(proofId).catch(console.error);

    return NextResponse.json({ success: true, message: "Validation started" }, { status: 202 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to trigger validation";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
