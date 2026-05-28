"use client";

import { useState, useEffect, useCallback } from "react";

interface EthPriceState {
  /** Current ETH price in USD */
  ethPrice: number;
  /** Convert USD to ETH using current price */
  usdToEth: (usd: number) => number;
  /** Convert ETH to USD using current price */
  ethToUsd: (eth: number) => number;
  /** Whether the price is still loading */
  loading: boolean;
  /** Last update timestamp */
  updatedAt: string | null;
}

/**
 * Client-side hook that fetches and caches the ETH/USD price.
 * Polls every 60 seconds for live updates.
 */
export function useEthPrice(): EthPriceState {
  const [ethPrice, setEthPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const fetchPrice = useCallback(async () => {
    try {
      const res = await fetch("/api/price");
      if (!res.ok) return;
      const data = await res.json();
      if (data.ethUsd) {
        setEthPrice(data.ethUsd);
        setUpdatedAt(data.updatedAt);
      }
    } catch (err) {
      console.error("[useEthPrice] Failed to fetch:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrice();
    const interval = setInterval(fetchPrice, 60_000); // poll every 60s
    return () => clearInterval(interval);
  }, [fetchPrice]);

  const usdToEth = useCallback(
    (usd: number) => {
      if (ethPrice === 0) return 0;
      return usd / ethPrice;
    },
    [ethPrice]
  );

  const ethToUsd = useCallback(
    (eth: number) => {
      return eth * ethPrice;
    },
    [ethPrice]
  );

  return { ethPrice, usdToEth, ethToUsd, loading, updatedAt };
}
