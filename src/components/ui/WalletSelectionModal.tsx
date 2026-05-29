"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface WalletSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMetaMask: () => void;
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const panelVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring" as const, damping: 25, stiffness: 350 },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 10,
    transition: { duration: 0.15 },
  },
};

/**
 * First step of the wallet connection flow.
 * Shows available wallet options — currently only MetaMask.
 */
export default function WalletSelectionModal({
  isOpen,
  onClose,
  onSelectMetaMask,
}: WalletSelectionModalProps) {
  if (typeof window === "undefined") return null;

  const { createPortal } = require("react-dom");

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={cn(
            "fixed inset-0 flex items-end sm:items-center justify-center p-4",
            "bg-black/60 backdrop-blur-sm",
            "z-[var(--z-modal)]",
          )}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="w-full max-w-sm rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] overflow-hidden"
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label="Connect a Wallet"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
              <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
                Connect a Wallet
              </h2>
              <button
                onClick={onClose}
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full",
                  "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
                  "hover:bg-white/[0.06]",
                  "transition-colors duration-[var(--duration-fast)]",
                  "cursor-pointer",
                )}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Wallet Options */}
            <div className="px-6 py-5 space-y-4">
              {/* Demo Disclaimer */}
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3.5 flex gap-3 items-start">
                <Info
                  size={16}
                  className="text-blue-400 flex-shrink-0 mt-0.5"
                />
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  For demo purposes, you will be connecting to a provided
                  wallet, not your personal wallet.
                </p>
              </div>

              {/* MetaMask */}
              <button
                onClick={onSelectMetaMask}
                id="wallet-option-metamask"
                className={cn(
                  "w-full flex items-center gap-4 px-4 py-3.5 rounded-xl",
                  "bg-white/[0.02] border border-[var(--color-border)]",
                  "hover:bg-white/[0.05] hover:border-[var(--color-border-hover)]",
                  "transition-all duration-200 cursor-pointer group",
                )}
              >
                {/* MetaMask Fox Icon */}
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center flex-shrink-0 shadow-md group-hover:shadow-lg group-hover:shadow-orange-500/20 transition-shadow">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M21.3 2L13.1 8.2l1.5-3.6L21.3 2z"
                      fill="#E2761B"
                      stroke="#E2761B"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M2.7 2l8.1 6.3-1.4-3.7L2.7 2zM18.4 17.2l-2.2 3.3 4.6 1.3 1.3-4.5-3.7-.1zM1.9 17.3l1.3 4.5 4.6-1.3-2.2-3.3-3.7.1z"
                      fill="#E4761B"
                      stroke="#E4761B"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M7.5 10.7l-1.3 2 4.6.2-.2-5-3.1 2.8zM16.5 10.7l-3.2-2.9-.1 5.1 4.6-.2-1.3-2zM7.8 20.5l2.8-1.4-2.4-1.9-.4 3.3zM13.4 19.1l2.8 1.4-.4-3.3-2.4 1.9z"
                      fill="#E4761B"
                      stroke="#E4761B"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M16.2 20.5l-2.8-1.4.2 1.8v.8l2.6-1.2zM7.8 20.5l2.6 1.2v-.8l.2-1.8-2.8 1.4z"
                      fill="#D7C1B3"
                      stroke="#D7C1B3"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M10.5 16l-2.3-.7 1.6-.7.7 1.4zM13.5 16l.7-1.4 1.6.7-2.3.7z"
                      fill="#233447"
                      stroke="#233447"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M7.8 20.5l.4-3.3-2.6.1 2.2 3.2zM15.8 17.2l.4 3.3 2.2-3.2-2.6-.1zM17.8 12.7l-4.6.2.4 2.1.7-1.4 1.6.7 1.9-1.6zM8.2 14.3l1.6-.7.7 1.4.4-2.1-4.6-.2 1.9 1.6z"
                      fill="#CD6116"
                      stroke="#CD6116"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M6.3 12.7l2 3.9-.1-1.6-1.9-2.3zM15.9 14.3l-.1 1.6 2-3.9-1.9 2.3zM10.9 12.9l-.4 2.1.5 2.6.1-3.5-.2-1.2zM13.2 12.9l-.2 1.2.1 3.4.5-2.5-.4-2.1z"
                      fill="#E4751F"
                      stroke="#E4751F"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M13.6 15l-.5 2.5.4.3 2.4-1.9.1-1.6-2.4.7zM8.2 14.3l.1 1.6 2.4 1.9.4-.3-.5-2.5-2.4-.7z"
                      fill="#F6851B"
                      stroke="#F6851B"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M13.7 21.7v-.8l-.2-.2H10.5l-.2.2v.8l-2.5-1.2.9.7 1.8 1.2h3.1l1.8-1.2.9-.7-2.6 1.2z"
                      fill="#C0AD9E"
                      stroke="#C0AD9E"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M13.4 19.1l-.4-.3h-2l-.4.3-.2 1.8.2-.2h3l.2.2-.4-1.8z"
                      fill="#161616"
                      stroke="#161616"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M21.7 8.7l.7-3.3L21.3 2l-7.9 5.9 3.1 2.6 4.4 1.3.9-1.1-.4-.3.6-.6-.5-.4.6-.5-.4-.2zM1.6 5.4l.7 3.3-.4.2.6.5-.5.4.6.6-.4.3.9 1.1 4.4-1.3 3.1-2.6L2.7 2l-1.1 3.4z"
                      fill="#763D16"
                      stroke="#763D16"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M20.9 11.8l-4.4-1.3 1.3 2-2 3.9 2.6-.1h3.9l-1.4-4.5zM7.5 10.5l-4.4 1.3-1.5 4.5h3.9l2.6.1-2-3.9 1.4-2zM13.2 12.9l.3-4.8 1.2-3.5H9.4l1.1 3.5.3 4.8.1 1.3v3.4h2l.1-3.4.2-1.3z"
                      fill="#F6851B"
                      stroke="#F6851B"
                      strokeWidth="0.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="flex-1 text-left">
                  <div className="text-sm font-semibold text-[var(--color-text-primary)] group-hover:text-white transition-colors">
                    MetaMask
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    Connect using MetaMask
                  </div>
                </div>

                {/* Popular badge */}
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/20">
                  Popular
                </span>
              </button>

              {/* Info text */}
              <p className="text-xs text-center text-[var(--color-text-muted)] pt-2">
                By connecting, you agree to the Terms of Service
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
