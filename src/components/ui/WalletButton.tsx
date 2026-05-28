"use client";

import React from "react";
import { Wallet, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIdentity } from "@/contexts/IdentityContext";

export interface WalletButtonProps {
  className?: string;
}

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/** Small inline MetaMask fox SVG for the connected state */
function MetaMaskFoxIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
      <path d="M21.3 2L13.1 8.2l1.5-3.6L21.3 2z" fill="#E2761B" stroke="#E2761B" strokeWidth="0.25"/>
      <path d="M2.7 2l8.1 6.3-1.4-3.7L2.7 2zM18.4 17.2l-2.2 3.3 4.6 1.3 1.3-4.5-3.7-.1zM1.9 17.3l1.3 4.5 4.6-1.3-2.2-3.3-3.7.1z" fill="#E4761B" stroke="#E4761B" strokeWidth="0.25"/>
      <path d="M7.5 10.7l-1.3 2 4.6.2-.2-5-3.1 2.8zM16.5 10.7l-3.2-2.9-.1 5.1 4.6-.2-1.3-2z" fill="#E4761B" stroke="#E4761B" strokeWidth="0.25"/>
      <path d="M13.4 19.1l-.4-.3h-2l-.4.3-.2 1.8.2-.2h3l.2.2-.4-1.8z" fill="#161616" stroke="#161616" strokeWidth="0.25"/>
      <path d="M20.9 11.8l-4.4-1.3 1.3 2-2 3.9 2.6-.1h3.9l-1.4-4.5zM7.5 10.5l-4.4 1.3-1.5 4.5h3.9l2.6.1-2-3.9 1.4-2zM13.2 12.9l.3-4.8 1.2-3.5H9.4l1.1 3.5.3 4.8.1 1.3v3.4h2l.1-3.4.2-1.3z" fill="#F6851B" stroke="#F6851B" strokeWidth="0.25"/>
    </svg>
  );
}

export default function WalletButton({ className }: WalletButtonProps) {
  const { address, isConnected, connect, disconnect } = useIdentity();

  if (isConnected && address) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 h-10 rounded-full",
          "bg-white/[0.03] backdrop-blur-xl",
          "border border-[var(--color-border)]",
          "px-1.5 pl-3.5",
          className
        )}
      >
        {/* MetaMask fox icon */}
        <MetaMaskFoxIcon size={16} />

        {/* Address */}
        <span className="text-sm font-medium text-[var(--color-text-primary)] font-mono tracking-tight">
          {truncateAddress(address)}
        </span>

        {/* Disconnect */}
        <button
          onClick={disconnect}
          className={cn(
            "flex items-center justify-center w-7 h-7 rounded-full",
            "text-[var(--color-text-muted)] hover:text-[var(--color-error)]",
            "hover:bg-[var(--color-error-muted)]",
            "transition-colors duration-[var(--duration-fast)]",
            "cursor-pointer"
          )}
          aria-label="Disconnect wallet"
        >
          <LogOut size={14} />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      className={cn(
        "inline-flex items-center gap-2 h-10 px-4 rounded-full",
        "bg-white/[0.03] backdrop-blur-xl",
        "border border-[var(--color-border)]",
        "text-sm font-medium text-[var(--color-text-primary)]",
        "hover:bg-white/[0.06] hover:border-[var(--color-border-hover)]",
        "transition-all duration-[var(--duration-fast)]",
        "cursor-pointer",
        className
      )}
      aria-label="Connect wallet"
    >
      <Wallet size={16} className="text-[var(--color-accent)]" />
      <span>Connect Wallet</span>
    </button>
  );
}
