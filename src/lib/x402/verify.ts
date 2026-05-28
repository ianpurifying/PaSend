import { Wallet } from "ethers";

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
 * Execute a native ETH transfer from the agent wallet to the recipient.
 */
export async function executeNativeTransfer(
  wallet: Wallet,
  expectedRecipient: string,
  expectedAmount: bigint
): Promise<VerifyResult> {
  try {
    // 1. Check sender balance
    const balance = await wallet.provider!.getBalance(wallet.address);
    if (balance < expectedAmount) {
      return { success: false, error: "Sender has insufficient ETH balance" };
    }

    // 2. Submit transaction
    let retries = 3;
    while (retries > 0) {
      try {
        const tx = await wallet.sendTransaction({
          to: expectedRecipient,
          value: expectedAmount,
        });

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
        const errMsg = error instanceof Error ? error.message : "";
        if (
          errMsg.includes("nonce too low") ||
          errMsg.includes("NONCE_EXPIRED") ||
          (error as { code?: string }).code === "NONCE_EXPIRED"
        ) {
          console.warn("[x402/verify] RPC returned stale nonce, retrying...");
          retries--;
          if (retries === 0) throw error;
          
          // Wait 2s for RPC to sync
          await new Promise((resolve) => setTimeout(resolve, 2000));
        } else {
          throw error;
        }
      }
    }

    return { success: false, error: "Max retries exceeded" };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown verification error";
    console.error("[x402/verify] Settlement failed:", message);
    return { success: false, error: message };
  }
}

