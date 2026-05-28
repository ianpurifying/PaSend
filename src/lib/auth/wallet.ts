import { createHmac } from "crypto";

// ──────────────────────────────────────────
// Constants
// ──────────────────────────────────────────

const SESSION_SECRET =
  process.env.SESSION_SECRET || "pasend-dev-secret-change-in-production";
const TOKEN_SEPARATOR = ".";
const TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

// ──────────────────────────────────────────
// Token helpers
// ──────────────────────────────────────────

/**
 * Generate a session token for a wallet address.
 * Format: base64(address:timestamp).hmacSignature
 */
export function generateSessionToken(address: string): string {
  const timestamp = Date.now().toString();
  const payload = Buffer.from(`${address}:${timestamp}`).toString("base64");
  const signature = createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");

  return `${payload}${TOKEN_SEPARATOR}${signature}`;
}

/**
 * Verify a session token and extract the wallet address.
 */
export function verifySessionToken(
  token: string
): { address: string; isValid: boolean } {
  try {
    const [payload, signature] = token.split(TOKEN_SEPARATOR);
    if (!payload || !signature) {
      return { address: "", isValid: false };
    }

    // Verify HMAC
    const expectedSignature = createHmac("sha256", SESSION_SECRET)
      .update(payload)
      .digest("hex");

    if (signature !== expectedSignature) {
      return { address: "", isValid: false };
    }

    // Decode payload
    const decoded = Buffer.from(payload, "base64").toString("utf-8");
    const [address, timestampStr] = decoded.split(":");
    if (!address || !timestampStr) {
      return { address: "", isValid: false };
    }

    // Check expiry
    const timestamp = parseInt(timestampStr, 10);
    if (Date.now() - timestamp > TOKEN_EXPIRY_MS) {
      return { address, isValid: false };
    }

    return { address, isValid: true };
  } catch {
    return { address: "", isValid: false };
  }
}

// ──────────────────────────────────────────
// Request helpers
// ──────────────────────────────────────────

/**
 * Extract wallet address from the x-wallet-address request header.
 * Returns null if header is missing or empty.
 */
export function getWalletFromRequest(req: Request): string | null {
  const address = req.headers.get("x-wallet-address");
  if (!address || address.trim() === "") return null;
  return address.toLowerCase();
}

/**
 * Extract wallet address from request, throwing if not present.
 * Use in API routes that require wallet authentication.
 */
export function requireWallet(req: Request): string {
  const address = getWalletFromRequest(req);
  if (!address) {
    throw new Error("Wallet address required. Set x-wallet-address header.");
  }
  return address;
}
