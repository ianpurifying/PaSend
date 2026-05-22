/**
 * Local deterministic text analysis — zero API calls.
 * Provides word count, readability, keyword density, passive voice detection,
 * title validation, and whitespace normalization.
 */

export interface LocalAnalysis {
  wordCount: number;
  sentenceCount: number;
  readabilityScore: number; // 0-100 Flesch-Kincaid approximation
  keywordDensity: { keyword: string; density: number }[];
  passiveVoiceCount: number;
  passiveVoiceExamples: string[];
  whitespaceIssues: number;
}

/**
 * Run all local analysis on a text body.
 */
export function computeLocalAnalysis(text: string): LocalAnalysis {
  const cleaned = cleanWhitespace(text);
  const words = getWords(cleaned);
  const sentences = getSentences(cleaned);

  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    readabilityScore: computeReadability(words, sentences),
    keywordDensity: computeKeywordDensity(words),
    passiveVoiceCount: detectPassiveVoice(sentences).length,
    passiveVoiceExamples: detectPassiveVoice(sentences).slice(0, 3),
    whitespaceIssues: countWhitespaceIssues(text),
  };
}

/**
 * Split text into words (lowercase, non-empty).
 */
function getWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s'-]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

/**
 * Split text into sentences.
 */
function getSentences(text: string): string[] {
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Flesch-Kincaid Reading Ease approximation.
 * Score 0-100 (higher = easier to read).
 */
function computeReadability(words: string[], sentences: string[]): number {
  if (words.length === 0 || sentences.length === 0) return 0;

  const totalSyllables = words.reduce((sum, w) => sum + estimateSyllables(w), 0);
  const avgWordsPerSentence = words.length / sentences.length;
  const avgSyllablesPerWord = totalSyllables / words.length;

  // Flesch Reading Ease formula
  const score =
    206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;

  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Estimate syllable count for English words.
 */
function estimateSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 2) return 1;

  let count = 0;
  const vowels = "aeiouy";
  let prevVowel = false;

  for (const ch of w) {
    const isVowel = vowels.includes(ch);
    if (isVowel && !prevVowel) count++;
    prevVowel = isVowel;
  }

  // Adjust for silent 'e'
  if (w.endsWith("e") && count > 1) count--;
  // Minimum 1 syllable
  return Math.max(1, count);
}

/**
 * Compute top keyword density (words with 3+ characters).
 * Returns top 5 keywords sorted by frequency.
 */
function computeKeywordDensity(
  words: string[]
): { keyword: string; density: number }[] {
  const stopWords = new Set([
    "the", "and", "for", "are", "but", "not", "you", "all", "can",
    "had", "her", "was", "one", "our", "out", "has", "have", "from",
    "they", "been", "this", "that", "with", "will", "each", "make",
    "like", "long", "look", "many", "some", "than", "them", "then",
    "these", "into", "could", "other", "more", "very", "when", "come",
    "made", "after", "back", "also", "their", "which", "about",
  ]);

  const freq = new Map<string, number>();

  for (const word of words) {
    if (word.length < 3 || stopWords.has(word)) continue;
    freq.set(word, (freq.get(word) || 0) + 1);
  }

  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([keyword, count]) => ({
      keyword,
      density: Math.round((count / words.length) * 100) / 100,
    }));
}

/**
 * Detect passive voice patterns using regex heuristics.
 * Looks for "to be" + past participle patterns.
 */
function detectPassiveVoice(sentences: string[]): string[] {
  const passivePattern =
    /\b(is|are|was|were|be|been|being)\s+(\w+ed|built|made|done|seen|known|found|given|shown|taken|written|broken|chosen|driven|spoken|stolen|woken)\b/gi;

  const matches: string[] = [];
  for (const sentence of sentences) {
    if (passivePattern.test(sentence)) {
      matches.push(sentence.slice(0, 80) + (sentence.length > 80 ? "..." : ""));
    }
    passivePattern.lastIndex = 0; // Reset regex state
  }
  return matches;
}

/**
 * Count whitespace issues (duplicate spaces, trailing whitespace, etc.)
 */
function countWhitespaceIssues(text: string): number {
  let count = 0;
  // Duplicate spaces
  count += (text.match(/  +/g) || []).length;
  // Trailing whitespace on lines
  count += (text.match(/[ \t]+$/gm) || []).length;
  // Multiple blank lines
  count += (text.match(/\n{3,}/g) || []).length;
  return count;
}

/**
 * Clean whitespace issues in text.
 */
export function cleanWhitespace(text: string): string {
  return text
    .replace(/  +/g, " ") // Collapse multiple spaces
    .replace(/[ \t]+$/gm, "") // Remove trailing whitespace
    .replace(/\n{3,}/g, "\n\n") // Max 2 consecutive newlines
    .trim();
}

/**
 * Validate title/heading quality.
 */
export function validateTitle(title: string): {
  valid: boolean;
  issues: string[];
} {
  const issues: string[] = [];

  if (title.length < 10) issues.push("Title is too short (< 10 characters)");
  if (title.length > 70) issues.push("Title is too long for SEO (> 70 characters)");
  if (title === title.toLowerCase()) issues.push("Title should use title case or sentence case");
  if (!/[a-zA-Z]/.test(title.charAt(0))) issues.push("Title should start with a letter");

  return { valid: issues.length === 0, issues };
}
