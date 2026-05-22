"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface SSEEvent {
  step: string;
  message?: string;
  draft?: string;
  service?: string;
  price?: string;
  txHash?: string;
  cost?: string;
  result?: unknown;
  totalCost?: string;
  taskId?: string;
  sessionId?: string;
}

export function useAgentStream(sessionId: string | null) {
  const [events, setEvents] = useState<SSEEvent[]>([]);
  const [status, setStatus] = useState<"idle" | "running" | "complete" | "error">(
    "idle"
  );
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    // Close any existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const es = new EventSource(`/api/agent/stream?sessionId=${sessionId}`);
    eventSourceRef.current = es;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus("running");
    setEvents([]);

    es.onmessage = (e) => {
      try {
        const event: SSEEvent = JSON.parse(e.data);

        // Skip heartbeats from the event list
        if (event.step === "heartbeat") return;

        setEvents((prev) => [...prev, event]);

        if (event.step === "complete") {
          setStatus("complete");
          es.close();
        } else if (event.step === "error" && !event.message?.includes("failed:")) {
          // Only set error for fatal errors, not individual service failures
          setStatus("error");
        }
      } catch {
        // Ignore parse errors
      }
    };

    es.onerror = () => {
      // EventSource auto-reconnects, but after 3 failures treat as done
      setStatus((prev) => (prev === "running" ? "complete" : prev));
      es.close();
    };

    return () => {
      es.close();
    };
  }, [sessionId]);

  const reset = useCallback(() => {
    setEvents([]);
    setStatus("idle");
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  return { events, status, reset };
}
