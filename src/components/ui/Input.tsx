"use client";

import React, { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type InputVariant = "default" | "ghost";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
}

const variantStyles: Record<InputVariant, string> = {
  default: [
    "bg-[var(--color-surface)]",
    "border border-[var(--color-border)]",
    "hover:border-[var(--color-border-hover)]",
  ].join(" "),
  ghost: [
    "bg-transparent",
    "border border-transparent",
    "hover:bg-white/[0.03]",
  ].join(" "),
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = "default",
      label,
      error,
      helperText,
      leftIcon,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="w-full">
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5"
          >
            {label}
          </label>
        )}

        {/* Input wrapper */}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] pointer-events-none">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full h-10 rounded-[var(--radius-md)] text-sm",
              "text-[var(--color-text-primary)]",
              "placeholder:text-[var(--color-text-muted)]",
              "transition-all duration-[var(--duration-fast)]",
              "focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40 focus:border-[var(--color-accent)]",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              variantStyles[variant],
              leftIcon ? "pl-10 pr-4" : "px-4",
              error && "border-[var(--color-error)] focus:ring-[var(--color-error)]/40 focus:border-[var(--color-error)]",
              className
            )}
            aria-invalid={!!error}
            aria-describedby={
              error
                ? `${inputId}-error`
                : helperText
                ? `${inputId}-helper`
                : undefined
            }
            {...props}
          />
        </div>

        {/* Error */}
        {error && (
          <p
            id={`${inputId}-error`}
            className="mt-1.5 text-xs text-[var(--color-error)]"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* Helper text */}
        {!error && helperText && (
          <p
            id={`${inputId}-helper`}
            className="mt-1.5 text-xs text-[var(--color-text-muted)]"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
export default Input;
