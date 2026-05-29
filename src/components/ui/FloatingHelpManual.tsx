"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, X, CheckCircle2, Cpu, Briefcase } from "lucide-react";

export default function FloatingHelpManual() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-[100] w-12 h-12 bg-[#037DD6] hover:bg-[#0266B3] text-white rounded-full flex items-center justify-center shadow-[0_8px_30px_rgb(3,125,214,0.3)] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        aria-label="Open Demo Guide"
      >
        <HelpCircle size={24} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsOpen(false);
            }}
          >
            <motion.div
              className="w-full max-w-[420px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              role="dialog"
              aria-modal="true"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-elevated)]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <HelpCircle size={18} />
                  </div>
                  <h2 className="text-base font-bold text-[var(--color-text-primary)]">
                    Demo Guide
                  </h2>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto custom-scrollbar">
                <div className="mb-7">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-4">
                    How to test the system
                  </h3>

                  <div className="space-y-4">
                    <div className="flex gap-3.5 items-start">
                      <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                        1
                      </div>
                      <div>
                        <p className="text-[14px] font-medium text-[var(--color-text-primary)]">
                          Open 2 browsers
                        </p>
                        <div className="text-[13px] text-[var(--color-text-muted)] mt-1.5 space-y-0.5">
                          <p>• Browser 1 = Client</p>
                          <p>• Browser 2 = Freelancer</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3.5 items-center">
                      <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center text-xs font-bold shrink-0">
                        2
                      </div>
                      <p className="text-[14px] font-medium text-[var(--color-text-primary)]">
                        Client posts a job
                      </p>
                    </div>

                    <div className="flex gap-3.5 items-center">
                      <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center text-xs font-bold shrink-0">
                        3
                      </div>
                      <p className="text-[14px] font-medium text-[var(--color-text-primary)]">
                        Freelancer applies to the job
                      </p>
                    </div>

                    <div className="flex gap-3.5 items-center">
                      <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center text-xs font-bold shrink-0">
                        4
                      </div>
                      <p className="text-[14px] font-medium text-[var(--color-text-primary)]">
                        Client accepts the freelancer
                      </p>
                    </div>

                    <div className="flex gap-3.5 items-center">
                      <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center text-xs font-bold shrink-0">
                        5
                      </div>
                      <p className="text-[14px] font-medium text-[var(--color-text-primary)]">
                        Freelancer submits proof of completion
                      </p>
                    </div>

                    <div className="flex gap-3.5 items-center">
                      <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center text-xs font-bold shrink-0">
                        6
                      </div>
                      <p className="text-[14px] font-medium text-[var(--color-text-primary)]">
                        Client releases escrow payment
                      </p>
                    </div>

                    <div className="flex gap-3.5 items-start mt-2 bg-green-500/10 border border-green-500/20 p-3 rounded-xl">
                      <div className="mt-0.5 text-green-500 shrink-0">
                        <CheckCircle2 size={16} strokeWidth={2.5} />
                      </div>
                      <p className="text-[13px] text-[var(--color-text-primary)] font-medium leading-relaxed">
                        Freelancer payout and wallet balance update
                        automatically
                      </p>
                    </div>
                  </div>
                </div>

                <div className="h-px w-full bg-[var(--color-border)] my-6" />

                <div>
                  <div className="space-y-2.5">
                    <div className="bg-[var(--color-elevated)] border border-[var(--color-border)] rounded-xl p-3.5 flex gap-3 items-start">
                      <Cpu
                        size={16}
                        className="text-orange-400 shrink-0 mt-0.5"
                      />
                      <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                        <strong className="text-[var(--color-text-primary)] font-semibold">
                          AI Tools tab in Freelance role
                        </strong>{" "}
                        use the{" "}
                        <strong className="text-orange-400 font-semibold">
                          x402 micropayment system
                        </strong>
                      </p>
                    </div>
                    <div className="bg-[var(--color-elevated)] border border-[var(--color-border)] rounded-xl p-3.5 flex gap-3 items-start">
                      <Briefcase
                        size={16}
                        className="text-purple-400 shrink-0 mt-0.5"
                      />
                      <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                        <strong className="text-[var(--color-text-primary)] font-semibold">
                          Freelancer & Client
                        </strong>{" "}
                        system works as a{" "}
                        <strong className="text-purple-400 font-semibold">
                          Payroll + B2B system
                        </strong>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 border-t border-[var(--color-border)] bg-[var(--color-elevated)]">
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-full py-2.5 bg-[#037DD6] hover:bg-[#0266B3] text-white rounded-xl text-[14px] font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  Got it, let's go!
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
