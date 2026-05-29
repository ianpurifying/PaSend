import { UNIFIED_SYSTEM_PROMPT } from "./prompts";
import type { OrchestratorResult } from "./gemini";

export async function runGroqFallback(taskDescription: string): Promise<OrchestratorResult> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set in environment.");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile", // Extremely fast and capable Llama 3 model on Groq
      messages: [
        { role: "system", content: UNIFIED_SYSTEM_PROMPT },
        { role: "user", content: taskDescription },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const rawContent = data.choices[0]?.message?.content;
  if (!rawContent) {
    throw new Error("Groq returned empty content.");
  }

  const parsed = JSON.parse(rawContent) as OrchestratorResult;
  if (!parsed.article || !parsed.grammar || !parsed.seo) {
    throw new Error("Incomplete Groq response — missing required fields");
  }

  return parsed;
}
