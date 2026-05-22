import { NextResponse } from "next/server";
import { withPaywall } from "@/lib/x402/paywall";
import { findStockImage } from "@/lib/services/image";

export const GET = withPaywall("stock_image", async (req, paymentInfo) => {
  const url = new URL(req.url);
  const query = url.searchParams.get("query") ?? "";

  if (!query) {
    return NextResponse.json(
      { error: "Missing 'query' query parameter" },
      { status: 400 }
    );
  }

  const result = await findStockImage(query);

  return NextResponse.json({
    service: "stock_image",
    result,
    cost: paymentInfo.price,
    txHash: paymentInfo.txHash,
    blockNumber: paymentInfo.blockNumber,
    paidBy: paymentInfo.from,
  });
});
