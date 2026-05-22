import { Wallet } from "ethers";
import { signTransferAuthorization } from "./verify";
import { MORPH_CONFIG, parseUSDC } from "./constants";

/**
 * x402-aware fetch client for the AI agent.
 *
 * Handles the full x402 payment flow:
 * 1. Makes initial request to the paywalled endpoint
 * 2. If 402 received, signs EIP-3009 authorization with agent wallet
 * 3. Retries request with X-PAYMENT header containing signed auth
 * 4. Returns the final response
 */
export async function x402Fetch(
  url: string,
  wallet: Wallet,
  options: RequestInit = {}
): Promise<{
  data: Record<string, unknown>;
  txHash: string;
  cost: string;
}> {
  // Step 1: Make initial request (expect 402)
  const initialResponse = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Accept: "application/json",
    },
  });

  // If not 402, the endpoint isn't paywalled (unexpected but handle it)
  if (initialResponse.status !== 402) {
    if (initialResponse.ok) {
      const data = await initialResponse.json();
      return { data, txHash: "", cost: "0" };
    }
    throw new Error(
      `Unexpected response: ${initialResponse.status} ${initialResponse.statusText}`
    );
  }

  // Step 2: Parse 402 payment requirements
  const paymentRequired = await initialResponse.json();
  const accept = paymentRequired.accepts?.[0];

  if (!accept) {
    throw new Error("402 response missing payment requirements");
  }

  const { payTo, maxAmountRequired, asset } = accept;
  const amount = parseUSDC(maxAmountRequired);
  const usdcAddress = asset || MORPH_CONFIG.usdc;

  // Step 3: Sign EIP-3009 authorization
  const payment = await signTransferAuthorization(
    wallet,
    payTo,
    amount,
    usdcAddress
  );

  // Step 4: Retry with X-PAYMENT header
  const paidResponse = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Accept: "application/json",
      "X-PAYMENT": JSON.stringify(payment),
    },
  });

  if (!paidResponse.ok) {
    const errBody = await paidResponse.json().catch(() => ({}));
    throw new Error(
      `Payment failed: ${paidResponse.status} — ${
        (errBody as { error?: string }).error || paidResponse.statusText
      }`
    );
  }

  const data = await paidResponse.json();

  return {
    data,
    txHash: (data as { txHash?: string }).txHash || "",
    cost: maxAmountRequired,
  };
}
