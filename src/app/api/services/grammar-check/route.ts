import { NextResponse } from "next/server";
import { withPaywall } from "@/lib/x402/paywall";
import { checkGrammar } from "@/lib/services/grammar";

export const GET = withPaywall("grammar_check", async (req, paymentInfo) => {
  const url = new URL(req.url);
  const text = url.searchParams.get("text") ?? "";

  if (!text) {
    return NextResponse.json(
      { error: "Missing 'text' query parameter" },
      { status: 400 }
    );
  }

  const result = await checkGrammar(text);

  return NextResponse.json({
    service: "grammar_check",
    result,
    cost: paymentInfo.price,
    txHash: paymentInfo.txHash,
    blockNumber: paymentInfo.blockNumber,
    paidBy: paymentInfo.from,
  });
});
