"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Loader2, Lock, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEMO_WALLETS,
  MORPH_HOODI_TESTNET,
  truncateAddress,
  type DemoWallet,
} from "@/lib/blockchain/demoWallets";
import { JsonRpcProvider, formatEther } from "ethers";

interface MetaMaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (wallet: DemoWallet) => void;
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const panelVariants = {
  hidden: { opacity: 0, scale: 0.92, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring" as const, damping: 22, stiffness: 300 },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 15,
    transition: { duration: 0.15 },
  },
};

/**
 * MetaMask-styled wallet connection modal.
 * Displays prebuilt demo accounts with live balances on Morph Hoodi Testnet.
 */
export default function MetaMaskModal({
  isOpen,
  onClose,
  onConnect,
}: MetaMaskModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [balances, setBalances] = useState<Record<string, string>>({});
  const [loadingBalances, setLoadingBalances] = useState(true);
  const [connecting, setConnecting] = useState(false);

  // Fetch live balances when modal opens
  const fetchBalances = useCallback(async () => {
    if (!isOpen) return;
    setLoadingBalances(true);
    try {
      const provider = new JsonRpcProvider(MORPH_HOODI_TESTNET.rpcUrl, {
        chainId: MORPH_HOODI_TESTNET.chainId,
        name: MORPH_HOODI_TESTNET.name,
      });

      const results = await Promise.allSettled(
        DEMO_WALLETS.map((w) => provider.getBalance(w.address)),
      );

      const newBalances: Record<string, string> = {};
      results.forEach((result, i) => {
        if (result.status === "fulfilled") {
          const eth = formatEther(result.value);
          // Show max 4 decimal places
          const num = parseFloat(eth);
          newBalances[DEMO_WALLETS[i].address] =
            num === 0 ? "0" : num < 0.0001 ? "<0.0001" : num.toFixed(4);
        } else {
          newBalances[DEMO_WALLETS[i].address] = "—";
        }
      });
      setBalances(newBalances);
    } catch {
      // Set fallback
      DEMO_WALLETS.forEach((w) => {
        setBalances((prev) => ({ ...prev, [w.address]: "—" }));
      });
    } finally {
      setLoadingBalances(false);
    }
  }, [isOpen]);

  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setConnecting(false);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const handleConnect = async () => {
    setConnecting(true);
    // Brief delay to simulate MetaMask connection handshake
    await new Promise((resolve) => setTimeout(resolve, 1200));
    onConnect(DEMO_WALLETS[selectedIndex]);
  };

  if (typeof window === "undefined") return null;

  const { createPortal } = require("react-dom");

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={cn(
            "fixed inset-0 flex items-end sm:items-center justify-center p-4",
            "bg-black/70 backdrop-blur-md",
            "z-[var(--z-modal)]",
          )}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !connecting) onClose();
          }}
        >
          <motion.div
            className="metamask-modal w-full max-w-[400px] rounded-2xl overflow-hidden shadow-2xl"
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label="MetaMask Connection"
          >
            {/* ── MetaMask Header ── */}
            <div className="metamask-header">
              <div className="flex items-center gap-3">
                {/* Fox logo */}
                <div className="metamask-fox-logo">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M21.3 2L13.1 8.2l1.5-3.6L21.3 2z"
                      fill="#E2761B"
                      stroke="#E2761B"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M2.7 2l8.1 6.3-1.4-3.7L2.7 2zM18.4 17.2l-2.2 3.3 4.6 1.3 1.3-4.5-3.7-.1zM1.9 17.3l1.3 4.5 4.6-1.3-2.2-3.3-3.7.1z"
                      fill="#E4761B"
                      stroke="#E4761B"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M7.5 10.7l-1.3 2 4.6.2-.2-5-3.1 2.8zM16.5 10.7l-3.2-2.9-.1 5.1 4.6-.2-1.3-2zM7.8 20.5l2.8-1.4-2.4-1.9-.4 3.3zM13.4 19.1l2.8 1.4-.4-3.3-2.4 1.9z"
                      fill="#E4761B"
                      stroke="#E4761B"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M16.2 20.5l-2.8-1.4.2 1.8v.8l2.6-1.2zM7.8 20.5l2.6 1.2v-.8l.2-1.8-2.8 1.4z"
                      fill="#D7C1B3"
                      stroke="#D7C1B3"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M10.5 16l-2.3-.7 1.6-.7.7 1.4zM13.5 16l.7-1.4 1.6.7-2.3.7z"
                      fill="#233447"
                      stroke="#233447"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M7.8 20.5l.4-3.3-2.6.1 2.2 3.2zM15.8 17.2l.4 3.3 2.2-3.2-2.6-.1zM17.8 12.7l-4.6.2.4 2.1.7-1.4 1.6.7 1.9-1.6zM8.2 14.3l1.6-.7.7 1.4.4-2.1-4.6-.2 1.9 1.6z"
                      fill="#CD6116"
                      stroke="#CD6116"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M6.3 12.7l2 3.9-.1-1.6-1.9-2.3zM15.9 14.3l-.1 1.6 2-3.9-1.9 2.3zM10.9 12.9l-.4 2.1.5 2.6.1-3.5-.2-1.2zM13.2 12.9l-.2 1.2.1 3.4.5-2.5-.4-2.1z"
                      fill="#E4751F"
                      stroke="#E4751F"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M13.6 15l-.5 2.5.4.3 2.4-1.9.1-1.6-2.4.7zM8.2 14.3l.1 1.6 2.4 1.9.4-.3-.5-2.5-2.4-.7z"
                      fill="#F6851B"
                      stroke="#F6851B"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M13.7 21.7v-.8l-.2-.2H10.5l-.2.2v.8l-2.5-1.2.9.7 1.8 1.2h3.1l1.8-1.2.9-.7-2.6 1.2z"
                      fill="#C0AD9E"
                      stroke="#C0AD9E"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M13.4 19.1l-.4-.3h-2l-.4.3-.2 1.8.2-.2h3l.2.2-.4-1.8z"
                      fill="#161616"
                      stroke="#161616"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M21.7 8.7l.7-3.3L21.3 2l-7.9 5.9 3.1 2.6 4.4 1.3.9-1.1-.4-.3.6-.6-.5-.4.6-.5-.4-.2zM1.6 5.4l.7 3.3-.4.2.6.5-.5.4.6.6-.4.3.9 1.1 4.4-1.3 3.1-2.6L2.7 2l-1.1 3.4z"
                      fill="#763D16"
                      stroke="#763D16"
                      strokeWidth="0.25"
                    />
                    <path
                      d="M20.9 11.8l-4.4-1.3 1.3 2-2 3.9 2.6-.1h3.9l-1.4-4.5zM7.5 10.5l-4.4 1.3-1.5 4.5h3.9l2.6.1-2-3.9 1.4-2zM13.2 12.9l.3-4.8 1.2-3.5H9.4l1.1 3.5.3 4.8.1 1.3v3.4h2l.1-3.4.2-1.3z"
                      fill="#F6851B"
                      stroke="#F6851B"
                      strokeWidth="0.25"
                    />
                  </svg>
                </div>
                <div>
                  <h2 className="text-[15px] font-bold text-white leading-tight">
                    MetaMask
                  </h2>
                  <p className="text-[11px] text-white/50 leading-tight mt-0.5">
                    Connect to your wallet
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                disabled={connecting}
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full",
                  "text-white/40 hover:text-white/80 hover:bg-white/10",
                  "transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed",
                )}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* ── Network Badge ── */}
            <div className="metamask-network-bar">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                <Globe size={13} className="text-white/50" />
                <span className="text-xs font-medium text-white/70">
                  {MORPH_HOODI_TESTNET.name}
                </span>
              </div>
            </div>

            {/* ── Account List ── */}
            <div className="metamask-accounts">
              <div className="px-5 pt-4 pb-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/30">
                  Select an Account
                </h3>
              </div>

              <div className="px-3 pb-3 space-y-1">
                {DEMO_WALLETS.map((wallet, index) => {
                  const isSelected = selectedIndex === index;
                  const balance = balances[wallet.address];

                  return (
                    <button
                      key={wallet.address}
                      onClick={() => !connecting && setSelectedIndex(index)}
                      disabled={connecting}
                      id={`metamask-account-${index}`}
                      className={cn(
                        "metamask-account-row",
                        isSelected && "metamask-account-row-selected",
                        connecting && "opacity-60 cursor-not-allowed",
                      )}
                    >
                      {/* Selection radio */}
                      <div
                        className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
                          isSelected
                            ? "border-[#037DD6] bg-[#037DD6]"
                            : "border-white/20 bg-transparent",
                        )}
                      >
                        {isSelected && (
                          <Check
                            size={12}
                            className="text-white"
                            strokeWidth={3}
                          />
                        )}
                      </div>

                      {/* Avatar */}
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ background: wallet.avatarColor }}
                      >
                        {index + 1}
                      </div>

                      {/* Name & Address */}
                      <div className="flex-1 min-w-0 text-left">
                        <div className="text-sm font-semibold text-white truncate">
                          {wallet.name}
                        </div>
                        <div className="text-[11px] text-white/40 font-mono">
                          {truncateAddress(wallet.address)}
                        </div>
                      </div>

                      {/* Balance */}
                      <div className="text-right flex-shrink-0">
                        {loadingBalances ? (
                          <div className="w-14 h-4 rounded bg-white/5 animate-pulse" />
                        ) : (
                          <div className="text-xs font-medium text-white/50">
                            {balance ?? "—"}{" "}
                            {MORPH_HOODI_TESTNET.currencySymbol}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Connect Button ── */}
            <div className="metamask-footer">
              <button
                onClick={handleConnect}
                disabled={connecting}
                id="metamask-connect-btn"
                className={cn(
                  "metamask-connect-btn",
                  connecting && "metamask-connect-btn-loading",
                )}
              >
                {connecting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Connecting…</span>
                  </>
                ) : (
                  <span>Connect</span>
                )}
              </button>

              <button
                onClick={onClose}
                disabled={connecting}
                className="w-full py-2.5 text-sm font-medium text-white/40 hover:text-white/60 transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              >
                Cancel
              </button>

              {/* Demo mode indicator */}
              <div className="flex items-center justify-center gap-1.5 pt-1 pb-1">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-400/60" />
                <span className="text-[10px] font-medium text-white/20 tracking-wide uppercase">
                  Demo Accounts
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
