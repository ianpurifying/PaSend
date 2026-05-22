"use client";

import { useState, useCallback } from "react";
import { useAgentStream } from "@/hooks/useAgentStream";
import StatsCards from "@/components/dashboard/StatsCards";
import TaskPanel from "@/components/dashboard/TaskPanel";
import AgentActivity from "@/components/dashboard/AgentActivity";
import TransactionFeed from "@/components/dashboard/TransactionFeed";
import CostBreakdown from "@/components/dashboard/CostBreakdown";

export default function DashboardPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { events, status } = useAgentStream(sessionId);

  // Refresh data when agent completes
  if (status === "complete" && isRunning) {
    setIsRunning(false);
    setRefreshKey((k) => k + 1);
  }

  const handleRunTask = useCallback(async (task: string) => {
    const newSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setSessionId(newSessionId);
    setIsRunning(true);

    try {
      const res = await fetch("/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, sessionId: newSessionId }),
      });

      if (!res.ok) {
        console.error("Agent run failed:", await res.text());
        setIsRunning(false);
      }
    } catch (err) {
      console.error("Agent run error:", err);
      setIsRunning(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <a href="/" className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                  P
                </div>
                <span className="text-lg font-bold text-white">PaSend</span>
              </a>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Morph Testnet
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden md:inline text-xs text-slate-500">
                Powered by x402 Protocol
              </span>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/30">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-slate-400">Connected</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Stats Cards */}
        <StatsCards refreshKey={refreshKey} />

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left column: Task + Agent Activity */}
          <div className="space-y-6">
            <TaskPanel onRun={handleRunTask} isRunning={isRunning} />
            <AgentActivity events={events} status={status} />
          </div>

          {/* Right column: Transactions + Cost */}
          <div className="space-y-6">
            <TransactionFeed refreshKey={refreshKey} />
            <CostBreakdown />
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center py-6 text-xs text-slate-600 border-t border-slate-800/30">
          <p>
            PaSend — AI Payment Gateway for Filipino Freelancers
          </p>
          <p className="mt-1">
            Built with x402 Protocol · Morph L2 · USDC · Gemini AI
          </p>
        </footer>
      </main>
    </div>
  );
}
