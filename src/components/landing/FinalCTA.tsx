"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function FinalCTA() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  return (
    <section ref={sectionRef} className="py-20 sm:py-28 relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#3B82F6]/5 to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#3B82F6]/8 blur-[180px] rounded-full pointer-events-none" />

      <div className="container-default relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto"
        >
          <h2 className="text-headline text-[--color-text-primary] mb-4">
            Ready to build trust?
          </h2>
          <p className="text-lg text-[--color-text-secondary] mb-10 leading-relaxed">
            Whether you need work done or you&apos;re looking for work, PaSend
            ensures verified payment for verified work.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/jobs/create">
              <Button size="lg" variant="primary" className="w-full sm:w-auto animate-float">
                I Need Work Done
              </Button>
            </Link>
            <Link href="/explore">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                I&apos;m Looking for Work
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
