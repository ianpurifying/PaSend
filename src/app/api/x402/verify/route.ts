import { NextRequest, NextResponse } from "next/server";
import { verifyAndSettle, PaymentPayload } from "@/lib/x402/verify";
import { parseUSDC, RECIPIENT_ADDRESS } from "@/lib/x402/constants";

/**
 * POST /api/x402/verify
 *
 * Self-hosted facilitator endpoint.
 * Called internally by the x402 middleware to verify and settle payments.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { payment, expectedAmount, expectedRecipient } = body as {
      payment: PaymentPayload;
      expectedAmount: string;
      expectedRecipient?: string;
    };

    if (!payment) {
      return NextResponse.json(
        { error: "Missing payment payload" },
        { status: 400 }
      );
    }

    const amount = parseUSDC(expectedAmount || "0");
    const recipient = expectedRecipient || RECIPIENT_ADDRESS;

    const result = await verifyAndSettle(payment, recipient, amount);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      txHash: result.txHash,
      blockNumber: result.blockNumber,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
