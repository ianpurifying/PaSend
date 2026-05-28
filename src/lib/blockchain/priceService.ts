/**
 * ETH/USD price service using CoinGecko's free API.
 * Caches price for 60 seconds to avoid rate limits.
 */

let cachedPrice: number | null = null;
let lastFetchedAt = 0;
const CACHE_TTL_MS = 60_000; // 60 seconds

const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd";

/**
 * Fetch the current ETH price in USD.
 * Returns cached value if within TTL, otherwise fetches fresh data.
 * Falls back to a reasonable default if fetch fails.
 */
export async function getEthPrice(): Promise<number> {
  const now = Date.now();

  if (cachedPrice !== null && now - lastFetchedAt < CACHE_TTL_MS) {
    return cachedPrice;
  }

  try {
    const res = await fetch(COINGECKO_URL, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.warn(`[priceService] CoinGecko returned ${res.status}`);
      return cachedPrice ?? 3800; // fallback
    }

    const data = await res.json();
    const price = data?.ethereum?.usd;

    if (typeof price === "number" && price > 0) {
      cachedPrice = price;
      lastFetchedAt = now;
      return price;
    }

    console.warn("[priceService] Unexpected CoinGecko response:", data);
    return cachedPrice ?? 3800;
  } catch (err) {
    console.error("[priceService] Failed to fetch ETH price:", err);
    return cachedPrice ?? 3800;
  }
}

/** Convert ETH amount to USD */
export async function ethToUsd(ethAmount: number): Promise<number> {
  const price = await getEthPrice();
  return ethAmount * price;
}

/** Convert USD amount to ETH */
export async function usdToEth(usdAmount: number): Promise<number> {
  const price = await getEthPrice();
  if (price === 0) return 0;
  return usdAmount / price;
}

/** Format ETH amount to a human-readable string */
export function formatEth(ethAmount: number): string {
  if (ethAmount === 0) return "0 ETH";
  if (ethAmount < 0.000001) return "<0.000001 ETH";
  if (ethAmount < 0.01) return `${ethAmount.toFixed(6)} ETH`;
  if (ethAmount < 1) return `${ethAmount.toFixed(4)} ETH`;
  return `${ethAmount.toFixed(4)} ETH`;
}

/** Format USD amount to a human-readable string */
export function formatUsd(usdAmount: number): string {
  return `$${usdAmount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
