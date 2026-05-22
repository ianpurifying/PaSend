/**
 * SEO service — merges AI-generated suggestions with local deterministic analysis.
 * No Gemini API calls. Accepts pre-computed data from the unified orchestrator
 * and enriches it with local metrics.
 */

import { computeLocalAnalysis, type LocalAnalysis } from "./local-analysis";

export interface SEOResult {
  score: number;
  suggestions: string[];
  keywords: { keyword: string; density: number }[];
  readabilityScore: number;
  wordCount: number;
  passiveVoiceCount: number;
}

/**
 * Build SEO result by merging AI suggestions with local analysis.
 */
export function buildSEOResult(
  articleText: string,
  aiSeo: {
    score: number;
    suggestions: string[];
  }
): SEOResult {
  const local: LocalAnalysis = computeLocalAnalysis(articleText);

  // Merge AI suggestions with local analysis insights
  const suggestions = [...aiSeo.suggestions];

  if (local.passiveVoiceCount > 2) {
    suggestions.push(
      `Reduce passive voice usage (${local.passiveVoiceCount} instances found)`
    );
  }

  if (local.readabilityScore < 50) {
    suggestions.push("Simplify sentence structure for better readability");
  }

  if (local.wordCount < 200) {
    suggestions.push(`Expand content to 300+ words (currently ${local.wordCount})`);
  }

  if (local.whitespaceIssues > 0) {
    suggestions.push(`Fix ${local.whitespaceIssues} whitespace formatting issues`);
  }

  return {
    score: aiSeo.score,
    suggestions,
    keywords: local.keywordDensity,
    readabilityScore: local.readabilityScore,
    wordCount: local.wordCount,
    passiveVoiceCount: local.passiveVoiceCount,
  };
}
