import Link from "next/link";

const footerLinks = [
  { label: "Explore Jobs", href: "/explore" },
  { label: "AI Tools", href: "/freelancer/tools" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Dashboard", href: "/dashboard" },
];

export default function PremiumFooter() {
  return (
    <footer className="border-t border-[--color-border] bg-[--color-surface]">
      <div className="container-default py-10 sm:py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-[--color-accent] flex items-center justify-center">
                <span className="text-white font-bold text-xs">P</span>
              </div>
              <span className="text-base font-semibold text-[--color-text-primary]">
                PaSend
              </span>
            </div>
            <p className="text-sm text-[--color-text-muted] max-w-[260px]">
              Trust infrastructure for real-world work.
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-[--color-text-secondary] hover:text-[--color-text-primary] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Network badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[--color-elevated] border border-[--color-border]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[--color-success] opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[--color-success]" />
            </span>
            <span className="text-xs font-medium text-[--color-text-secondary]">
              Built on Morph L2
            </span>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-8 pt-6 border-t border-[--color-border] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[--color-text-muted]">
            © {new Date().getFullYear()} PaSend. All rights reserved.
          </p>
          <p className="text-xs text-[--color-text-muted]">
            Powered by x402 Protocol · USDC on Morph
          </p>
        </div>
      </div>
    </footer>
  );
}
