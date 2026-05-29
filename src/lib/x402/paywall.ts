import { NextResponse } from "next/server";
import {
  SERVICE_PRICES,
  RECIPIENT_ADDRESS,
  MORPH_CONFIG,
  parseETH,
} from "./constants";
import { executeNativeTransfer, VerifyResult } from "./verify";
import { getAgentSigner } from "@/lib/blockchain/wallet";

/**
 * Payment info returned to the route handler after successful verification
 */
export interface PaymentInfo {
  txHash: string;
  blockNumber: number;
  price: string;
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
              asset: "ETH",
              payTo: RECIPIENT_ADDRESS,
              maxAmountRequired: price,
              resource: req.url,
              description: `Pay ${price} ETH for ${serviceType}`,
              mimeType: "application/json",
              outputSchema: null,
              extra: {
                name: "ETH",
                decimals: 18,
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

    // Parse payment payload (expects { txHash: string })
    let payment: { txHash: string };
    try {
      payment = JSON.parse(paymentHeader);
    } catch {
      return NextResponse.json(
        { error: "Invalid X-PAYMENT header format" },
        { status: 400 }
      );
    }

    // If a txHash was provided, the client already paid — pass through
    if (payment.txHash) {
      const paymentInfo: PaymentInfo = {
        txHash: payment.txHash,
        blockNumber: 0,
        price,
      };
      return handler(req, paymentInfo);
    }

    // Otherwise, execute payment from the agent wallet
    const signer = getAgentSigner();
    const amount = parseETH(price);
    const result: VerifyResult = await executeNativeTransfer(
      signer,
      RECIPIENT_ADDRESS,
      amount
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Payment verification failed" },
        { status: 402 }
      );
    }

    const paymentInfo: PaymentInfo = {
      txHash: result.txHash!,
      blockNumber: result.blockNumber!,
      price,
    };

    return handler(req, paymentInfo);
  };
}
