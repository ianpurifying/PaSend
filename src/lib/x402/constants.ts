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
  registryAddress: requireEnv("PASEND_REGISTRY_ADDRESS"),
};

export const SERVICE_PRICES: Record<string, string> = {
  grammar_check: "0.000003", // ~$0.01 in ETH
  seo_analysis: "0.000006", // ~$0.02 in ETH
  stock_image: "0.000009", // ~$0.03 in ETH
};

export const SERVICE_LABELS: Record<string, string> = {
  grammar_check: "Grammar Check",
  seo_analysis: "SEO Analysis",
  stock_image: "Stock Image",
};

export const RECIPIENT_ADDRESS = requireEnv("RECIPIENT_ADDRESS");

import { ethers } from "ethers";

/**
 * Convert a human-readable ETH amount (e.g. "0.000003") to its smallest unit (Wei)
 */
export function parseETH(amount: string): bigint {
  return ethers.parseEther(amount);
}

/**
 * Convert a Wei ETH amount to human-readable string
 */
export function formatETH(amount: bigint): string {
  return ethers.formatEther(amount);
}
