"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      icon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center gap-2 font-medium rounded-full transition-all duration-200 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-accent] focus-visible:ring-offset-2 focus-visible:ring-offset-[--color-bg] disabled:opacity-40 disabled:pointer-events-none";

    const variants = {
      primary:
        "bg-[--color-accent] text-white hover:bg-[--color-accent-hover] active:scale-[0.97] shadow-sm",
      secondary:
        "bg-[--color-surface] text-[--color-text-primary] border border-[--color-border] hover:bg-[--color-elevated] hover:border-[--color-border-hover] active:scale-[0.97]",
      ghost:
        "text-[--color-text-secondary] hover:text-[--color-text-primary] hover:bg-[--color-elevated] active:scale-[0.97]",
      danger:
        "bg-[--color-error-muted] text-[--color-error] hover:bg-[--color-error] hover:text-white active:scale-[0.97]",
      success:
        "bg-[--color-success-muted] text-[--color-success] hover:bg-[--color-success] hover:text-white active:scale-[0.97]",
    };

    const sizes = {
      sm: "h-8 text-xs px-3",
      md: "h-10 text-sm px-5",
      lg: "h-12 text-base px-7",
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <Loader2 size={size === "sm" ? 14 : 16} className="animate-spin-slow" />
        ) : icon ? (
          <span className="flex-shrink-0">{icon}</span>
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
