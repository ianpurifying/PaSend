"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import Icon from "@/components/ui/Icon";

const steps = [
  {
    title: "Describe your intent",
    description: "Simply tell your AI what you need done. No complex configuration, no subscription management. Just plain English.",
    icon: "document",
  },
  {
    title: "AI builds the plan",
    description: "The agent analyzes your request, determines the necessary premium tools, and outlines the exact cost.",
    icon: "robot",
  },
  {
    title: "x402 Micropayments",
    description: "Payments are streamed instantly via the Morph L2 network. You only pay for the exact compute or API usage consumed.",
    icon: "creditCard",
  },
];

export default function WalkthroughSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      stepsRef.current.forEach((step, i) => {
        if (!step) return;

        gsap.fromTo(
          step,
          { opacity: 0, x: -50 },
          {
            opacity: 1,
            x: 0,
            duration: 1,
            scrollTrigger: {
              trigger: step,
              start: "top 80%",
              end: "bottom 60%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="py-32 bg-[#0A0A0A] border-t border-white/10"
    >
      <div className="max-w-[1120px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Left Side: Content */}
        <div>
          <h2 className="text-[32px] sm:text-[48px] font-bold tracking-tight text-white mb-12">
            The future of work is autonomous.
          </h2>

          <div className="space-y-12">
            {steps.map((step, index) => (
              <div
                key={index}
                ref={(el) => {
                  stepsRef.current[index] = el;
                }}
                className="flex gap-6 relative"
              >
                {/* Connecting Line */}
                {index !== steps.length - 1 && (
                  <div className="absolute top-12 left-6 w-[1px] h-full bg-white/10" />
                )}
                
                <div className="relative z-10 shrink-0 w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white">
                  <Icon name={step.icon as any} size={20} />
                </div>
                <div>
                  <h3 className="text-[20px] font-semibold text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-[17px] text-white/60 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Visual Mockup */}
        <div className="relative h-[600px] rounded-3xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center group">
          {/* Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#34C759]/20 blur-[80px] rounded-full group-hover:scale-110 transition-transform duration-700" />
          
          {/* TODO: Place file here: /public/assets/images/dashboard-ui.webp */}
          {/* Recommended: UI Mockup image, glassmorphism overlay style */}
          
          <div className="relative z-10 w-[80%] h-[80%] bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl shadow-2xl p-6 flex flex-col gap-4">
            <div className="flex gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/50" />
            </div>
            <div className="w-full h-8 bg-white/5 rounded-lg" />
            <div className="w-3/4 h-8 bg-white/5 rounded-lg" />
            <div className="w-full flex-1 bg-white/5 rounded-lg mt-4 flex items-center justify-center">
              <p className="text-white/30 text-sm font-medium uppercase tracking-widest">UI Mockup Placeholder</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
