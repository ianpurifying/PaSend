"use client";

import React, { type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-16 px-6",
        className
      )}
    >
      {/* Icon */}
      <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-white/[0.04] border border-[var(--color-border)] mb-5">
        <Icon size={24} className="text-[var(--color-text-muted)]" />
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-1.5">
        {title}
      </h3>

      {/* Description */}
      {description && (
        <p className="text-sm text-[var(--color-text-muted)] max-w-xs leading-relaxed mb-5">
          {description}
        </p>
      )}

      {/* CTA */}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
