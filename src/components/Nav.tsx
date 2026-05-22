import Link from "next/link";
import Badge from "./ui/Badge";
import Button from "./ui/Button";

interface NavProps {
  showDashboardLink?: boolean;
}

export default function Nav({ showDashboardLink = false }: NavProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-[#E5E5E5]">
      <div className="max-w-[1120px] mx-auto px-6 h-[52px] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-[#1D1D1F] flex items-center justify-center text-white font-bold text-xs">
              P
            </div>
            <span className="text-[17px] font-semibold tracking-tight text-[#1D1D1F]">
              PaSend
            </span>
          </Link>
          <Badge variant="success" className="hidden sm:inline-flex mt-0.5">
            Morph Testnet
          </Badge>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden md:inline-block text-xs text-[#8E8E93]">
            Powered by x402
          </span>
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded bg-[#F5F5F7] border border-[#E5E5E5]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34C759]" />
            <span className="text-[11px] font-medium text-[#6E6E73]">Connected</span>
          </div>

          {showDashboardLink && (
            <Link href="/dashboard" className="ml-2">
              <Button variant="primary" className="py-1.5 px-4 text-sm h-auto rounded-lg">
                Dashboard
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
