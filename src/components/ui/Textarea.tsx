"use client";

import React, {
  forwardRef,
  useCallback,
  useRef,
  useEffect,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  autoResize?: boolean;
  showCount?: boolean;
  maxLength?: number;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      autoResize = false,
      showCount = false,
      maxLength,
      className,
      id,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    const internalRef = useRef<HTMLTextAreaElement | null>(null);

    /* Auto-resize logic */
    const resize = useCallback(() => {
      const el = internalRef.current;
      if (el && autoResize) {
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
      }
    }, [autoResize]);

    useEffect(() => {
      resize();
    }, [value, resize]);

    /* Merge refs */
    const setRefs = useCallback(
      (node: HTMLTextAreaElement | null) => {
        internalRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
      },
      [ref]
    );

    const currentLength =
      typeof value === "string" ? value.length : 0;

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

        {/* Textarea */}
        <textarea
          ref={setRefs}
          id={inputId}
          value={value}
          maxLength={maxLength}
          onChange={(e) => {
            onChange?.(e);
            resize();
          }}
          className={cn(
            "w-full min-h-[100px] px-4 py-3 rounded-[var(--radius-md)] text-sm",
            "bg-[var(--color-surface)] text-[var(--color-text-primary)]",
            "border border-[var(--color-border)]",
            "placeholder:text-[var(--color-text-muted)]",
            "hover:border-[var(--color-border-hover)]",
            "transition-all duration-[var(--duration-fast)]",
            "focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40 focus:border-[var(--color-accent)]",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "resize-none",
            error &&
              "border-[var(--color-error)] focus:ring-[var(--color-error)]/40 focus:border-[var(--color-error)]",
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

        {/* Footer row: error/helper + character count */}
        <div className="flex items-start justify-between mt-1.5 gap-2">
          <div className="flex-1">
            {error && (
              <p
                id={`${inputId}-error`}
                className="text-xs text-[var(--color-error)]"
                role="alert"
              >
                {error}
              </p>
            )}
            {!error && helperText && (
              <p
                id={`${inputId}-helper`}
                className="text-xs text-[var(--color-text-muted)]"
              >
                {helperText}
              </p>
            )}
          </div>

          {showCount && (
            <span
              className={cn(
                "text-[11px] tabular-nums shrink-0",
                maxLength && currentLength >= maxLength
                  ? "text-[var(--color-error)]"
                  : "text-[var(--color-text-muted)]"
              )}
            >
              {currentLength}
              {maxLength ? `/${maxLength}` : ""}
            </span>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export { Textarea };
export default Textarea;
