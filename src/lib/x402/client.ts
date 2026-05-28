import { Wallet } from "ethers";
import { executeNativeTransfer } from "./verify";
import { parseETH } from "./constants";

/**
 * x402-aware fetch client for the AI agent.
 *
 * Handles the full x402 payment flow:
 * 1. Makes initial request to the paywalled endpoint
 * 2. If 402 received, executes native ETH transfer
 * 3. Retries request with X-PAYMENT header containing txHash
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

  const { payTo, maxAmountRequired } = accept;
  const amount = parseETH(maxAmountRequired);

  // Step 3: Execute native ETH transfer
  const settlement = await executeNativeTransfer(wallet, payTo, amount);
  if (!settlement.success || !settlement.txHash) {
    throw new Error(settlement.error || "Payment failed");
  }

  // Step 4: Retry with X-PAYMENT header containing txHash
  const paidResponse = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Accept: "application/json",
      "X-PAYMENT": JSON.stringify({ txHash: settlement.txHash }),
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
    txHash: (data as { txHash?: string }).txHash || settlement.txHash,
    cost: maxAmountRequired,
  };
}

