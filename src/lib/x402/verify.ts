import { Contract, Wallet, TypedDataDomain, TypedDataField, NonceManager } from "ethers";
import { getMorphProvider } from "@/lib/blockchain/provider";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { MORPH_CONFIG, USDC_DECIMALS } from "./constants";

/**
 * TestUSDC ABI — includes EIP-3009 transferWithAuthorization
 */
const USDC_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transferWithAuthorization(address from, address to, uint256 value, uint256 validAfter, uint256 validBefore, bytes32 nonce, uint8 v, bytes32 r, bytes32 s) external",
  "function authorizationState(address authorizer, bytes32 nonce) view returns (bool)",
  "function name() view returns (string)",
  "function DOMAIN_SEPARATOR() view returns (bytes32)",
];

/**
 * Payment payload structure decoded from the X-PAYMENT header
 */
export interface PaymentPayload {
  from: string;
  to: string;
  value: string; // bigint as string
  validAfter: string;
  validBefore: string;
  nonce: string;
  v: number;
  r: string;
  s: string;
}

/**
 * Result of payment verification and settlement
 */
export interface VerifyResult {
  success: boolean;
  txHash?: string;
  blockNumber?: number;
  error?: string;
}

let facilitatorSigner: NonceManager | null = null;

/**
 * Verify an EIP-3009 payment authorization and settle it on-chain.
 *
 * This is the "self-hosted facilitator" — it receives the signed auth
 * from the X-PAYMENT header, verifies it, and submits the
 * transferWithAuthorization transaction to Morph.
 */
export async function verifyAndSettle(
  payment: PaymentPayload,
  expectedRecipient: string,
  expectedAmount: bigint
): Promise<VerifyResult> {
  try {
    const provider = getMorphProvider();

    // We need a funded wallet to submit the transaction (pays gas)
    if (!facilitatorSigner) {
      const facilitatorKey = process.env.AGENT_PRIVATE_KEY;
      if (!facilitatorKey) {
        return { success: false, error: "Facilitator wallet not configured" };
      }
      const baseWallet = new Wallet(facilitatorKey, provider);
      facilitatorSigner = new NonceManager(baseWallet);
    }

    let usdc = new Contract(MORPH_CONFIG.usdc, USDC_ABI, facilitatorSigner);

    // 1. Verify the payment is for the right recipient and amount
    if (payment.to.toLowerCase() !== expectedRecipient.toLowerCase()) {
      return { success: false, error: "Payment recipient mismatch" };
    }

    const paymentValue = BigInt(payment.value);
    if (paymentValue < expectedAmount) {
      return {
        success: false,
        error: `Insufficient payment: got ${paymentValue}, need ${expectedAmount}`,
      };
    }

    // 2. Check that the nonce hasn't been used
    const nonceUsed = await usdc.authorizationState(payment.from, payment.nonce);
    if (nonceUsed) {
      return { success: false, error: "Authorization nonce already used" };
    }

    // 3. Check sender balance
    const balance: bigint = await usdc.balanceOf(payment.from);
    if (balance < paymentValue) {
      return { success: false, error: "Sender has insufficient USDC balance" };
    }

    // 4. Submit transferWithAuthorization with retry for testnet RPC lag
    let retries = 3;
    while (retries > 0) {
      try {
        const tx = await usdc.transferWithAuthorization(
          payment.from,
          payment.to,
          paymentValue,
          BigInt(payment.validAfter),
          BigInt(payment.validBefore),
          payment.nonce,
          payment.v,
          payment.r,
          payment.s
        );

        const receipt = await tx.wait();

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
          (error as any).code === "NONCE_EXPIRED"
        ) {
          console.warn("[x402/verify] RPC returned stale nonce, retrying...");
          retries--;
          if (retries === 0) throw err;
          
          // Force ethers to fetch a new nonce by recreating the signer
          const baseWallet = new Wallet(process.env.AGENT_PRIVATE_KEY!, provider);
          facilitatorSigner = new NonceManager(baseWallet);
          
          // Reconnect contract to the fresh signer
          usdc = usdc.connect(facilitatorSigner) as Contract;
          
          // Wait 2s for RPC to sync
          await new Promise((resolve) => setTimeout(resolve, 2000));
        } else {
          throw err;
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

/**
 * EIP-712 typed data for TransferWithAuthorization
 */
export const TRANSFER_WITH_AUTH_TYPES: Record<string, TypedDataField[]> = {
  TransferWithAuthorization: [
    { name: "from", type: "address" },
    { name: "to", type: "address" },
    { name: "value", type: "uint256" },
    { name: "validAfter", type: "uint256" },
    { name: "validBefore", type: "uint256" },
    { name: "nonce", type: "bytes32" },
  ],
};

/**
 * Sign an EIP-3009 TransferWithAuthorization using the agent wallet.
 * Returns the payment payload to be sent in the X-PAYMENT header.
 */
export async function signTransferAuthorization(
  wallet: Wallet,
  to: string,
  value: bigint,
  usdcAddress: string
): Promise<PaymentPayload> {
  const now = Math.floor(Date.now() / 1000);
  const nonce =
    "0x" +
    Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

  const domain: TypedDataDomain = {
    name: "Test USDC",
    version: "1",
    chainId: MORPH_CONFIG.chainId,
    verifyingContract: usdcAddress,
  };

  const message = {
    from: wallet.address,
    to,
    value,
    validAfter: 0,
    validBefore: now + 3600, // Valid for 1 hour
    nonce,
  };

  const signature = await wallet.signTypedData(
    domain,
    TRANSFER_WITH_AUTH_TYPES,
    message
  );

  // Split signature into v, r, s
  const { v, r, s } = splitSignature(signature);

  return {
    from: wallet.address,
    to,
    value: value.toString(),
    validAfter: "0",
    validBefore: (now + 3600).toString(),
    nonce,
    v,
    r,
    s,
  };
}

function splitSignature(signature: string): { v: number; r: string; s: string } {
  const sig = signature.startsWith("0x") ? signature.slice(2) : signature;
  const r = "0x" + sig.slice(0, 64);
  const s = "0x" + sig.slice(64, 128);
  const v = parseInt(sig.slice(128, 130), 16);
  return { r, s, v };
}
