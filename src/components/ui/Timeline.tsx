"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type TimelineStepStatus = "completed" | "active" | "upcoming";

export interface TimelineStep {
  label: string;
  description?: string;
  status: TimelineStepStatus;
  timestamp?: string;
}

export interface TimelineProps {
  steps: TimelineStep[];
  className?: string;
}

export default function Timeline({ steps, className }: TimelineProps) {
  return (
    <div className={cn("relative flex flex-col", className)}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;

        return (
          <div key={index} className="relative flex gap-4">
            {/* Connector column */}
            <div className="flex flex-col items-center">
              {/* Dot / Icon */}
              {step.status === "completed" ? (
                <div className="flex items-center justify-center w-7 h-7 rounded-full bg-[var(--color-success)] shrink-0">
                  <Check size={14} className="text-white" strokeWidth={3} />
                </div>
              ) : step.status === "active" ? (
                <div className="relative flex items-center justify-center w-7 h-7 shrink-0">
                  <span className="absolute inset-0 rounded-full bg-[var(--color-accent)] animate-ping opacity-20" />
                  <span className="relative w-3.5 h-3.5 rounded-full bg-[var(--color-accent)] ring-4 ring-[var(--color-accent-muted)]" />
                </div>
              ) : (
                <div className="flex items-center justify-center w-7 h-7 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-border-hover)]" />
                </div>
              )}

              {/* Connecting line */}
              {!isLast && (
                <div
                  className={cn(
                    "w-px flex-1 min-h-8",
                    step.status === "completed"
                      ? "bg-[var(--color-success)]/30"
                      : "bg-[var(--color-border)]"
                  )}
                />
              )}
            </div>

            {/* Content */}
            <div className={cn("pb-8", isLast && "pb-0")}>
              <p
                className={cn(
                  "text-sm font-medium leading-7",
                  step.status === "upcoming"
                    ? "text-[var(--color-text-muted)]"
                    : "text-[var(--color-text-primary)]"
                )}
              >
                {step.label}
              </p>

              {step.description && (
                <p className="mt-0.5 text-xs text-[var(--color-text-muted)] leading-relaxed">
                  {step.description}
                </p>
              )}

              {step.timestamp && (
                <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                  {step.timestamp}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
