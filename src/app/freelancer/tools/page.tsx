"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useAgentStream } from "@/hooks/useAgentStream";
import TaskPanel from "@/components/dashboard/TaskPanel";
import AgentActivity from "@/components/dashboard/AgentActivity";
import { Sparkles } from "lucide-react";

const COOLDOWN_MS = 10_000;

export default function AIToolsPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const lastTaskRef = useRef<string>("");
  const cooldownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { events, status } = useAgentStream(sessionId);

  useEffect(() => {
    if (status === "complete" && isRunning) {
      setIsRunning(false);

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
      if (isRunning || cooldownRemaining > 0) return;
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
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-10">
      {/* Premium Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center justify-center p-3 bg-purple-500/10 rounded-2xl mb-2">
          <Sparkles size={24} className="text-purple-500" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[--color-text-primary]">
          AI Workspace
        </h1>
        <p className="text-[15px] sm:text-base text-[--color-text-muted] max-w-xl mx-auto">
          Describe what you need. The agent will handle the grammar, SEO, and imagery automatically via x402 micropayments.
        </p>
      </div>

      {/* Main Workspace Layout */}
      <div className="space-y-6">
        <TaskPanel
          onRun={handleRunTask}
          isRunning={isRunning}
          cooldownRemaining={cooldownRemaining}
        />
        
        {/* Only show AgentActivity if there's an active session or events */}
        {(status !== "idle" || events.length > 0) && (
          <AgentActivity events={events} status={status} />
        )}
      </div>
    </div>
  );
}
