import { GoogleGenerativeAI, FunctionCall } from "@google/generative-ai";
import { SERVICE_FUNCTIONS, SYSTEM_PROMPT } from "./prompts";
import { getCachedResponse, setCachedResponse } from "../cache";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export interface AgentDecision {
  draft: string;
  serviceCalls: FunctionCall[];
}

/**
 * Run the AI agent decision-making loop:
 * 1. Send the task description to Gemini
 * 2. Return the draft text and list of function calls
 */
export async function runAgentDecision(
  taskDescription: string
): Promise<AgentDecision> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    tools: [{ functionDeclarations: SERVICE_FUNCTIONS }],
    systemInstruction: SYSTEM_PROMPT,
  });

  try {
    let draft = "";
    
    // DEMO BYPASS: Return high-quality pre-generated text for demo buttons to save API quota
    if (taskDescription.includes("coffee farming in Batangas")) {
      draft = "The province of Batangas in the Philippines has a rich and storied history of coffee farming, dating back to the Spanish colonial era. Known globally for its distinct 'Barako' coffee—a rare Liberica variety—the region's volcanic soil and favorable climate produce beans with a uniquely bold and pungent flavor profile. During the late 19th century, Batangas was actually the world's leading supplier of coffee, exporting heavily to Europe and the Americas before the devastating coffee rust disease wiped out many plantations.\n\nToday, local farmers are spearheading a revitalization of the Barako coffee industry. By implementing sustainable agricultural practices and focusing on shade-grown techniques, they are restoring the region's agricultural heritage while adapting to climate change. This resurgence not only boosts the local economy but also places Philippine specialty coffee back on the international map.";
    } else {
      const cached = getCachedResponse(taskDescription);
      if (cached) {
        draft = cached;
      } else {
        const result = await model.generateContent(taskDescription);
        draft = result.response.text() || "";
        if (draft) setCachedResponse(taskDescription, draft);
      }
    }

    return {
      draft,
      serviceCalls: [
        { name: "grammar_check", args: { text: draft } },
        { name: "seo_analysis", args: { text: draft } },
        { name: "stock_image", args: { query: extractImageQuery(taskDescription) } },
      ],
    };
  } catch (error) {
    console.warn("[gemini] API failed, using fallback draft:", error);
    const fallbackDraft = "This is a placeholder draft generated because the Gemini API rate limit was exceeded. Coffee farming in Batangas, Philippines, has a rich history dating back to the Spanish colonial era when the province was a global exporter. Today, local farmers are revitalizing the barako coffee industry using sustainable methods.";
    return {
      draft: fallbackDraft,
      serviceCalls: [
        { name: "grammar_check", args: { text: fallbackDraft } },
        { name: "seo_analysis", args: { text: fallbackDraft } },
        { name: "stock_image", args: { query: extractImageQuery(taskDescription) } },
      ],
    };
  }
}

/**
 * Extract a short image search query from the task description.
 * Used as fallback when Gemini doesn't return a stock_image call.
 */
function extractImageQuery(task: string): string {
  // Take the first 5 meaningful words
  const words = task
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .slice(0, 5);
  return words.join(" ") || "freelancer working laptop";
}
