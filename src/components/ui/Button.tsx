import { ButtonHTMLAttributes, forwardRef } from "react";
import Icon from "./Icon";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", loading = false, disabled, children, className = "", ...props }, ref) => {
    
    let baseStyles = "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]";
    
    if (variant === "primary") {
      baseStyles += " bg-[#0071E3] hover:bg-[#0A84FF] text-white focus:ring-[#0071E3]";
    } else if (variant === "secondary") {
      baseStyles += " bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] border border-[#E5E5E5] focus:ring-[#E5E5E5]";
    } else if (variant === "ghost") {
      baseStyles += " bg-transparent hover:bg-[#F5F5F7] text-[#0071E3] focus:ring-[#E5E5E5]";
    }

    return (
      <button 
        ref={ref}
        disabled={disabled || loading}
        className={`${baseStyles} ${className}`}
        {...props}
      >
        {loading && <Icon name="spinner" className="animate-spin" size={16} />}
        {!loading && children}
        {loading && <span className="opacity-0 w-0 overflow-hidden">{children}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
