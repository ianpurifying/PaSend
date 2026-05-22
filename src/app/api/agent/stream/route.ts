import { onSSE, offSSE, SSEEvent } from "@/lib/sse/emitter";

/**
 * GET /api/agent/stream?sessionId=xxx
 *
 * Server-Sent Events endpoint for real-time agent status updates.
 * The dashboard connects to this and receives events as the agent executes.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const sessionId = url.searchParams.get("sessionId");

  if (!sessionId) {
    return new Response("Missing sessionId parameter", { status: 400 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection event
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ step: "connected", sessionId })}\n\n`
        )
      );

      // Heartbeat to keep connection alive (every 15 seconds)
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ step: "heartbeat" })}\n\n`
            )
          );
        } catch {
          clearInterval(heartbeat);
        }
      }, 15000);

      // Listen for SSE events for this session
      const listener = (event: SSEEvent) => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
          );

          // Close stream when task completes or errors fatally
          if (event.step === "complete" || event.step === "error") {
            clearInterval(heartbeat);
            setTimeout(() => {
              try {
                controller.close();
              } catch {
                // Already closed
              }
            }, 1000);
          }
        } catch {
          clearInterval(heartbeat);
          offSSE(sessionId, listener);
        }
      };

      onSSE(sessionId, listener);

      // Cleanup on client disconnect
      req.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        offSSE(sessionId, listener);
        try {
          controller.close();
        } catch {
          // Already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no", // Disable Nginx buffering
    },
  });
}
