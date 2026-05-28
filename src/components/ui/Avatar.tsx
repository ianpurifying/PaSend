"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps {
  address: string;
  size?: AvatarSize;
  className?: string;
}

const sizeMap: Record<AvatarSize, { container: string; text: string }> = {
  sm: { container: "w-7 h-7", text: "text-[9px]" },
  md: { container: "w-9 h-9", text: "text-[10px]" },
  lg: { container: "w-12 h-12", text: "text-xs" },
};

/** Deterministic hue from a hex address string */
function addressToHue(address: string): number {
  let hash = 0;
  const str = address.toLowerCase();
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
    hash = hash & hash; // Convert to 32-bit int
  }
  return Math.abs(hash) % 360;
}

export default function Avatar({
  address,
  size = "md",
  className,
}: AvatarProps) {
  const hue = addressToHue(address);
  const fallback = address.slice(0, 4).toUpperCase();
  const { container, text } = sizeMap[size];

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full shrink-0 select-none",
        "font-semibold tracking-wider",
        container,
        text,
        className
      )}
      style={{
        background: `linear-gradient(135deg, hsl(${hue}, 60%, 45%), hsl(${(hue + 40) % 360}, 70%, 55%))`,
        color: "rgba(255,255,255,0.9)",
      }}
      title={address}
      aria-label={`Avatar for ${address}`}
    >
      {fallback}
    </div>
  );
}
