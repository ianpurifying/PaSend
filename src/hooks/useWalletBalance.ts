"use client";

import { useState, useEffect, useCallback } from "react";
import { useIdentity } from "@/contexts/IdentityContext";
import { useEthPrice } from "./useEthPrice";
import { ethers } from "ethers";

interface WalletBalanceState {
  /** Balance in ETH */
  balanceEth: number;
  /** Balance in USD (using live price) */
  balanceUsd: number;
  /** Whether balance is loading */
  loading: boolean;
  /** Manually refresh balance */
  refresh: () => void;
}

/**
 * Hook to query the native ETH balance of the connected wallet.
 * Auto-refreshes every 30 seconds and on-demand.
 */
export function useWalletBalance(): WalletBalanceState {
  const { provider, address, isConnected } = useIdentity();
  const { ethToUsd } = useEthPrice();
  const [balanceEth, setBalanceEth] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchBalance = useCallback(async () => {
    if (!provider || !address || !isConnected) {
      setBalanceEth(0);
      setLoading(false);
      return;
    }

    try {
      const rawBalance = await provider.getBalance(address);
      const eth = parseFloat(ethers.formatEther(rawBalance));
      setBalanceEth(eth);
    } catch (err) {
      console.error("[useWalletBalance] Failed to fetch balance:", err);
    } finally {
      setLoading(false);
    }
  }, [provider, address, isConnected]);

  useEffect(() => {
    fetchBalance();
    const interval = setInterval(fetchBalance, 30_000); // refresh every 30s
    return () => clearInterval(interval);
  }, [fetchBalance]);

  const balanceUsd = ethToUsd(balanceEth);

  return {
    balanceEth,
    balanceUsd,
    loading,
    refresh: fetchBalance,
  };
}
