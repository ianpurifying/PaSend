import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={`w-full px-4 py-3 bg-[#F5F5F7] border border-transparent rounded-xl text-[#1D1D1F] placeholder:text-[#8E8E93] focus:outline-none focus:ring-4 focus:ring-[#0071E3]/20 focus:border-[#0071E3] transition-all ${className}`}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={`w-full px-4 py-3 bg-[#F5F5F7] border border-transparent rounded-xl text-[#1D1D1F] placeholder:text-[#8E8E93] focus:outline-none focus:ring-4 focus:ring-[#0071E3]/20 focus:border-[#0071E3] transition-all resize-none ${className}`}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";
