"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import Icon from "@/components/ui/Icon";

export default function BentoGrid() {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      itemsRef.current.forEach((item, index) => {
        if (!item) return;

        gsap.fromTo(
          item,
          { opacity: 0, scale: 0.95, y: 30 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: item,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="py-32 bg-[#0A0A0A] border-t border-white/10">
      <div className="max-w-[1120px] mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-[32px] sm:text-[48px] font-bold tracking-tight text-white mb-6">
            Everything you need. <br />
            <span className="text-white/40">Nothing you don&apos;t.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-[300px]">
          {/* Large Item */}
          <div
            ref={(el) => { itemsRef.current[0] = el; }}
            className="md:col-span-2 md:row-span-2 rounded-3xl bg-white/5 border border-white/10 p-8 flex flex-col relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#34C759]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10 flex-1">
              <h3 className="text-[24px] font-bold text-white mb-2">Advanced Analytics</h3>
              <p className="text-[15px] text-white/60 max-w-sm">
                Track every micro-penny spent. Complete transparency on where your compute budget is going.
              </p>
            </div>
            
            {/* TODO: Place file here: /public/assets/images/feature-analytics.webp */}
            <div className="relative z-10 h-1/2 w-full mt-auto bg-white/10 rounded-xl border border-white/10 backdrop-blur-md overflow-hidden flex items-end justify-center p-4">
               {/* Mockup bar chart */}
               <div className="flex items-end gap-2 h-full opacity-50">
                  <div className="w-8 bg-white/30 h-1/3 rounded-t-sm" />
                  <div className="w-8 bg-white/30 h-2/3 rounded-t-sm" />
                  <div className="w-8 bg-[#34C759] h-full rounded-t-sm" />
                  <div className="w-8 bg-white/30 h-1/2 rounded-t-sm" />
               </div>
            </div>
          </div>

          {/* Small Item 1 */}
          <div
            ref={(el) => { itemsRef.current[1] = el; }}
            className="rounded-3xl bg-white/5 border border-white/10 p-8 flex flex-col justify-between group overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10 w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
              <Icon name="document" size={24} />
            </div>
            <div className="relative z-10">
              <h3 className="text-[20px] font-bold text-white mb-2">Smart Contracts</h3>
              <p className="text-[15px] text-white/60">Secure, trustless execution on Morph L2.</p>
            </div>
          </div>

          {/* Small Item 2 */}
          <div
            ref={(el) => { itemsRef.current[2] = el; }}
            className="rounded-3xl bg-white/5 border border-white/10 p-8 flex flex-col justify-between group overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10 w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
              <Icon name="robot" size={24} />
            </div>
            <div className="relative z-10">
              <h3 className="text-[20px] font-bold text-white mb-2">Gemini Powered</h3>
              <p className="text-[15px] text-white/60">State of the art reasoning to orchestrate tasks.</p>
            </div>
          </div>

           {/* Wide Item */}
           <div
            ref={(el) => { itemsRef.current[3] = el; }}
            className="md:col-span-2 rounded-3xl bg-[#34C759]/10 border border-[#34C759]/20 p-8 flex items-center justify-between group overflow-hidden relative"
          >
             <div className="relative z-10">
              <h3 className="text-[24px] font-bold text-white mb-2">Global Access</h3>
              <p className="text-[15px] text-white/60 max-w-md">
                Empowering freelancers in the Philippines and beyond with access to premium tools without the premium price tag.
              </p>
            </div>
            <div className="relative z-10 hidden md:flex w-24 h-24 rounded-full bg-[#34C759] items-center justify-center text-black/50 shadow-[0_0_30px_#34C759]">
               <Icon name="checkCircle" size={40} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
