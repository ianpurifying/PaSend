"use client";

import { SSEEvent } from "@/hooks/useAgentStream";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Icon, { IconName } from "../ui/Icon";
import { motion, AnimatePresence } from "framer-motion";

const STEP_CONFIG: Record<
  string,
  { icon: IconName; label: string; color: string; iconColor: string }
> = {
  connected: { icon: "externalLink", label: "Connected", color: "text-[#6E6E73]", iconColor: "text-[#8E8E93]" },
  generating: { icon: "scroll", label: "Generating draft", color: "text-[#0071E3]", iconColor: "text-[#0071E3]" },
  draft_complete: {
    icon: "document",
    label: "Draft complete",
    color: "text-[#1D1D1F]",
    iconColor: "text-[#0071E3]"
  },
  paying: { icon: "creditCard", label: "Processing payment", color: "text-[#FF9500]", iconColor: "text-[#FF9500]" },
  paid: { icon: "checkCircle", label: "Payment confirmed", color: "text-[#34C759]", iconColor: "text-[#34C759]" },
  complete: { icon: "sparkle", label: "Task complete", color: "text-[#34C759]", iconColor: "text-[#34C759]" },
  error: { icon: "error", label: "Error", color: "text-[#FF3B30]", iconColor: "text-[#FF3B30]" },
};

interface AgentActivityProps {
  events: SSEEvent[];
  status: "idle" | "running" | "complete" | "error";
}

export default function AgentActivity({ events, status }: AgentActivityProps) {
  if (events.length === 0 && status === "idle") {
    return (
      <Card variant="default">
        <div className="flex items-center gap-2 mb-4">
          <Icon name="robot" className="text-[#1D1D1F]" size={20} />
          <h2 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
            Agent Activity
          </h2>
        </div>
        <div className="flex flex-col items-center justify-center py-10 text-[#8E8E93]">
          <Icon name="robot" size={40} className="mb-4 text-[#D1D1D6]" />
          <p className="text-[15px]">Agent is idle. Run a task to see activity.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="default" className="flex flex-col max-h-[600px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Icon name="robot" className="text-[#1D1D1F]" size={20} />
          <h2 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
            Agent Activity
          </h2>
        </div>
        {status === "running" && (
          <Badge variant="warning" dot>Running</Badge>
        )}
        {status === "complete" && (
          <Badge variant="success" dot>Complete</Badge>
        )}
        {status === "error" && (
          <Badge variant="error" dot>Error</Badge>
        )}
      </div>

      <div className="space-y-3 overflow-y-auto pr-2 -mr-2">
        <AnimatePresence initial={false}>
          {events
            .filter((e) => e.step !== "connected" && e.step !== "heartbeat")
            .filter((e, idx, arr) => {
              // Hide 'paying' if 'paid' or 'error' exists later for same service
              if (e.step === "paying") {
                const isFinished = arr.slice(idx + 1).some(
                  (laterEvent) => (laterEvent.step === "paid" || laterEvent.step === "error") && laterEvent.service === e.service
                );
                if (isFinished) return false;
              }
              return true;
            })
            .map((event, i) => {
              const config = STEP_CONFIG[event.step] || {
                icon: "pulse",
                label: event.step,
                color: "text-[#6E6E73]",
                iconColor: "text-[#8E8E93]"
              };

              const rawResult = event.result as Record<string, unknown> | undefined;
              const payload = (rawResult?.result as Record<string, unknown>) || rawResult;

              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-start gap-3 p-4 rounded-2xl bg-[#F5F5F7] border border-transparent"
                >
                  <div className="shrink-0 mt-0.5">
                    {event.step === "paying" ? (
                      <Icon name="spinner" className="animate-spin text-[#FF9500]" size={18} />
                    ) : (
                      <Icon name={config.icon} className={config.iconColor} size={18} />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className={`text-[14px] font-medium ${config.color}`}>
                      {event.step === "paying" && event.service
                        ? `Paying for ${event.service}...`
                        : event.step === "paid" && event.service
                          ? `${event.service} — Paid`
                          : event.step === "complete"
                            ? `All done! Total: $${event.totalCost} USDC`
                            : event.step === "error"
                              ? event.message
                              : event.step === "generating"
                                ? event.message
                                : event.step === "draft_complete"
                                  ? "Draft generated successfully"
                                  : config.label}
                    </div>
                    
                    {/* Draft Content */}
                    {event.step === "draft_complete" && event.draft && (
                      <div className="mt-3 p-3 bg-white rounded-xl border border-[#E5E5E5] text-[13px] leading-relaxed text-[#1D1D1F] max-h-48 overflow-y-auto whitespace-pre-wrap">
                        {event.draft}
                      </div>
                    )}

                    {/* Service Results */}
                    {event.step === "paid" && payload && (
                      <div className="mt-3 p-3 bg-white rounded-xl border border-[#E5E5E5] text-[13px]">
                        {event.service === "Stock Image" && payload.url ? (
                          <div className="relative aspect-video rounded-lg overflow-hidden border border-[#E5E5E5]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={payload.url as string} alt="Generated Stock" className="object-cover w-full h-full" />
                          </div>
                        ) : event.service === "Grammar Check" ? (
                          <div>
                            <p className="text-[#1D1D1F] font-medium mb-2">Score: {payload.score as number}/100</p>
                            {(payload.corrections as {original: string, corrected: string}[])?.length > 0 ? (
                              <ul className="space-y-1.5 text-xs">
                                {(payload.corrections as {original: string, corrected: string}[]).map((c, idx) => (
                                  <li key={idx} className="flex flex-wrap gap-1.5">
                                    <span className="line-through text-[#FF3B30]">{c.original}</span>
                                    <span className="text-[#8E8E93]">→</span>
                                    <span className="text-[#34C759] font-medium">{c.corrected}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-xs text-[#6E6E73]">No corrections needed!</p>
                            )}
                          </div>
                        ) : event.service === "SEO Analysis" ? (
                          <div>
                            <p className="text-[#1D1D1F] font-medium mb-2">Score: {payload.score as number}/100</p>
                            <ul className="pl-4 space-y-1 text-xs list-disc text-[#6E6E73] marker:text-[#D1D1D6]">
                              {(payload.suggestions as string[])?.map((s, idx) => (
                                <li key={idx}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <pre className="text-[11px] text-[#6E6E73] overflow-x-auto">{JSON.stringify(payload, null, 2)}</pre>
                        )}
                      </div>
                    )}

                    {/* Metadata Footer */}
                    <div className="mt-2 flex items-center gap-3">
                      {event.step === "paying" && event.price && (
                        <span className="text-[11px] text-[#8E8E93] font-medium">
                          ${event.price} USDC
                        </span>
                      )}
                      {event.step === "paid" && event.txHash && (
                        <a
                          href={`${process.env.NEXT_PUBLIC_MORPH_EXPLORER || "https://explorer-hoodi.morph.network"}/tx/${event.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-mono text-[#0071E3] hover:underline inline-flex items-center gap-1"
                        >
                          {event.txHash.slice(0, 10)}...{event.txHash.slice(-8)}
                          <Icon name="externalLink" size={10} />
                        </a>
                      )}
                      {event.step === "paid" && event.cost && (
                        <span className="text-[11px] font-medium text-[#1D1D1F]">
                          Cost: ${event.cost}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>
    </Card>
  );
}
