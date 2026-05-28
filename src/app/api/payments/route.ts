import { NextResponse } from "next/server";
import { getWalletFromRequest } from "@/lib/auth/wallet";
import {
  getPaymentsByAddress,
  getAllPaymentsForAddress,
} from "@/lib/firebase/paymentHistory";

/**
 * GET /api/payments?role=client|freelancer
 * Returns payment history for the requesting wallet address.
 */
export async function GET(req: Request) {
  try {
    const walletAddress = getWalletFromRequest(req);
    if (!walletAddress) {
      return NextResponse.json(
        { error: "Wallet required" },
        { status: 401 }
      );
    }

    const url = new URL(req.url);
    const role = url.searchParams.get("role") as
      | "client"
      | "freelancer"
      | null;
    const limit = parseInt(url.searchParams.get("limit") || "50", 10);

    let payments;
    if (role === "client" || role === "freelancer") {
      payments = await getPaymentsByAddress(walletAddress, role, limit);
    } else {
      // Return all payments (sent + received) if no role specified
      payments = await getAllPaymentsForAddress(walletAddress, limit);
    }

    return NextResponse.json({
      payments: payments.map((p) => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
      })),
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch payments";
    console.error("[payments] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
