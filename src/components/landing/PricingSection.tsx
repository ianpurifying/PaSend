"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import Icon from "@/components/ui/Icon";

export default function PricingSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, index) => {
        if (!card) return;

        gsap.fromTo(
          card,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: index * 0.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 70%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="py-32 bg-[#0A0A0A] border-t border-white/10 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#34C759]/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1120px] mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-[32px] sm:text-[48px] font-bold tracking-tight text-white mb-6">
            Pay per use. <br />
            <span className="text-white/40">Not per month.</span>
          </h2>
          <p className="text-[20px] text-white/60 max-w-2xl mx-auto">
            Save up to 93% compared to traditional subscription models.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Traditional Card */}
          <div
            ref={(el) => { cardsRef.current[0] = el; }}
            className="p-10 rounded-3xl bg-white/5 border border-white/10 flex flex-col"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500">
                <Icon name="error" size={24} />
              </div>
              <h3 className="text-[24px] font-bold text-white">Traditional SaaS</h3>
            </div>
            
            <div className="space-y-6 mb-8 flex-1">
              {[
                { name: "Grammarly Premium", cost: "$12.00/mo" },
                { name: "Ahrefs/SEMrush Lite", cost: "$12.00/mo" },
                { name: "Shutterstock (10 imgs)", cost: "$12.99/mo" },
              ].map((item) => (
                <div key={item.name} className="flex justify-between items-center text-[17px]">
                  <span className="text-white/60">{item.name}</span>
                  <span className="text-white font-medium">{item.cost}</span>
                </div>
              ))}
            </div>

            <div className="pt-8 border-t border-white/10 flex justify-between items-end">
              <span className="text-[17px] font-semibold text-white/60">Monthly Total</span>
              <span className="text-[36px] font-bold tracking-tight text-red-400 leading-none">$36.99</span>
            </div>
          </div>

          {/* PaSend Card */}
          <div
            ref={(el) => { cardsRef.current[1] = el; }}
            className="p-10 rounded-3xl bg-gradient-to-b from-[#34C759]/10 to-transparent border border-[#34C759]/30 flex flex-col relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-[#34C759]" />
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-[#34C759] flex items-center justify-center text-black">
                <Icon name="checkCircle" size={24} />
              </div>
              <h3 className="text-[24px] font-bold text-white">PaSend via x402</h3>
            </div>
            
            <div className="space-y-6 mb-8 flex-1">
              {[
                { name: "Grammar Check", cost: "$0.01/use" },
                { name: "SEO Analysis", cost: "$0.02/use" },
                { name: "Stock Image", cost: "$0.03/use" },
              ].map((item) => (
                <div key={item.name} className="flex justify-between items-center text-[17px]">
                  <span className="text-white">{item.name}</span>
                  <span className="text-[#34C759] font-medium">{item.cost}</span>
                </div>
              ))}
            </div>

            <div className="pt-8 border-t border-[#34C759]/20 flex justify-between items-end">
              <span className="text-[17px] font-semibold text-white/60">Per Task Total</span>
              <span className="text-[48px] font-bold tracking-tight text-[#34C759] leading-none drop-shadow-[0_0_15px_rgba(52,199,89,0.5)]">$0.06</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
