import { EventEmitter } from "events";

/**
 * SSE event types emitted during agent task execution
 */
export type SSEEvent =
  | { step: "generating"; message: string }
  | { step: "draft_complete"; draft: string }
  | { step: "paying"; service: string; price: string }
  | { step: "paid"; service: string; txHash: string; cost: string; result: unknown }
  | { step: "complete"; totalCost: string; taskId: string }
  | { step: "error"; message: string }
  | { step: "heartbeat" };

/**
 * Singleton in-memory event emitter for SSE.
 *
 * This works because:
 * 1. On Vercel, SSE keeps the function alive (same module scope)
 * 2. The POST /api/agent/run and GET /api/agent/stream share the same instance
 * 3. For demo purposes, only one user at a time
 */
const emitter = new EventEmitter();
emitter.setMaxListeners(50);

/**
 * Emit an SSE event for a specific session
 */
export function emitSSE(sessionId: string, event: SSEEvent): void {
  emitter.emit(sessionId, event);
}

/**
 * Subscribe to SSE events for a specific session
 */
export function onSSE(
  sessionId: string,
  listener: (event: SSEEvent) => void
): void {
  emitter.on(sessionId, listener);
}

/**
 * Unsubscribe from SSE events
 */
export function offSSE(
  sessionId: string,
  listener: (event: SSEEvent) => void
): void {
  emitter.off(sessionId, listener);
}

export { emitter as sseEmitter };
