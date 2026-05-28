"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const testimonials = [
  {
    quote:
      "I used to chase payments for weeks. Now funds release the moment I upload my before/after photos. PaSend changed everything.",
    name: "Marco R.",
    role: "Plumber · Manila",
    address: "0x1a2b3c4d",
  },
  {
    quote:
      "The milestone escrow gives me confidence to start big projects. I know I'll get paid for every phase of work I deliver.",
    name: "Aisha K.",
    role: "Full-Stack Developer · Remote",
    address: "0x5e6f7a8b",
  },
  {
    quote:
      "I funded escrow and knew my money was safe until the work was verified. No more trust issues with new contractors.",
    name: "James L.",
    role: "Property Manager · Cebu",
    address: "0x9c0d1e2f",
  },
];

function getColorFromAddress(addr: string): string {
  let hash = 0;
  for (let i = 0; i < addr.length; i++) {
    hash = addr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash) % 360;
  return `hsl(${h}, 60%, 50%)`;
}

export default function Testimonials() {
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
            Testimonials
          </span>
          <h2 className="text-headline text-[--color-text-primary]">
            Trusted by Workers and Clients
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="surface p-6 flex flex-col"
            >
              <p className="text-sm text-[--color-text-secondary] leading-relaxed mb-6 flex-1">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3 pt-4 border-t border-[--color-border]">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: getColorFromAddress(t.address) }}
                >
                  {t.name.slice(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-medium text-[--color-text-primary]">
                    {t.name}
                  </p>
                  <p className="text-xs text-[--color-text-muted]">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
