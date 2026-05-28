"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Check, X } from "lucide-react";

const traditional = [
  { label: "Upwork / Fiverr fee", value: "20%", bad: true },
  { label: "Payment wait time", value: "7–30 days", bad: true },
  { label: "Invoice chasing", value: "Manual", bad: true },
  { label: "Dispute resolution", value: "Slow & opaque", bad: true },
  { label: "FX conversion fees", value: "2–5%", bad: true },
];

const pasend = [
  { label: "Platform fee", value: "2.5%", good: true },
  { label: "Settlement speed", value: "Instant", good: true },
  { label: "Payment tracking", value: "Escrow protected", good: true },
  { label: "Dispute resolution", value: "3-level, transparent", good: true },
  { label: "FX fees", value: "$0 (USDC)", good: true },
];

export default function PricingSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  return (
    <section ref={sectionRef} className="py-20 sm:py-28 relative">
      <div className="container-default">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-overline text-[--color-accent] mb-3 block">
            Pricing
          </span>
          <h2 className="text-headline text-[--color-text-primary] mb-4">
            Transparent. Fair. Simple.
          </h2>
          <p className="text-lg text-[--color-text-secondary] max-w-xl mx-auto">
            Freelancers keep more. Clients pay less. Everyone trusts the process.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
          {/* Traditional */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="surface p-6"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[--color-text-primary] mb-1">
                Traditional Platforms
              </h3>
              <p className="text-sm text-[--color-text-muted]">
                The old way of getting paid
              </p>
            </div>
            <div className="space-y-4">
              {traditional.map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[--color-error-muted] flex items-center justify-center flex-shrink-0">
                      <X size={12} className="text-[--color-error]" />
                    </div>
                    <span className="text-sm text-[--color-text-secondary]">{item.label}</span>
                  </div>
                  <span className="text-sm font-medium text-[--color-error]">{item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* PaSend */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="surface gradient-border p-6 relative"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[--color-accent] text-white text-xs font-semibold">
              Recommended
            </div>
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[--color-text-primary] mb-1">
                PaSend
              </h3>
              <p className="text-sm text-[--color-text-muted]">
                Trust infrastructure
              </p>
            </div>
            <div className="space-y-4">
              {pasend.map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[--color-success-muted] flex items-center justify-center flex-shrink-0">
                      <Check size={12} className="text-[--color-success]" />
                    </div>
                    <span className="text-sm text-[--color-text-secondary]">{item.label}</span>
                  </div>
                  <span className="text-sm font-medium text-[--color-success]">{item.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-[--color-border] text-center">
              <span className="text-4xl font-bold text-[--color-text-primary]">2.5%</span>
              <span className="text-sm text-[--color-text-muted] ml-2">platform fee</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
