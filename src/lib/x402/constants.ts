const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    console.error(`CRITICAL: Environment variable ${name} is missing.`);
    return ""; // Return empty string to allow build to succeed, but log critical error
  }
  return value;
};

// Morph Hoodi Testnet configuration and service pricing
export const MORPH_CONFIG = {
  chainId: 2910,
  name: "Morph Hoodi Testnet",
  rpc: process.env.MORPH_RPC_URL || "https://rpc-hoodi.morph.network",
  explorer: "https://explorer-hoodi.morph.network",
  currencySymbol: "ETH",
  usdc: requireEnv("MORPH_USDC_ADDRESS"),
  registryAddress: requireEnv("PASEND_REGISTRY_ADDRESS"),
};

export const SERVICE_PRICES: Record<string, string> = {
  grammar_check: "0.01", // $0.01 USDC
  seo_analysis: "0.02", // $0.02 USDC
  stock_image: "0.03", // $0.03 USDC
};

export const SERVICE_LABELS: Record<string, string> = {
  grammar_check: "Grammar Check",
  seo_analysis: "SEO Analysis",
  stock_image: "Stock Image",
};

export const RECIPIENT_ADDRESS = requireEnv("RECIPIENT_ADDRESS");

// EIP-3009 type hash constants
export const TRANSFER_WITH_AUTHORIZATION_TYPEHASH =
  "0x7c7c6cdb67a18743f49ec6fa9b35f50d52ed05cbed4cc592e13b44501c1a2267";

// EIP-712 domain separator fields
export const EIP712_DOMAIN = {
  name: "Test USDC",
  version: "1",
  chainId: 2910,
};

// USDC has 6 decimal places
export const USDC_DECIMALS = 6;

/**
 * Convert a human-readable USDC amount (e.g. "0.01") to its smallest unit (uint256)
 */
export function parseUSDC(amount: string): bigint {
  const [whole, frac = ""] = amount.split(".");
  const paddedFrac = frac.padEnd(USDC_DECIMALS, "0").slice(0, USDC_DECIMALS);
  return BigInt(whole + paddedFrac);
}

/**
 * Convert a uint256 USDC amount to human-readable string
 */
export function formatUSDC(amount: bigint): string {
  const str = amount.toString().padStart(USDC_DECIMALS + 1, "0");
  const whole = str.slice(0, str.length - USDC_DECIMALS);
  const frac = str.slice(str.length - USDC_DECIMALS);
  return `${whole}.${frac}`;
}
