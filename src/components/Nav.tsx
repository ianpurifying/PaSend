"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import WalletButton from "@/components/ui/WalletButton";

interface NavProps {
  transparent?: boolean;
  showDashboardLink?: boolean;
  theme?: "dark" | "light";
}

const navLinks = [
  { label: "Go to Dashboard", href: "/dashboard" },
];

export default function Nav({ transparent }: NavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          transparent
            ? "bg-transparent"
            : "glass border-b border-[--color-border]"
        )}
      >
        <div className="container-default">
          <div className="flex items-center justify-between h-[60px]">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[--color-accent] flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <span className="text-lg font-semibold text-[--color-text-primary] tracking-tight">
                PaSend
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-2 text-sm font-medium rounded-full transition-colors duration-200",
                    pathname === link.href
                      ? "text-[--color-text-primary] bg-white/5"
                      : "text-[--color-text-secondary] hover:text-[--color-text-primary] hover:bg-white/5"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-3">
              <div className="hidden md:block">
                <WalletButton />
              </div>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden flex items-center justify-center w-10 h-10 rounded-full text-[--color-text-secondary] hover:text-[--color-text-primary] hover:bg-white/5 transition-colors"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-40 md:hidden"
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />

            {/* Panel */}
            <div className="absolute right-0 top-0 bottom-0 w-[280px] bg-[--color-surface] border-l border-[--color-border] flex flex-col">
              <div className="h-[60px] flex items-center justify-end px-4">
                <button
                  onClick={() => setMobileOpen(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-full text-[--color-text-muted] hover:text-[--color-text-primary] hover:bg-white/5"
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="flex-1 px-4 py-4 space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center px-4 py-3 text-base font-medium text-[--color-text-secondary] hover:text-[--color-text-primary] hover:bg-white/5 rounded-xl transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="pt-4 border-t border-[--color-border] mt-4">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center px-4 py-3 text-base font-medium text-[--color-accent] hover:bg-[--color-accent-muted] rounded-xl transition-colors"
                  >
                    Dashboard
                  </Link>
                </div>
              </nav>

              <div className="px-4 py-4 border-t border-[--color-border]">
                <WalletButton />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
