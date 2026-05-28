"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Shield, Brain, Clock, Scale, Zap, Sparkles } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Milestone Escrow",
    description:
      "Split payments into milestones. Funds release only when work is verified. 30/40/30 or any split you need.",
    color: "var(--color-success)",
  },
  {
    icon: Brain,
    title: "AI Validation",
    description:
      "Automated proof checking with confidence scoring. Timestamps, images, and deliverable analysis.",
    color: "var(--color-accent)",
  },
  {
    icon: Clock,
    title: "Auto-Release Protection",
    description:
      "If a client goes silent, funds auto-release after the deadline. No hostage payments ever.",
    color: "var(--color-warning)",
  },
  {
    icon: Scale,
    title: "3-Level Dispute Resolution",
    description:
      "Automated review → Human moderator → Arbitration panel. Fair outcomes guaranteed.",
    color: "#8B5CF6",
  },
  {
    icon: Zap,
    title: "Instant Settlement",
    description:
      "Funds move the moment work is approved. No 30-day wait. USDC stablecoin, no FX volatility.",
    color: "var(--color-success)",
  },
  {
    icon: Sparkles,
    title: "AI Work Tools",
    description:
      "Optional AI utilities to help freelancers work faster. Grammar, SEO, translation — pay only for what you use.",
    color: "#EC4899",
  },
];

export default function FeaturesSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  return (
    <section
      id="features"
      ref={sectionRef}
      className="py-20 sm:py-28 relative"
    >
      {/* Subtle ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#3B82F6]/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="container-default relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-overline text-[--color-accent] mb-3 block">
            Features
          </span>
          <h2 className="text-headline text-[--color-text-primary] mb-4">
            Built for Trust
          </h2>
          <p className="text-lg text-[--color-text-secondary] max-w-xl mx-auto">
            Every feature designed to make payments fair, fast, and fraud-resistant.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="surface-interactive p-6 group"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${feature.color} 12%, transparent)`,
                  }}
                >
                  <Icon size={22} style={{ color: feature.color }} />
                </div>
                <h3 className="text-base font-semibold text-[--color-text-primary] mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-[--color-text-secondary] leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
