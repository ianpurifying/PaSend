import { getDb } from "../firebase/admin";
import { updateProofStatus } from "../firebase/proofs";
import { updateJob } from "../firebase/jobs";
import { VALIDATION_RULES, type EvidenceInput, type ValidationResult } from "./rules";

export interface ValidationSummary {
  finalScore: number;
  passed: boolean;
  results: ValidationResult[];
}

export async function runValidationEngine(
  evidence: EvidenceInput
): Promise<ValidationSummary> {
  const results: ValidationResult[] = [];
  let totalScore = 0;
  let totalWeight = 0;

  for (const rule of VALIDATION_RULES) {
    const res = rule.check(evidence);
    results.push(res);
    
    // Only count applicable rules (score >= 0)
    // A rule might return 100 with 'N/A' feedback if it doesn't apply (like digital proof on a physical job)
    totalScore += res.score * rule.weight;
    totalWeight += rule.weight;
  }

  // Normalize score to 0-100
  const finalScore = totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;
  
  // We consider a proof passed if its final score is >= 70 and no critical rules failed completely
  const criticalRulesPassed = results.every(
    r => (r.ruleName === "Evidence Provided" ? r.passed : true)
  );
  
  const passed = finalScore >= 70 && criticalRulesPassed;

  return {
    finalScore,
    passed,
    results,
  };
}

export async function validateProof(proofId: string): Promise<void> {
  const db = getDb();
  
  // Fetch proof and related job
  const proofDoc = await db.collection("proofs").doc(proofId).get();
  if (!proofDoc.exists) return;
  
  const proofData = proofDoc.data()!;
  
  const jobDoc = await db.collection("jobs").doc(proofData.jobId).get();
  if (!jobDoc.exists) return;
  
  const jobData = jobDoc.data()!;
  const milestone = jobData.milestones[proofData.milestoneIndex];

  const evidence: EvidenceInput = {
    type: proofData.evidenceType,
    data: proofData.evidenceData,
    description: proofData.description,
    jobCategory: jobData.category,
    milestoneTitle: milestone?.title || "Unknown Milestone",
  };

  // Run the engine
  const summary = await runValidationEngine(evidence);

  // Update proof status
  const newStatus = summary.passed ? "validated" : "revision_requested";
  
  await updateProofStatus(proofId, newStatus, {
    score: summary.finalScore,
    passed: summary.passed,
    results: summary.results,
    validatedAt: new Date().toISOString()
  });

  // If revision is requested by automated validation, update the job status back to in_progress
  if (!summary.passed) {
      await updateJob(proofData.jobId, { status: "in_progress" });
  }
}
