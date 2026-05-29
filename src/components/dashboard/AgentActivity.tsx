"use client";

import { SSEEvent } from "@/hooks/useAgentStream";
import Icon, { IconName } from "../ui/Icon";
import { motion, AnimatePresence } from "framer-motion";

const STEP_CONFIG: Record<
  string,
  { icon: IconName; color: string; iconColor: string }
> = {
  connected: { icon: "externalLink", color: "text-[--color-text-muted]", iconColor: "text-[--color-text-muted]" },
  generating: { icon: "sparkle", color: "text-[--color-text-primary]", iconColor: "text-purple-500" },
  draft_complete: { icon: "document", color: "text-[--color-text-primary]", iconColor: "text-emerald-500" },
  paying: { icon: "sparkle", color: "text-[--color-text-primary]", iconColor: "text-amber-500" },
  paid: { icon: "checkCircle", color: "text-[--color-text-primary]", iconColor: "text-emerald-500" },
  complete: { icon: "checkCircle", color: "text-[--color-success]", iconColor: "text-[--color-success]" },
  error: { icon: "error", color: "text-[--color-error]", iconColor: "text-[--color-error]" },
};

interface AgentActivityProps {
  events: SSEEvent[];
  status: "idle" | "running" | "complete" | "error";
}

export default function AgentActivity({ events, status }: AgentActivityProps) {
  if (events.length === 0 && status === "idle") {
    return null;
  }

  // Filter out connected/heartbeat, and deduplicate paying/paid logic
  const displayEvents = events
    .filter((e) => e.step !== "connected" && e.step !== "heartbeat")
    .filter((e, idx, arr) => {
      // Hide 'paying' if 'paid' or 'error' exists later for same service
      if (e.step === "paying") {
        const isFinished = arr.slice(idx + 1).some(
          (laterEvent) => (laterEvent.step === "paid" || laterEvent.step === "error") && laterEvent.service === e.service
        );
        if (isFinished) return false;
      }
      // Hide 'generating' if 'draft_complete' or 'error' exists later
      if (e.step === "generating") {
        const isFinished = arr.slice(idx + 1).some(
          (laterEvent) => laterEvent.step === "draft_complete" || laterEvent.step === "error"
        );
        if (isFinished) return false;
      }
      return true;
    });

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 pt-6">
      <AnimatePresence initial={false}>
        {displayEvents.map((event, i) => {
          const config = STEP_CONFIG[event.step] || {
            icon: "pulse",
            color: "text-[--color-text-muted]",
            iconColor: "text-[--color-text-muted]"
          };

          const rawResult = event.result as Record<string, unknown> | undefined;
          const payload = (rawResult?.result as Record<string, unknown>) || rawResult;

          // Extract specific output sections for elegant rendering
          const isDraft = event.step === "draft_complete" && !!event.draft;
          const isImage = event.step === "paid" && event.service === "Stock Image" && !!payload?.url;
          const isGrammar = event.step === "paid" && event.service === "Grammar Check" && !!payload;
          const isSEO = event.step === "paid" && event.service === "SEO Analysis" && !!payload;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex gap-4 group"
            >
              {/* Icon / Timeline */}
              <div className="flex flex-col items-center shrink-0 mt-1">
                <div className="w-8 h-8 rounded-full bg-[--color-elevated] border border-[--color-border] flex items-center justify-center shadow-sm">
                  {event.step === "paying" || event.step === "generating" ? (
                    <Icon name="spinner" className={`animate-spin ${config.iconColor}`} size={14} />
                  ) : (
                    <Icon name={config.icon} className={config.iconColor} size={14} />
                  )}
                </div>
                {/* Timeline connector (hide on last item if not complete) */}
                {i !== displayEvents.length - 1 && (
                  <div className="w-[1px] h-full bg-[--color-border] my-2 group-last:hidden" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pb-8">
                {/* Status Text */}
                <div className={`text-[15px] font-medium leading-8 ${config.color}`}>
                  {event.step === "paying" && event.service
                    ? `Paying for ${event.service}...`
                    : event.step === "paid" && event.service
                      ? `${event.service} completed`
                      : event.step === "complete"
                        ? `All done! Total Cost: ${event.totalCost} ETH`
                        : event.step === "error"
                          ? event.message
                          : event.step === "generating"
                            ? event.message
                            : event.step === "draft_complete"
                              ? "Draft generated successfully"
                              : event.step}
                </div>

                {/* Sub-content / Results Rendering */}
                {isDraft && (
                  <div className="mt-3 p-6 bg-[--color-elevated] rounded-2xl border border-[--color-border] shadow-sm">
                    <div className="prose prose-sm dark:prose-invert max-w-none text-[--color-text-primary] leading-relaxed whitespace-pre-wrap">
                      {event.draft}
                    </div>
                  </div>
                )}

                {isImage && (
                  <div className="mt-3 relative rounded-2xl overflow-hidden border border-[--color-border] shadow-sm bg-black/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={payload.url as string} alt="Generated Stock" className="w-full object-cover max-h-[400px]" />
                  </div>
                )}

                {isGrammar && (
                  <div className="mt-3 p-5 bg-[--color-elevated] rounded-2xl border border-[--color-border] shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-[--color-text-primary]">Grammar Score</span>
                      <span className="text-sm font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                        {payload.score as number}/100
                      </span>
                    </div>
                    {(payload.corrections as {original: string, corrected: string}[])?.length > 0 ? (
                      <div className="space-y-3">
                        {(payload.corrections as {original: string, corrected: string}[]).map((c, idx) => (
                          <div key={idx} className="bg-[--color-bg] rounded-lg p-3 border border-[--color-border] text-sm">
                            <p className="line-through text-[--color-error] opacity-80 mb-1">{c.original}</p>
                            <p className="text-emerald-500 font-medium">{c.corrected}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[--color-text-muted]">Perfect grammar. No corrections needed!</p>
                    )}
                  </div>
                )}

                {isSEO && (
                  <div className="mt-3 p-5 bg-[--color-elevated] rounded-2xl border border-[--color-border] shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-[--color-text-primary]">SEO Score</span>
                      <span className="text-sm font-bold text-blue-500 bg-blue-500/10 px-2.5 py-1 rounded-full">
                        {payload.score as number}/100
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {(payload.suggestions as string[])?.map((s, idx) => (
                        <li key={idx} className="flex gap-3 text-sm text-[--color-text-secondary]">
                          <span className="shrink-0 w-5 h-5 rounded-full bg-[--color-bg] border border-[--color-border] flex items-center justify-center text-[10px] font-medium text-[--color-text-muted]">
                            {idx + 1}
                          </span>
                          <span className="mt-0.5">{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tx Hash Footer for Payments */}
                {event.step === "paid" && event.txHash && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[11px] font-medium text-[--color-text-muted] bg-[--color-elevated] border border-[--color-border] px-2 py-0.5 rounded-md">
                      Cost: {event.cost} ETH
                    </span>
                    <a
                      href={`${process.env.NEXT_PUBLIC_MORPH_EXPLORER || "https://explorer-hoodi.morph.network"}/tx/${event.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-[--color-text-muted] hover:text-[--color-accent] hover:underline inline-flex items-center gap-1 transition-colors"
                    >
                      View Tx <Icon name="externalLink" size={10} />
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
