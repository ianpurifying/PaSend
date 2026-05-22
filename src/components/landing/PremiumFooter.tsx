import Image from "next/image";

export default function PremiumFooter() {
  return (
    <footer className="bg-[#0A0A0A] border-t border-white/10 pt-20 pb-10 relative overflow-hidden">
      <div className="max-w-[1120px] mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 relative bg-white/10 rounded-lg flex items-center justify-center">
                {/* Fallback to text if logo image is missing */}
                <Image src="/logo.png" alt="PaSend Logo" fill sizes="32px" className="object-contain p-1" />
              </div>
              <span className="text-[20px] font-bold text-white tracking-tight">PaSend</span>
            </div>
            <p className="text-[15px] text-white/50 max-w-xs">
              The autonomous AI payment gateway built on Morph L2 and x402.
            </p>
          </div>

          <div className="flex gap-12">
            <div className="flex flex-col gap-3">
              <h4 className="text-[13px] font-semibold text-white/80 uppercase tracking-wider mb-2">Product</h4>
              <a href="#" className="text-[15px] text-white/50 hover:text-white transition-colors">Features</a>
              <a href="#" className="text-[15px] text-white/50 hover:text-white transition-colors">Pricing</a>
              <a href="#" className="text-[15px] text-white/50 hover:text-white transition-colors">Dashboard</a>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="text-[13px] font-semibold text-white/80 uppercase tracking-wider mb-2">Developers</h4>
              <a href="#" className="text-[15px] text-white/50 hover:text-white transition-colors">Documentation</a>
              <a href="#" className="text-[15px] text-white/50 hover:text-white transition-colors">GitHub</a>
              <a href="#" className="text-[15px] text-white/50 hover:text-white transition-colors">x402 Protocol</a>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[13px] text-white/40">
            © {new Date().getFullYear()} PaSend. All rights reserved. Built during #MorphBuildSprint.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-[13px] text-white/40 hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="text-[13px] text-white/40 hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
