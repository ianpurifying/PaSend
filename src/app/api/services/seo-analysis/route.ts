import { NextResponse } from "next/server";
import { withPaywall } from "@/lib/x402/paywall";
import { analyzeSEO } from "@/lib/services/seo";

export const GET = withPaywall("seo_analysis", async (req, paymentInfo) => {
  const url = new URL(req.url);
  const text = url.searchParams.get("text") ?? "";

  if (!text) {
    return NextResponse.json(
      { error: "Missing 'text' query parameter" },
      { status: 400 }
    );
  }

  const result = await analyzeSEO(text);

  return NextResponse.json({
    service: "seo_analysis",
    result,
    cost: paymentInfo.price,
    txHash: paymentInfo.txHash,
    blockNumber: paymentInfo.blockNumber,
    paidBy: paymentInfo.from,
  });
});
