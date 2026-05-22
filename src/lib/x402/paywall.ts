import { NextResponse } from "next/server";
import {
  SERVICE_PRICES,
  RECIPIENT_ADDRESS,
  MORPH_CONFIG,
  parseUSDC,
} from "./constants";
import { verifyAndSettle, PaymentPayload } from "./verify";

/**
 * Payment info returned to the route handler after successful verification
 */
export interface PaymentInfo {
  txHash: string;
  blockNumber: number;
  price: string;
  from: string;
}

/**
 * Wraps a Next.js route handler with x402 paywall logic.
 *
 * Usage:
 *   export const GET = withPaywall("grammar_check", async (req, paymentInfo) => {
 *     // paymentInfo.txHash, paymentInfo.price available here
 *     return Response.json({ result: "...", ...paymentInfo });
 *   });
 */
export function withPaywall(
  serviceType: string,
  handler: (req: Request, paymentInfo: PaymentInfo) => Promise<Response>
) {
  return async (req: Request): Promise<Response> => {
    const price = SERVICE_PRICES[serviceType];
    if (!price) {
      return NextResponse.json(
        { error: `Unknown service: ${serviceType}` },
        { status: 500 }
      );
    }

    // Check for X-PAYMENT header
    const paymentHeader = req.headers.get("x-payment");

    if (!paymentHeader) {
      // Return 402 Payment Required with payment requirements
      return NextResponse.json(
        {
          x402Version: 1,
          error: "Payment Required",
          accepts: [
            {
              scheme: "exact",
              network: "morph-hoodi",
              chainId: MORPH_CONFIG.chainId,
              asset: MORPH_CONFIG.usdc,
              payTo: RECIPIENT_ADDRESS,
              maxAmountRequired: price,
              resource: req.url,
              description: `Pay ${price} USDC for ${serviceType}`,
              mimeType: "application/json",
              outputSchema: null,
              extra: {
                name: "USDC",
                decimals: 6,
                version: "1",
              },
            },
          ],
        },
        {
          status: 402,
          headers: {
            "X-Payment-Required": "true",
          },
        }
      );
    }

    // Parse payment payload
    let payment: PaymentPayload;
    try {
      payment = JSON.parse(paymentHeader);
    } catch {
      return NextResponse.json(
        { error: "Invalid X-PAYMENT header format" },
        { status: 400 }
      );
    }

    // Verify and settle payment
    const expectedAmount = parseUSDC(price);
    const result = await verifyAndSettle(payment, RECIPIENT_ADDRESS, expectedAmount);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Payment verification failed" },
        { status: 402 }
      );
    }

    // Payment verified — call the actual handler
    const paymentInfo: PaymentInfo = {
      txHash: result.txHash!,
      blockNumber: result.blockNumber!,
      price,
      from: payment.from,
    };

    return handler(req, paymentInfo);
  };
}
