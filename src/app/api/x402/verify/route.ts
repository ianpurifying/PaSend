import { NextRequest, NextResponse } from "next/server";
import { parseETH, RECIPIENT_ADDRESS, MORPH_CONFIG } from "@/lib/x402/constants";
import { ethers } from "ethers";

/**
 * POST /api/x402/verify
 *
 * Self-hosted facilitator endpoint.
 * Called internally by the x402 middleware to verify native ETH payments via txHash.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { payment, expectedAmount, expectedRecipient } = body as {
      payment: { txHash: string };
      expectedAmount: string;
      expectedRecipient?: string;
    };

    if (!payment || !payment.txHash) {
      return NextResponse.json(
        { error: "Missing txHash in payment payload" },
        { status: 400 }
      );
    }

    const amount = parseETH(expectedAmount || "0");
    const recipient = expectedRecipient || RECIPIENT_ADDRESS;

    // Verify transaction on-chain
    const provider = new ethers.JsonRpcProvider(MORPH_CONFIG.rpc);
    const tx = await provider.getTransaction(payment.txHash);
    
    if (!tx) {
      return NextResponse.json(
        { error: "Transaction not found on network" },
        { status: 400 }
      );
    }
    
    const receipt = await provider.getTransactionReceipt(payment.txHash);
    
    if (!receipt || receipt.status !== 1) {
      return NextResponse.json(
        { error: "Transaction failed or reverted" },
        { status: 400 }
      );
    }

    if (tx.to?.toLowerCase() !== recipient.toLowerCase()) {
      return NextResponse.json(
        { error: "Payment recipient mismatch" },
        { status: 400 }
      );
    }

    if (tx.value < amount) {
      return NextResponse.json(
        { error: `Insufficient payment: got ${tx.value.toString()}, need ${amount.toString()}` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

