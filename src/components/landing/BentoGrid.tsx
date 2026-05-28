"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Wrench, Scissors, Car, Zap, Home, Truck,
  Code, Palette, PenTool, Languages, Share2, Video,
  MapPin, Camera, FileCode, Globe,
} from "lucide-react";

const physicalJobs = [
  { icon: Wrench, label: "Plumbing" },
  { icon: Scissors, label: "Lawn Care" },
  { icon: Car, label: "Car Cleaning" },
  { icon: Zap, label: "Electrical" },
  { icon: Home, label: "Home Repair" },
  { icon: Truck, label: "Delivery" },
];

const digitalJobs = [
  { icon: Code, label: "Coding" },
  { icon: Palette, label: "Design" },
  { icon: PenTool, label: "Writing" },
  { icon: Languages, label: "Translation" },
  { icon: Share2, label: "Social Media" },
  { icon: Video, label: "Video Editing" },
];

export default function BentoGrid() {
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
            Universal
          </span>
          <h2 className="text-headline text-[--color-text-primary] mb-4">
            One Platform. Every Kind of Work.
          </h2>
          <p className="text-lg text-[--color-text-secondary] max-w-xl mx-auto">
            From plumbing to programming — PaSend handles the trust layer so you can focus on the work.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {/* Physical Services - spans 2 cols */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-2 surface p-6"
          >
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-[--color-success-muted] flex items-center justify-center">
                <Wrench size={16} className="text-[--color-success]" />
              </div>
              <h3 className="text-base font-semibold text-[--color-text-primary]">
                Physical Services
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {physicalJobs.map((job) => {
                const Icon = job.icon;
                return (
                  <div
                    key={job.label}
                    className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[--color-elevated] hover:bg-[--color-overlay] transition-colors"
                  >
                    <Icon size={20} className="text-[--color-text-secondary]" />
                    <span className="text-xs font-medium text-[--color-text-secondary]">
                      {job.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Digital Work - spans 2 cols */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-2 surface p-6"
          >
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-[--color-accent-muted] flex items-center justify-center">
                <Code size={16} className="text-[--color-accent]" />
              </div>
              <h3 className="text-base font-semibold text-[--color-text-primary]">
                Digital Work
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {digitalJobs.map((job) => {
                const Icon = job.icon;
                return (
                  <div
                    key={job.label}
                    className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[--color-elevated] hover:bg-[--color-overlay] transition-colors"
                  >
                    <Icon size={20} className="text-[--color-text-secondary]" />
                    <span className="text-xs font-medium text-[--color-text-secondary]">
                      {job.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Proof Types */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="lg:col-span-2 surface p-6"
          >
            <h3 className="text-base font-semibold text-[--color-text-primary] mb-4">
              Proof Types Supported
            </h3>
            <div className="space-y-3">
              {[
                { icon: MapPin, label: "GPS & Location verification" },
                { icon: Camera, label: "Before/after photo evidence" },
                { icon: FileCode, label: "Code diffs & deliverables" },
                { icon: Globe, label: "Screenshots & live URLs" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-3">
                    <Icon size={16} className="text-[--color-text-muted] flex-shrink-0" />
                    <span className="text-sm text-[--color-text-secondary]">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Global Payments */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="lg:col-span-2 surface p-6 gradient-border"
          >
            <h3 className="text-base font-semibold text-[--color-text-primary] mb-4">
              Global Payments
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[--color-text-secondary]">Currency</span>
                <span className="text-sm font-medium text-[--color-text-primary]">USDC Stablecoin</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[--color-text-secondary]">FX Fees</span>
                <span className="text-sm font-medium text-[--color-success]">$0.00</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[--color-text-secondary]">Settlement</span>
                <span className="text-sm font-medium text-[--color-text-primary]">Instant</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[--color-text-secondary]">Network</span>
                <span className="text-sm font-medium text-[--color-text-primary]">Morph L2</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
