"use client";

import { SSEEvent } from "@/hooks/useAgentStream";

const STEP_CONFIG: Record<
  string,
  { icon: string; label: string; color: string }
> = {
  connected: { icon: "🔗", label: "Connected", color: "text-slate-400" },
  generating: { icon: "✍️", label: "Generating draft", color: "text-blue-400" },
  draft_complete: {
    icon: "📝",
    label: "Draft complete",
    color: "text-blue-300",
  },
  paying: { icon: "💳", label: "Processing payment", color: "text-amber-400" },
  paid: { icon: "✅", label: "Payment confirmed", color: "text-emerald-400" },
  complete: { icon: "🎉", label: "Task complete", color: "text-emerald-300" },
  error: { icon: "❌", label: "Error", color: "text-red-400" },
};

interface AgentActivityProps {
  events: SSEEvent[];
  status: "idle" | "running" | "complete" | "error";
}

export default function AgentActivity({ events, status }: AgentActivityProps) {
  if (events.length === 0 && status === "idle") {
    return (
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-xl">🤖</span>
          Agent Activity
        </h2>
        <div className="flex flex-col items-center justify-center py-8 text-slate-500">
          <div className="text-4xl mb-3">🧘</div>
          <p className="text-sm">Agent is idle. Run a task to see activity.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-xl">🤖</span>
        Agent Activity
        {status === "running" && (
          <span className="inline-flex items-center gap-1.5 ml-auto text-xs font-medium text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            Running
          </span>
        )}
        {status === "complete" && (
          <span className="inline-flex items-center gap-1.5 ml-auto text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Complete
          </span>
        )}
      </h2>

      <div className="space-y-2 max-h-80 overflow-y-auto">
        {events
          .filter((e) => e.step !== "connected" && e.step !== "heartbeat")
          .filter((e, idx, arr) => {
            // Hide the 'paying' step if a 'paid' or 'error' step for the same service exists later in the array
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
              icon: "•",
              label: event.step,
              color: "text-slate-400",
            };

            // The actual service result is nested inside the JSON API envelope
            const payload = event.result?.result || event.result;

            return (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/30 fade-in-up"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="text-lg shrink-0 mt-0.5">{config.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium ${config.color}`}>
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
                                ? "Draft generated successfully:"
                                : config.label}
                  </div>
                  
                  {/* Draft Content */}
                  {event.step === "draft_complete" && event.draft && (
                    <div className="mt-2 p-3 bg-slate-900/50 rounded border border-slate-700/50 text-sm text-slate-300 max-h-40 overflow-y-auto whitespace-pre-wrap font-sans">
                      {event.draft}
                    </div>
                  )}

                  {/* Service Results */}
                  {event.step === "paid" && payload && (
                    <div className="mt-2 p-3 bg-slate-900/50 rounded border border-slate-700/50 text-sm text-slate-300">
                      {event.service === "Stock Image" && payload.url ? (
                        <div className="relative aspect-video rounded overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={payload.url as string} alt="Generated Stock" className="object-cover w-full h-full" />
                        </div>
                      ) : event.service === "Grammar Check" ? (
                        <div>
                          <p className="text-emerald-400 font-medium mb-1">Score: {payload.score as number}/100</p>
                          {(payload.corrections as any[])?.length > 0 ? (
                            <ul className="list-disc pl-4 space-y-1 text-xs">
                              {(payload.corrections as any[]).map((c, idx) => (
                                <li key={idx}>
                                  <span className="line-through text-red-400 opacity-75">{c.original}</span>{" "}
                                  <span className="text-emerald-400">→ {c.corrected}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs text-slate-400">No corrections needed!</p>
                          )}
                        </div>
                      ) : event.service === "SEO Analysis" ? (
                        <div>
                          <p className="text-blue-400 font-medium mb-1">Score: {payload.score as number}/100</p>
                          <ul className="list-disc pl-4 space-y-1 text-xs">
                            {(payload.suggestions as string[])?.map((s, idx) => (
                              <li key={idx}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <pre className="text-xs overflow-x-auto">{JSON.stringify(payload, null, 2)}</pre>
                      )}
                    </div>
                  )}

                  <div className="mt-1 flex items-center gap-2">
                    {event.step === "paying" && event.price && (
                      <span className="text-xs text-slate-500">
                        ${event.price} USDC via x402
                      </span>
                    )}
                    {event.step === "paid" && event.txHash && (
                      <a
                        href={`${process.env.NEXT_PUBLIC_MORPH_EXPLORER || "https://explorer-hoodi.morph.network"}/tx/${event.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-mono"
                      >
                        {event.txHash.slice(0, 10)}...{event.txHash.slice(-8)} ↗
                      </a>
                    )}
                    {event.step === "paid" && event.cost && (
                      <span className="text-xs text-emerald-400">
                        -${event.cost} USDC
                      </span>
                    )}
                  </div>
                </div>
                {event.step === "paying" && (
                  <svg
                    className="animate-spin h-4 w-4 text-amber-400 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
