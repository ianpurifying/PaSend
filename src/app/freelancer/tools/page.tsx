"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useAgentStream } from "@/hooks/useAgentStream";
import { useIdentity } from "@/contexts/IdentityContext";
import StatsCards from "@/components/dashboard/StatsCards";
import TaskPanel from "@/components/dashboard/TaskPanel";
import AgentActivity from "@/components/dashboard/AgentActivity";
import TransactionFeed from "@/components/dashboard/TransactionFeed";
import CostBreakdown from "@/components/dashboard/CostBreakdown";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Sparkles, Zap, FileText, Search, Image } from "lucide-react";

const COOLDOWN_MS = 10_000;

const aiTools = [
  { name: "Grammar Check", icon: FileText, price: "$0.01", description: "Fix grammar and improve clarity" },
  { name: "SEO Analysis", icon: Search, price: "$0.02", description: "Optimize content for search engines" },
  { name: "Stock Image", icon: Image, price: "$0.03", description: "Find relevant images for your content" },
];

export default function AIToolsPage() {
  const { isConnected } = useIdentity();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const lastTaskRef = useRef<string>("");
  const cooldownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { events, status } = useAgentStream(sessionId);

  useEffect(() => {
    if (status === "complete" && isRunning) {
      setIsRunning(false);
      setRefreshKey((k) => k + 1);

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
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={20} className="text-purple-400" />
          <h1 className="text-title text-[--color-text-primary]">AI Work Tools</h1>
        </div>
        <p className="text-sm text-[--color-text-muted]">
          Pay-per-use AI utilities via x402 micropayments. No subscriptions.
        </p>
      </div>

      {/* Available Tools */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {aiTools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Card key={tool.name}>
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/15 flex items-center justify-center flex-shrink-0">
                    <Icon size={18} className="text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[--color-text-primary]">{tool.name}</p>
                    <p className="text-xs text-[--color-text-muted]">{tool.description}</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <Zap size={10} className="text-[--color-warning]" />
                  <span className="text-xs font-medium text-[--color-success]">{tool.price} USDC</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Agent Dashboard (migrated from old /dashboard) */}
      <StatsCards refreshKey={refreshKey} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <TaskPanel
            onRun={handleRunTask}
            isRunning={isRunning}
            cooldownRemaining={cooldownRemaining}
          />
          <AgentActivity events={events} status={status} />
        </div>
        <div className="space-y-6">
          <TransactionFeed refreshKey={refreshKey} />
          <CostBreakdown />
        </div>
      </div>
    </div>
  );
}
