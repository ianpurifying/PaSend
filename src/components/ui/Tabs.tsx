"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export default function Tabs({
  tabs,
  activeTab,
  onChange,
  className,
}: TabsProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 p-1 rounded-full",
        "bg-white/[0.04] border border-[var(--color-border)]",
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full",
              "text-sm font-medium whitespace-nowrap",
              "transition-colors duration-[var(--duration-fast)]",
              "cursor-pointer select-none",
              isActive
                ? "text-[var(--color-text-primary)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
            )}
          >
            {/* Animated background pill */}
            {isActive && (
              <motion.span
                layoutId="tab-active-indicator"
                className="absolute inset-0 rounded-full bg-white/[0.08]"
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 35,
                }}
              />
            )}

            <span className="relative z-10">{tab.label}</span>

            {/* Optional count badge */}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "relative z-10 min-w-[18px] h-[18px] flex items-center justify-center",
                  "rounded-full text-[10px] font-semibold leading-none px-1",
                  isActive
                    ? "bg-[var(--color-accent)] text-white"
                    : "bg-white/[0.06] text-[var(--color-text-muted)]"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
