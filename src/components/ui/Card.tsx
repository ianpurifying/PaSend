import { ReactNode, forwardRef } from "react";

type CardVariant = "default" | "interactive" | "elevated";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
  className?: string;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ variant = "default", children, className = "", ...props }, ref) => {
    
    let baseStyles = "bg-white border border-[#E5E5E5] rounded-2xl p-6 transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]";
    
    if (variant === "default") {
      baseStyles += " shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)]";
    } else if (variant === "interactive") {
      baseStyles += " shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] hover:border-[#D1D1D6]";
    } else if (variant === "elevated") {
      baseStyles += " shadow-[0_8px_24px_rgba(0,0,0,0.08),0_2px_8px_rgba(0,0,0,0.04)]";
    }

    return (
      <div 
        ref={ref}
        className={`${baseStyles} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export default Card;
