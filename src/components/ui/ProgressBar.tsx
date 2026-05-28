"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type ProgressVariant = "default" | "success" | "warning" | "error";
export type ProgressSize = "sm" | "md";

export interface ProgressBarProps {
  value: number;
  variant?: ProgressVariant;
  size?: ProgressSize;
  showLabel?: boolean;
  animated?: boolean;
  className?: string;
}

const variantColors: Record<ProgressVariant, string> = {
  default: "bg-[var(--color-accent)]",
  success: "bg-[var(--color-success)]",
  warning: "bg-[var(--color-warning)]",
  error: "bg-[var(--color-error)]",
};

const sizeStyles: Record<ProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2.5",
};

export default function ProgressBar({
  value,
  variant = "default",
  size = "md",
  showLabel = false,
  animated = false,
  className,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={cn("w-full", className)}>
      {/* Label */}
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[var(--color-text-muted)]">
            Progress
          </span>
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            {Math.round(clamped)}%
          </span>
        </div>
      )}

      {/* Track */}
      <div
        className={cn(
          "w-full rounded-full overflow-hidden",
          "bg-white/[0.06]",
          sizeStyles[size]
        )}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {/* Fill */}
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            variantColors[variant],
            animated && "relative overflow-hidden"
          )}
          style={{ width: `${clamped}%` }}
        >
          {animated && (
            <div
              className={cn(
                "absolute inset-0",
                "bg-gradient-to-r from-transparent via-white/20 to-transparent",
                "animate-shimmer"
              )}
              style={{ backgroundSize: "200% 100%" }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
