"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function FinalCTA() {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { scale: 0.9, opacity: 0, y: 50 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power4.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="py-32 bg-[#0A0A0A] relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(52,199,89,0.15)_0%,#0A0A0A_70%)]" />
      </div>

      <div
        ref={contentRef}
        className="relative z-10 max-w-4xl mx-auto px-6 text-center"
      >
        <h2 className="text-[48px] sm:text-[72px] font-bold tracking-tight text-white mb-8 leading-[1.05]">
          Ready to reclaim <br /> your margin?
        </h2>
        <p className="text-[20px] text-white/60 mb-12 max-w-2xl mx-auto">
          Join the next generation of freelancers building autonomous workflows on Morph L2.
        </p>

        <Link href="/dashboard">
          <button className="h-[64px] px-12 text-[19px] font-medium bg-white text-black rounded-full hover:scale-105 transition-transform duration-300 shadow-[0_0_40px_rgba(255,255,255,0.3)]">
            Start Building for Free
          </button>
        </Link>
      </div>
    </section>
  );
}
