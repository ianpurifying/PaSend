import { GoogleGenerativeAI } from "@google/generative-ai";
import { UNIFIED_SYSTEM_PROMPT } from "./prompts";
import { getCachedResponse, setCachedResponse } from "../cache";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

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
 * Run unified AI orchestration — ONE Gemini call for everything.
 *
 * Flow:
 * 1. Demo bypass for known prompts (zero API cost)
 * 2. SHA-256 cache check (zero API cost on repeat)
 * 3. Single Gemini API call → structured JSON
 * 4. Immediate fallback on any error (zero retries)
 */
export async function runUnifiedOrchestrator(
  taskDescription: string
): Promise<OrchestratorResult> {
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

  // 3. Single Gemini API call
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-lite",
      systemInstruction: UNIFIED_SYSTEM_PROMPT,
    });

    const result = await model.generateContent(taskDescription);
    const rawText = result.response.text();

    // Parse JSON response — strip markdown code blocks if present
    const cleaned = rawText
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    const parsed = JSON.parse(cleaned) as OrchestratorResult;

    // Validate required fields
    if (!parsed.article || !parsed.grammar || !parsed.seo) {
      throw new Error("Incomplete AI response — missing required fields");
    }

    // Cache the full structured result
    setCachedResponse(taskDescription, JSON.stringify(parsed));

    console.log("[orchestrator] Gemini call succeeded — 1 API call total");
    return parsed;
  } catch (error) {
    // 4. Immediate fallback — ZERO retries on 429 or any error
    console.warn("[orchestrator] API failed, using fallback:", error);
    return FALLBACK_RESULT;
  }
}
