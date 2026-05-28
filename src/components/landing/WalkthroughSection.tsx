"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Briefcase, Lock, Hammer, Brain, CheckCircle, Zap } from "lucide-react";

const steps = [
  {
    icon: Briefcase,
    title: "Post a Job",
    description: "Describe the work, set milestones and budget. Physical or digital — PaSend handles both.",
    color: "--color-accent",
  },
  {
    icon: Lock,
    title: "Escrow Funded",
    description: "Payment is locked in smart contract escrow. Safe for both parties until work is verified.",
    color: "--color-success",
  },
  {
    icon: Hammer,
    title: "Work Completed",
    description: "Freelancer delivers with proof of completion — photos, code, files, or any evidence.",
    color: "--color-warning",
  },
  {
    icon: Brain,
    title: "AI Validates",
    description: "Automated proof checking with confidence scoring. Quality assurance at scale.",
    color: "#8B5CF6",
  },
  {
    icon: CheckCircle,
    title: "Client Reviews",
    description: "Three simple actions: Approve, Request Revision, or Dispute. Nothing more.",
    color: "--color-accent",
  },
  {
    icon: Zap,
    title: "Instant Payment",
    description: "Funds released immediately upon approval. No 30-day wait. No invoice chasing.",
    color: "--color-success",
  },
];

export default function WalkthroughSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="py-20 sm:py-28 relative overflow-hidden"
    >
      <div className="container-default">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-overline text-[--color-accent] mb-3 block">
            How It Works
          </span>
          <h2 className="text-headline text-[--color-text-primary] mb-4">
            From job to payment in six steps
          </h2>
          <p className="text-lg text-[--color-text-secondary] max-w-xl mx-auto">
            A transparent, trust-minimized flow that protects everyone involved.
          </p>
        </motion.div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {steps.map((step, i) => {
            const Icon = step.icon;
            const colorValue = step.color.startsWith("--")
              ? `var(${step.color})`
              : step.color;

            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 24 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group surface-interactive p-6 flex flex-col"
              >
                {/* Step number + icon */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `color-mix(in srgb, ${colorValue} 15%, transparent)` }}
                  >
                    <Icon
                      size={20}
                      style={{ color: colorValue }}
                    />
                  </div>
                  <span className="text-overline text-[--color-text-muted]">
                    Step {i + 1}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[--color-text-primary] mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-[--color-text-secondary] leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
