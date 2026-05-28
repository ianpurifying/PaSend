/**
 * Demo wallet accounts for the simulated MetaMask connection flow.
 * Keys are read from environment variables (NEXT_PUBLIC_DEMO_WALLET_*).
 * These are TESTNET-ONLY wallets — never use on mainnet.
 */

export interface DemoWallet {
  name: string;
  address: string;
  privateKey: string;
  /** HSL color string for the avatar circle */
  avatarColor: string;
}

export const MORPH_HOODI_TESTNET = {
  chainId: 2910,
  chainIdHex: "0xb5e",
  name: "Morph Hoodi Testnet",
  rpcUrl: "https://rpc-hoodi.morph.network",
  explorer: "https://explorer-hoodi.morph.network",
  currencySymbol: "ETH",
  currencyDecimals: 18,
} as const;

export const DEMO_WALLETS: DemoWallet[] = [
  {
    name: "Account 1",
    address: process.env.NEXT_PUBLIC_DEMO_WALLET_ADDR_1 || "",
    privateKey: process.env.NEXT_PUBLIC_DEMO_WALLET_KEY_1 || "",
    avatarColor: "hsl(210, 90%, 55%)",   // blue
  },
  {
    name: "Account 2",
    address: process.env.NEXT_PUBLIC_DEMO_WALLET_ADDR_2 || "",
    privateKey: process.env.NEXT_PUBLIC_DEMO_WALLET_KEY_2 || "",
    avatarColor: "hsl(160, 80%, 45%)",   // green
  },
  {
    name: "Account 3",
    address: process.env.NEXT_PUBLIC_DEMO_WALLET_ADDR_3 || "",
    privateKey: process.env.NEXT_PUBLIC_DEMO_WALLET_KEY_3 || "",
    avatarColor: "hsl(280, 70%, 55%)",   // purple
  },
];

export function truncateAddress(address: string): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
