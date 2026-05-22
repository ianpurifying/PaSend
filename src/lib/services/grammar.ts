/**
 * Grammar service — thin wrapper for pre-computed AI grammar data.
 * No Gemini API calls. Accepts data from the unified orchestrator.
 */

export interface GrammarResult {
  corrected: string;
  corrections: { original: string; corrected: string; reason: string }[];
  score: number;
}

/**
 * Build grammar result from unified orchestrator output.
 * Applies corrections to the original text to produce the corrected version.
 */
export function buildGrammarResult(
  originalText: string,
  aiGrammar: {
    corrections: { original: string; corrected: string; reason: string }[];
    score: number;
  }
): GrammarResult {
  let corrected = originalText;

  for (const c of aiGrammar.corrections) {
    corrected = corrected.replace(c.original, c.corrected);
  }

  return {
    corrected,
    corrections: aiGrammar.corrections,
    score: aiGrammar.score,
  };
}
