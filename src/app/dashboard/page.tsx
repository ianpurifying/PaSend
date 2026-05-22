"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useAgentStream } from "@/hooks/useAgentStream";
import StatsCards from "@/components/dashboard/StatsCards";
import TaskPanel from "@/components/dashboard/TaskPanel";
import AgentActivity from "@/components/dashboard/AgentActivity";
import TransactionFeed from "@/components/dashboard/TransactionFeed";
import CostBreakdown from "@/components/dashboard/CostBreakdown";
import Nav from "@/components/Nav";

const COOLDOWN_MS = 10_000; // 10 seconds between runs

export default function DashboardPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const lastTaskRef = useRef<string>("");
  const cooldownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { events, status } = useAgentStream(sessionId);

  // Refresh data when agent completes
  useEffect(() => {
    if (status === "complete" && isRunning) {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      setIsRunning(false);
      setRefreshKey((k) => k + 1);

      // Start cooldown timer
      const endTime = Date.now() + COOLDOWN_MS;
      setCooldownRemaining(Math.ceil(COOLDOWN_MS / 1000));

      if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
      cooldownTimerRef.current = setInterval(() => {
        const remaining = Math.ceil((endTime - Date.now()) / 1000);
        if (remaining <= 0) {
          setCooldownRemaining(0);
          if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
        } else {
          setCooldownRemaining(remaining);
        }
      }, 250);
    }
  }, [status, isRunning]);

  const handleRunTask = useCallback(
    async (task: string) => {
      // Anti-spam: block duplicate in-flight requests
      if (isRunning) return;

      // Anti-spam: block during cooldown
      if (cooldownRemaining > 0) return;

      // Anti-spam: block exact duplicate back-to-back
      if (task === lastTaskRef.current && cooldownRemaining > 0) return;

      lastTaskRef.current = task;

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
    },
    [isRunning, cooldownRemaining]
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col">
      <Nav />

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-6 py-10 space-y-8">
        <StatsCards refreshKey={refreshKey} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-8">
            <TaskPanel
              onRun={handleRunTask}
              isRunning={isRunning}
              cooldownRemaining={cooldownRemaining}
            />
            <AgentActivity events={events} status={status} />
          </div>

          <div className="space-y-8">
            <TransactionFeed refreshKey={refreshKey} />
            <CostBreakdown />
          </div>
        </div>
      </main>

      <footer className="max-w-[1120px] w-full mx-auto px-6 py-8 text-center border-t border-[#E5E5E5] mt-auto">
        <p className="text-[13px] text-[#8E8E93]">
          PaSend — AI Payment Gateway for Filipino Freelancers
        </p>
      </footer>
    </div>
  );
}
