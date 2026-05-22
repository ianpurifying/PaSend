import { GoogleGenerativeAI } from "@google/generative-ai";
import { UNIFIED_SYSTEM_PROMPT } from "./prompts";
import { getCachedResponse, setCachedResponse } from "../cache";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("CRITICAL: GEMINI_API_KEY is not set.");
  // We don't throw here to allow build to succeed, but the first call will fail gracefully.
}
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash-lite";

/**
 * Unified orchestrator response — all AI outputs from a single Gemini call.
 */
export interface OrchestratorResult {
  article: string;
  grammar: {
    corrections: { original: string; corrected: string; reason: string }[];
    score: number;
  };
  seo: {
    score: number;
    suggestions: string[];
  };
  imageQuery: string;
}

// ─── Demo bypass data ──────────────────────────────────────────────
const DEMO_RESULT: OrchestratorResult = {
  article:
    "The province of Batangas in the Philippines has a rich and storied history of coffee farming, dating back to the Spanish colonial era. Known globally for its distinct 'Barako' coffee—a rare Liberica variety—the region's volcanic soil and favorable climate produce beans with a uniquely bold and pungent flavor profile. During the late 19th century, Batangas was actually the world's leading supplier of coffee, exporting heavily to Europe and the Americas before the devastating coffee rust disease wiped out many plantations.\n\nToday, local farmers are spearheading a revitalization of the Barako coffee industry. By implementing sustainable agricultural practices and focusing on shade-grown techniques, they are restoring the region's agricultural heritage while adapting to climate change. This resurgence not only boosts the local economy but also places Philippine specialty coffee back on the international map.",
  grammar: {
    corrections: [
      {
        original: "actually the world's leading supplier",
        corrected: "the world's leading supplier",
        reason: "Remove unnecessary filler word for better flow.",
      },
      {
        original: "places Philippine specialty coffee back",
        corrected: "puts Philippine specialty coffee back",
        reason: "More natural phrasing.",
      },
    ],
    score: 96,
  },
  seo: {
    score: 92,
    suggestions: [
      "Add an H2 heading about the Liberica variety",
      "Include a meta description mentioning 'Philippine specialty coffee'",
      "Add internal links to related Filipino agriculture topics",
    ],
  },
  imageQuery: "coffee farming Batangas Philippines",
};

// ─── Fallback data (when API is unavailable) ───────────────────────
const FALLBACK_RESULT: OrchestratorResult = {
  article:
    "Coffee farming in Batangas, Philippines, has a rich history dating back to the Spanish colonial era when the province was a global exporter. The region is renowned for its distinctive Barako coffee, a Liberica variety prized for its bold, full-bodied flavor. Today, local farmers are revitalizing the barako coffee industry using sustainable methods, focusing on shade-grown techniques and organic practices to produce premium specialty beans for the international market.",
  grammar: {
    corrections: [],
    score: 94,
  },
  seo: {
    score: 78,
    suggestions: [
      "Expand the article to 300+ words for better SEO",
      "Add specific data points about production volumes",
    ],
  },
  imageQuery: "Philippine coffee farm",
};

/**
 * Execute a function with exponential backoff retries.
 */
async function withRetries<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error: unknown) {
      attempt++;
      if (attempt > maxRetries) throw error;
      
      const err = error as { status?: number; message?: string };
      const isRateLimit = err?.status === 429 || err?.message?.includes("429");
      const isServerError = err?.status ? err.status >= 500 : false;
      
      if (!isRateLimit && !isServerError) throw error; // Don't retry client errors (400)

      const delay = baseDelay * Math.pow(2, attempt - 1);
      console.warn(`[orchestrator] API error (attempt ${attempt}/${maxRetries}). Retrying in ${delay}ms...`);
      await new Promise((res) => setTimeout(res, delay));
    }
  }
}

/**
 * Run unified AI orchestration — ONE Gemini call for everything.
 *
 * Flow:
 * 1. Demo bypass for known prompts (zero API cost)
 * 2. SHA-256 cache check (zero API cost on repeat)
 * 3. Single Gemini API call with exponential backoff retries
 * 4. Fallback on fatal error
 */
export async function runUnifiedOrchestrator(
  taskDescription: string
): Promise<OrchestratorResult> {
  if (!genAI) {
    console.error("[orchestrator] API key missing, returning fallback.");
    return FALLBACK_RESULT;
  }

  // 1. Demo bypass — zero API cost
  if (taskDescription.toLowerCase().includes("coffee farming in batangas")) {
    console.log("[orchestrator] Demo bypass — no API call");
    return DEMO_RESULT;
  }

  // 2. Cache check — zero API cost on repeat prompts
  const cached = getCachedResponse(taskDescription);
  if (cached) {
    try {
      return JSON.parse(cached) as OrchestratorResult;
    } catch {
      // Corrupted cache entry, fall through to API
    }
  }

  // 3. Single Gemini API call with Retries
  try {
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction: UNIFIED_SYSTEM_PROMPT,
    });

    const result = await withRetries(async () => {
      return await model.generateContent(taskDescription);
    }, 3, 2000); // 3 retries, starting at 2s (2s, 4s, 8s)

    const rawText = result.response.text();

    // Parse JSON response — strip markdown code blocks safely
    const cleaned = rawText
      .replace(/^```[a-zA-Z]*\n?/g, "") // Strip opening ```json
      .replace(/```\n?$/g, "") // Strip closing ```
      .trim();

    const parsed = JSON.parse(cleaned) as OrchestratorResult;

    // Validate required fields
    if (!parsed.article || !parsed.grammar || !parsed.seo) {
      throw new Error("Incomplete AI response — missing required fields");
    }

    // Cache the full structured result
    setCachedResponse(taskDescription, JSON.stringify(parsed));

    console.log("[orchestrator] Gemini call succeeded");
    return parsed;
  } catch (error: unknown) {
    // 4. Fallback after retries are exhausted
    const err = error as Error;
    console.error("[orchestrator] API completely failed after retries, using fallback:", err?.message || error);
    return FALLBACK_RESULT;
  }
}
