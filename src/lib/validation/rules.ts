/**
 * Validation Rules — configurable proof validation rules per job category.
 * Each rule has a check function that returns a score (0-100) and feedback.
 */

export interface ValidationResult {
  ruleName: string;
  score: number;
  passed: boolean;
  feedback: string;
}

export interface ValidationRuleConfig {
  name: string;
  weight: number;
  check: (evidence: EvidenceInput) => ValidationResult;
}

export interface EvidenceInput {
  type: "image" | "text" | "link" | "file";
  data: string;
  description: string;
  jobCategory: "physical" | "digital";
  milestoneTitle: string;
}

// ── Individual Rules ──

function hasDescription(evidence: EvidenceInput): ValidationResult {
  const len = evidence.description.trim().length;
  if (len >= 100) {
    return { ruleName: "Description Quality", score: 100, passed: true, feedback: "Detailed description provided." };
  }
  if (len >= 30) {
    return { ruleName: "Description Quality", score: 70, passed: true, feedback: "Description is adequate but could be more detailed." };
  }
  if (len > 0) {
    return { ruleName: "Description Quality", score: 40, passed: false, feedback: "Description is too brief. Provide more context about the completed work." };
  }
  return { ruleName: "Description Quality", score: 0, passed: false, feedback: "No description provided. Please describe the completed work." };
}

function hasEvidence(evidence: EvidenceInput): ValidationResult {
  const data = evidence.data.trim();
  if (!data) {
    return { ruleName: "Evidence Provided", score: 0, passed: false, feedback: "No evidence data submitted." };
  }

  if (evidence.type === "image") {
    if (data.startsWith("http") || data.startsWith("data:image")) {
      return { ruleName: "Evidence Provided", score: 100, passed: true, feedback: "Image evidence submitted." };
    }
    return { ruleName: "Evidence Provided", score: 30, passed: false, feedback: "Image URL appears invalid." };
  }

  if (evidence.type === "link") {
    try {
      new URL(data);
      return { ruleName: "Evidence Provided", score: 100, passed: true, feedback: "Valid link evidence submitted." };
    } catch {
      return { ruleName: "Evidence Provided", score: 20, passed: false, feedback: "Invalid URL provided." };
    }
  }

  if (evidence.type === "text") {
    if (data.length >= 50) {
      return { ruleName: "Evidence Provided", score: 90, passed: true, feedback: "Text evidence provided." };
    }
    return { ruleName: "Evidence Provided", score: 50, passed: true, feedback: "Text evidence is brief." };
  }

  // file type
  if (data.length > 0) {
    return { ruleName: "Evidence Provided", score: 85, passed: true, feedback: "File evidence submitted." };
  }
  return { ruleName: "Evidence Provided", score: 0, passed: false, feedback: "No file evidence submitted." };
}

function physicalProofCheck(evidence: EvidenceInput): ValidationResult {
  if (evidence.jobCategory !== "physical") {
    return { ruleName: "Physical Proof", score: 100, passed: true, feedback: "N/A — digital job." };
  }

  // For physical jobs, we prefer image evidence
  if (evidence.type === "image") {
    return { ruleName: "Physical Proof", score: 100, passed: true, feedback: "Photo evidence submitted for physical work — good." };
  }

  if (evidence.type === "text" && evidence.data.length >= 100) {
    return { ruleName: "Physical Proof", score: 60, passed: true, feedback: "Text description provided, but photo evidence is recommended for physical work." };
  }

  return { ruleName: "Physical Proof", score: 30, passed: false, feedback: "Physical jobs should include photo evidence (before/after photos recommended)." };
}

function digitalProofCheck(evidence: EvidenceInput): ValidationResult {
  if (evidence.jobCategory !== "digital") {
    return { ruleName: "Digital Proof", score: 100, passed: true, feedback: "N/A — physical job." };
  }

  if (evidence.type === "link") {
    return { ruleName: "Digital Proof", score: 100, passed: true, feedback: "Live URL/link evidence provided — ideal for digital work." };
  }

  if (evidence.type === "file") {
    return { ruleName: "Digital Proof", score: 95, passed: true, feedback: "File deliverable submitted." };
  }

  if (evidence.type === "image") {
    return { ruleName: "Digital Proof", score: 80, passed: true, feedback: "Screenshot evidence — acceptable. Consider providing a live link as well." };
  }

  if (evidence.type === "text" && evidence.data.length >= 200) {
    return { ruleName: "Digital Proof", score: 70, passed: true, feedback: "Detailed text evidence provided." };
  }

  return { ruleName: "Digital Proof", score: 40, passed: false, feedback: "Digital work should include a deliverable link, file, or detailed screenshots." };
}

function milestoneRelevance(evidence: EvidenceInput): ValidationResult {
  const desc = evidence.description.toLowerCase();
  const milestone = evidence.milestoneTitle.toLowerCase();

  // Simple keyword overlap check
  const milestoneWords = milestone.split(/\s+/).filter(w => w.length > 3);
  const matchingWords = milestoneWords.filter(w => desc.includes(w));

  if (milestoneWords.length === 0) {
    return { ruleName: "Milestone Relevance", score: 80, passed: true, feedback: "Milestone title is too short to verify relevance." };
  }

  const overlapRatio = matchingWords.length / milestoneWords.length;

  if (overlapRatio >= 0.5) {
    return { ruleName: "Milestone Relevance", score: 100, passed: true, feedback: "Evidence description matches the milestone scope." };
  }

  if (overlapRatio > 0) {
    return { ruleName: "Milestone Relevance", score: 60, passed: true, feedback: "Some relevance to milestone detected. Consider mentioning the specific deliverables." };
  }

  return { ruleName: "Milestone Relevance", score: 30, passed: false, feedback: "Evidence description doesn't clearly relate to the milestone. Please describe how this proves the milestone is complete." };
}

// ── Rule Sets ──

export const VALIDATION_RULES: ValidationRuleConfig[] = [
  { name: "description", weight: 0.2, check: hasDescription },
  { name: "evidence", weight: 0.3, check: hasEvidence },
  { name: "physical", weight: 0.2, check: physicalProofCheck },
  { name: "digital", weight: 0.2, check: digitalProofCheck },
  { name: "relevance", weight: 0.1, check: milestoneRelevance },
];
