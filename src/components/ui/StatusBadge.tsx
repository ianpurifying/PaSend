"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type EscrowStatus =
  | "unfunded"
  | "funded"
  | "in_progress"
  | "proof_submitted"
  | "under_review"
  | "released"
  | "disputed"
  | "completed"
  | "pending"
  | "active"
  | "open"
  | "cancelled";

export interface StatusBadgeProps {
  status: EscrowStatus;
  pulse?: boolean;
  className?: string;
}

interface StatusConfig {
  label: string;
  dotColor: string;
  bgColor: string;
  textColor: string;
}

const statusMap: Record<EscrowStatus, StatusConfig> = {
  unfunded: {
    label: "Unfunded",
    dotColor: "bg-[#63636E]",
    bgColor: "bg-white/[0.04]",
    textColor: "text-[#A0A0AB]",
  },
  funded: {
    label: "Funded",
    dotColor: "bg-[var(--color-success)]",
    bgColor: "bg-[var(--color-success-muted)]",
    textColor: "text-[var(--color-success)]",
  },
  in_progress: {
    label: "In Progress",
    dotColor: "bg-[var(--color-accent)]",
    bgColor: "bg-[var(--color-accent-muted)]",
    textColor: "text-[var(--color-accent)]",
  },
  proof_submitted: {
    label: "Proof Submitted",
    dotColor: "bg-[#8B5CF6]",
    bgColor: "bg-[rgba(139,92,246,0.15)]",
    textColor: "text-[#8B5CF6]",
  },
  under_review: {
    label: "Under Review",
    dotColor: "bg-[var(--color-warning)]",
    bgColor: "bg-[var(--color-warning-muted)]",
    textColor: "text-[var(--color-warning)]",
  },
  released: {
    label: "Released",
    dotColor: "bg-[#8B5CF6]",
    bgColor: "bg-[rgba(139,92,246,0.15)]",
    textColor: "text-[#8B5CF6]",
  },
  disputed: {
    label: "Disputed",
    dotColor: "bg-[var(--color-error)]",
    bgColor: "bg-[var(--color-error-muted)]",
    textColor: "text-[var(--color-error)]",
  },
  completed: {
    label: "Completed",
    dotColor: "bg-[var(--color-success)]",
    bgColor: "bg-[var(--color-success-muted)]",
    textColor: "text-[var(--color-success)]",
  },
  pending: {
    label: "Pending",
    dotColor: "bg-[var(--color-warning)]",
    bgColor: "bg-[var(--color-warning-muted)]",
    textColor: "text-[var(--color-warning)]",
  },
  active: {
    label: "Active",
    dotColor: "bg-[var(--color-accent)]",
    bgColor: "bg-[var(--color-accent-muted)]",
    textColor: "text-[var(--color-accent)]",
  },
  open: {
    label: "Open",
    dotColor: "bg-[var(--color-success)]",
    bgColor: "bg-[var(--color-success-muted)]",
    textColor: "text-[var(--color-success)]",
  },
  cancelled: {
    label: "Cancelled",
    dotColor: "bg-[#63636E]",
    bgColor: "bg-white/[0.04]",
    textColor: "text-[#A0A0AB]",
  },
};

export default function StatusBadge({
  status,
  pulse = false,
  className,
}: StatusBadgeProps) {
  const config = statusMap[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full",
        "text-xs font-medium leading-none",
        config.bgColor,
        config.textColor,
        className
      )}
    >
      {/* Dot */}
      <span className="relative flex h-1.5 w-1.5">
        {pulse && (
          <span
            className={cn(
              "absolute inset-0 rounded-full animate-ping opacity-75",
              config.dotColor
            )}
          />
        )}
        <span
          className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", config.dotColor)}
        />
      </span>

      {config.label}
    </span>
  );
}
