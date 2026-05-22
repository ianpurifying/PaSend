import { ReactNode } from "react";

type BadgeVariant = "default" | "success" | "warning" | "info" | "error";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  default: "bg-[#F0F0F0] text-[#6E6E73] border-[#E5E5E5]",
  success: "bg-[#E8F8EE] text-[#34C759] border-[#C8EFCF]",
  warning: "bg-[#FFF4E5] text-[#FF9500] border-[#FFE2B8]",
  info: "bg-[#E5F1FC] text-[#0071E3] border-[#B8D8F7]",
  error: "bg-[#FFEBEC] text-[#FF3B30] border-[#FFC2C5]",
};

const DOT_STYLES: Record<BadgeVariant, string> = {
  default: "bg-[#8E8E93]",
  success: "bg-[#34C759]",
  warning: "bg-[#FF9500]",
  info: "bg-[#0071E3]",
  error: "bg-[#FF3B30]",
};

export default function Badge({ 
  variant = "default", 
  children, 
  dot = false,
  className = "" 
}: BadgeProps) {
  return (
    <span className={`
      inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border
      ${VARIANT_STYLES[variant]}
      ${className}
    `}>
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[variant]}`} />
      )}
      {children}
    </span>
  );
}
