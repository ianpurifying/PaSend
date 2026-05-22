"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import Icon from "@/components/ui/Icon";

const features = [
  {
    title: "Zero Subscriptions",
    description: "Never pay a monthly fee again. Access premium AI models and tools exactly when you need them.",
    icon: "error", // Using available icons, ideally we add more
  },
  {
    title: "Instant Streaming",
    description: "Payments are streamed in milliseconds via Morph L2, enabling seamless machine-to-machine transactions.",
    icon: "checkCircle",
  },
  {
    title: "Full Autonomy",
    description: "Your AI agent evaluates costs and chooses the most efficient tools to accomplish your task.",
    icon: "robot",
  },
];

export default function FeaturesSection() {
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
            delay: index * 0.1,
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 75%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="py-32 bg-[#0A0A0A] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#34C759]/5 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-[1120px] mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-[32px] sm:text-[48px] font-bold tracking-tight text-white mb-6">
            Engineered for <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#34C759] to-[#28a745]">Efficiency.</span>
          </h2>
          <p className="text-[20px] text-white/60 max-w-2xl mx-auto">
            A robust infrastructure designed to eliminate waste and maximize your productivity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              ref={(el) => {
                cardsRef.current[index] = el;
              }}
              className="group relative p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors duration-500 overflow-hidden"
            >
              {/* Hover Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#34C759]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-500">
                  <Icon name={feature.icon as any} size={24} />
                </div>
                <h3 className="text-[20px] font-semibold text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-[15px] text-white/60 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
