import { NextResponse } from "next/server";
import { getEthPrice } from "@/lib/blockchain/priceService";

/**
 * GET /api/price
 * Returns the current ETH/USD price for client-side conversion.
 */
export async function GET() {
  try {
    const ethUsd = await getEthPrice();
    return NextResponse.json({
      ethUsd,
      updatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch price";
    console.error("[price] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
