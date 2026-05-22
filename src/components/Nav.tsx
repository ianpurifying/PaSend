import Link from "next/link";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface NavProps {
  showDashboardLink?: boolean;
  theme?: "light" | "dark";
}

export default function Nav({ showDashboardLink = false, theme = "light" }: NavProps) {
  const isDark = theme === "dark";
  
  return (
    <header className={cn(
      "sticky top-0 z-50 backdrop-blur-xl border-b",
      isDark ? "bg-[#0A0A0A]/80 border-white/10" : "bg-white/80 border-[#E5E5E5]"
    )}>
      <div className="max-w-[1120px] mx-auto px-6 h-[52px] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="PaSend Logo" width={28} height={28} className="object-contain" style={{ width: "auto", height: "auto" }} />
            <span className={cn(
              "text-[17px] font-semibold tracking-tight",
              isDark ? "text-white" : "text-[#1D1D1F]"
            )}>
              PaSend
            </span>
          </Link>
          <Badge variant="success" className="hidden sm:inline-flex mt-0.5">
            Morph Testnet
          </Badge>
        </div>

        <div className="flex items-center gap-4">
          <span className={cn(
            "hidden md:inline-block text-xs",
            isDark ? "text-white/50" : "text-[#8E8E93]"
          )}>
            Powered by x402
          </span>
          <div className={cn(
            "hidden sm:flex items-center gap-2 px-2.5 py-1 rounded border",
            isDark ? "bg-white/5 border-white/10" : "bg-[#F5F5F7] border-[#E5E5E5]"
          )}>
            <span className="h-1.5 w-1.5 rounded-full bg-[#34C759]" />
            <span className={cn(
              "text-[11px] font-medium",
              isDark ? "text-white/70" : "text-[#6E6E73]"
            )}>Connected</span>
          </div>

          {showDashboardLink && (
            <Link href="/dashboard" className="ml-2">
              <Button variant={isDark ? "secondary" : "primary"} className={cn(
                "py-1.5 px-4 text-sm h-auto rounded-lg",
                isDark && "bg-white text-black hover:bg-white/90 border-transparent"
              )}>
                Dashboard
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
