import { Wallet, Signer } from "ethers";

/**
 * Result of payment verification and settlement
 */
export interface VerifyResult {
  success: boolean;
  txHash?: string;
  blockNumber?: number;
  error?: string;
}

/**
 * Execute a native ETH transfer from the agent wallet/signer to the recipient.
 *
 * Accepts either a raw Wallet or a NonceManager-wrapped signer.
 * Handles:
 *   - NONCE_EXPIRED / "nonce too low"  →  retry (RPC lag)
 *   - REPLACEMENT_UNDERPRICED          →  retry with 30% gas bump
 *   - Insufficient balance             →  fail fast
 */
export async function executeNativeTransfer(
  signer: Wallet | Signer,
  expectedRecipient: string,
  expectedAmount: bigint
): Promise<VerifyResult> {
  const MAX_RETRIES = 4;
  const BASE_DELAY_MS = 2_000;

  try {
    // 1. Check sender balance
    const provider = signer.provider;
    if (!provider) {
      return { success: false, error: "Signer has no provider attached" };
    }
    const address = await signer.getAddress();
    const balance = await provider.getBalance(address);
    if (balance < expectedAmount) {
      return { success: false, error: "Sender has insufficient ETH balance" };
    }

    // 2. Submit transaction with retries
    let lastError: unknown = null;
    let gasPremiumPct = 0; // additional % on top of network fee

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        // Build tx overrides — bump gas on replacement errors
        const txOverrides: Record<string, unknown> = {
          to: expectedRecipient,
          value: expectedAmount,
        };

        if (gasPremiumPct > 0) {
          const feeData = await provider.getFeeData();
          if (feeData.maxFeePerGas && feeData.maxPriorityFeePerGas) {
            // EIP-1559 chain — bump both fields
            const bump = (v: bigint) =>
              v + (v * BigInt(gasPremiumPct)) / 100n;
            txOverrides.maxFeePerGas = bump(feeData.maxFeePerGas);
            txOverrides.maxPriorityFeePerGas = bump(
              feeData.maxPriorityFeePerGas
            );
          } else if (feeData.gasPrice) {
            // Legacy chain
            const bumped =
              feeData.gasPrice +
              (feeData.gasPrice * BigInt(gasPremiumPct)) / 100n;
            txOverrides.gasPrice = bumped;
          }
        }

        const tx = await signer.sendTransaction(txOverrides);
        const receipt = await tx.wait();

        if (!receipt) {
          throw new Error("Transaction failed or reverted");
        }

        return {
          success: true,
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
        };
      } catch (error: unknown) {
        lastError = error;
        const errMsg =
          error instanceof Error ? error.message : String(error);
        const errCode = (error as { code?: string }).code;

        const isNonceIssue =
          errMsg.includes("nonce too low") ||
          errMsg.includes("NONCE_EXPIRED") ||
          errCode === "NONCE_EXPIRED";

        const isReplacementUnderpriced =
          errMsg.includes("replacement transaction underpriced") ||
          errMsg.includes("replacement fee too low") ||
          errCode === "REPLACEMENT_UNDERPRICED";

        if (isNonceIssue || isReplacementUnderpriced) {
          if (attempt >= MAX_RETRIES) break;

          if (isReplacementUnderpriced) {
            // Bump gas by 30% on each replacement-underpriced retry
            gasPremiumPct = Math.min(gasPremiumPct + 30, 150);
            console.warn(
              `[x402/verify] Replacement underpriced — bumping gas +${gasPremiumPct}% (attempt ${attempt}/${MAX_RETRIES})`
            );
          } else {
            console.warn(
              `[x402/verify] Nonce stale — retrying (attempt ${attempt}/${MAX_RETRIES})`
            );
          }

          // Exponential backoff: 2s, 4s, 8s, 16s
          const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }

        // Non-retryable error — fail immediately
        break;
      }
    }

    const message =
      lastError instanceof Error
        ? lastError.message
        : "Unknown verification error";
    console.error("[x402/verify] Settlement failed:", message);
    return { success: false, error: message };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown verification error";
    console.error("[x402/verify] Settlement failed:", message);
    return { success: false, error: message };
  }
}
