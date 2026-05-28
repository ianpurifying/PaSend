"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { Shield, CheckCircle, Zap } from "lucide-react";

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const trustRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

      tl.fromTo(
        badgeRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.3 }
      )
        .fromTo(
          titleRef.current?.querySelectorAll(".hero-line") || [],
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, stagger: 0.12 },
          "-=0.4"
        )
        .fromTo(
          subtitleRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          "-=0.5"
        )
        .fromTo(
          ctaRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          "-=0.5"
        )
        .fromTo(
          trustRef.current,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          "-=0.4"
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center pt-24 pb-20 overflow-hidden"
    >
      {/* Ambient gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#3B82F6]/8 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#8B5CF6]/6 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#10B981]/5 blur-[160px] rounded-full pointer-events-none" />

      <div className="relative z-10 container-default text-center flex flex-col items-center">
        {/* Badge */}
        <div
          ref={badgeRef}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full glass mb-8"
          style={{ opacity: 0 }}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[--color-success] opacity-75 animate-ping" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[--color-success]" />
          </span>
          <span className="text-[13px] font-medium text-[--color-text-secondary]">
            Powered by Blockchain · Escrow Protected
          </span>
        </div>

        {/* Title */}
        <h1
          ref={titleRef}
          className="text-display max-w-4xl mx-auto mb-6"
        >
          <span className="hero-line block text-[--color-text-primary]" style={{ opacity: 0 }}>
            Verified Work.
          </span>
          <span className="hero-line block gradient-text-accent" style={{ opacity: 0 }}>
            Verified Payment.
          </span>
        </h1>

        {/* Subtitle */}
        <p
          ref={subtitleRef}
          className="text-lg sm:text-xl text-[--color-text-secondary] max-w-2xl mx-auto mb-10 leading-relaxed"
          style={{ opacity: 0 }}
        >
          Programmable trust infrastructure for physical and digital work.
          Escrow protection, AI-assisted validation, and instant settlement.
        </p>

        {/* CTAs */}
        <div
          ref={ctaRef}
          className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto"
          style={{ opacity: 0 }}
        >
          <Link href="/jobs/create">
            <Button size="lg" variant="primary" className="w-full sm:w-auto">
              Post a Job
            </Button>
          </Link>
          <Link href="/explore">
            <Button size="lg" variant="secondary" className="w-full sm:w-auto">
              Find Work
            </Button>
          </Link>
        </div>

        {/* Trust indicators */}
        <div
          ref={trustRef}
          className="flex flex-wrap items-center justify-center gap-6 mt-10 text-sm text-[--color-text-muted]"
          style={{ opacity: 0 }}
        >
          <span className="flex items-center gap-1.5">
            <Shield size={14} className="text-[--color-success]" />
            Escrow Protected
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle size={14} className="text-[--color-accent]" />
            AI Validated
          </span>
          <span className="flex items-center gap-1.5">
            <Zap size={14} className="text-[--color-warning]" />
            Instant Settlement
          </span>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40 animate-bounce">
        <span className="text-[10px] text-[--color-text-muted] uppercase tracking-[0.15em] font-medium">
          Scroll
        </span>
        <div className="w-[1px] h-6 bg-gradient-to-b from-white/40 to-transparent" />
      </div>
    </section>
  );
}
