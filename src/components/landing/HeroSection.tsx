"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

      tl.fromTo(
        badgeRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, delay: 0.2 }
      )
        .fromTo(
          titleRef.current?.children || [],
          { y: 40, opacity: 0, rotateX: -20 },
          { y: 0, opacity: 1, rotateX: 0, duration: 1, stagger: 0.1 },
          "-=0.6"
        )
        .fromTo(
          subtitleRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 1 },
          "-=0.6"
        )
        .fromTo(
          ctaRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 1 },
          "-=0.8"
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center pt-32 pb-20 overflow-hidden bg-[#0A0A0A]"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#34C759]/10 blur-[120px] rounded-full pointer-events-none" />
      
      {/* TODO: Add Hero Video Background */}
      {/* 
        Place file here: /public/assets/videos/hero-demo.mp4 
        Recommended: .mp4, 1080p, heavily compressed, dark muted colors
      */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,#0A0A0A_100%)] absolute inset-0 z-10" />
        <video src="/assets/videos/hero-demo.mp4" autoPlay muted loop playsInline className="w-full h-full object-cover" />
      </div>

      <div className="relative z-10 max-w-[1120px] mx-auto px-6 text-center flex flex-col items-center">
        <div
          ref={badgeRef}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8"
        >
          <span className="h-2 w-2 rounded-full bg-[#34C759] shadow-[0_0_8px_#34C759]" />
          <span className="text-[13px] font-medium text-white/80">
            Built on Morph L2 · x402 Protocol
          </span>
        </div>

        <h1
          ref={titleRef}
          className="text-[56px] sm:text-[80px] font-bold tracking-tight text-white leading-[1.05] max-w-5xl mx-auto mb-8 perspective-[1000px]"
        >
          <span className="inline-block origin-bottom">The AI Payment</span>{" "}
          <span className="inline-block origin-bottom text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50">Gateway</span>{" "}
          <span className="inline-block origin-bottom">for Filipino Freelancers.</span>
        </h1>

        <p
          ref={subtitleRef}
          className="text-[20px] sm:text-[24px] text-white/60 max-w-3xl mx-auto mb-12 leading-[1.5] font-medium"
        >
          Your AI assistant pays for premium services per-use via x402 micropayments.{" "}
          <span className="text-white">
            $0.06/task instead of $37/month.
          </span>
        </p>

        <div ref={ctaRef} className="flex flex-col sm:flex-row gap-4 justify-center w-full sm:w-auto">
          <Link href="/dashboard" className="w-full sm:w-auto">
            <button className="h-[56px] px-10 text-[17px] font-medium w-full sm:w-auto bg-white text-black rounded-full hover:scale-105 transition-transform duration-300">
              Launch Demo
            </button>
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto"
          >
            <button className="h-[56px] px-10 text-[17px] font-medium w-full sm:w-auto bg-white/5 border border-white/10 text-white rounded-full hover:bg-white/10 transition-colors duration-300 backdrop-blur-md">
              View on GitHub
            </button>
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50 animate-bounce">
        <span className="text-[12px] text-white uppercase tracking-widest font-medium">Scroll</span>
        <div className="w-[1px] h-8 bg-gradient-to-b from-white to-transparent" />
      </div>
    </section>
  );
}
