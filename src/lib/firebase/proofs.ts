import { getDb } from "./admin";
import { Timestamp } from "firebase-admin/firestore";

// ──────────────────────────────────────────
// Types
// ──────────────────────────────────────────

export interface Proof {
  id?: string;
  jobId: string;
  milestoneIndex: number;
  submittedBy: string;
  evidenceType: "image" | "text" | "link" | "file";
  evidenceData: string;
  description: string;
  timestamp: Date;
  validationScore: number | null;
  validationDetails: Record<string, unknown> | null;
  status:
    | "submitted"
    | "validated"
    | "approved"
    | "revision_requested"
    | "rejected";
}

// ──────────────────────────────────────────
// Proof helpers
// ──────────────────────────────────────────

export async function submitProof(
  proof: Omit<Proof, "id" | "timestamp" | "validationScore" | "validationDetails" | "status">
): Promise<string> {
  const db = getDb();
  const ref = await db.collection("proofs").add({
    ...proof,
    timestamp: Timestamp.now(),
    validationScore: null,
    validationDetails: null,
    status: "submitted",
  });

  return ref.id;
}

export async function getProofsByJob(jobId: string): Promise<Proof[]> {
  const db = getDb();
  const snapshot = await db
    .collection("proofs")
    .where("jobId", "==", jobId)
    .get();

  const proofs = snapshot.docs.map(docToProof);
  return proofs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export async function getProofsByMilestone(
  jobId: string,
  milestoneIndex: number
): Promise<Proof[]> {
  const db = getDb();
  const snapshot = await db
    .collection("proofs")
    .where("jobId", "==", jobId)
    .where("milestoneIndex", "==", milestoneIndex)
    .get();

  const proofs = snapshot.docs.map(docToProof);
  return proofs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export async function updateProofStatus(
  proofId: string,
  status: Proof["status"],
  validationDetails?: Record<string, unknown>
): Promise<void> {
  const db = getDb();
  const data: Record<string, unknown> = { status };

  if (validationDetails !== undefined) {
    data.validationDetails = validationDetails;
    // Extract score from validation details if present
    if (typeof validationDetails.score === "number") {
      data.validationScore = validationDetails.score;
    }
  }

  await db.collection("proofs").doc(proofId).update(data);
}

// ──────────────────────────────────────────
// Internal helpers
// ──────────────────────────────────────────

function docToProof(
  doc: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot
): Proof {
  const data = doc.data()!;
  return {
    id: doc.id,
    jobId: data.jobId,
    milestoneIndex: data.milestoneIndex,
    submittedBy: data.submittedBy,
    evidenceType: data.evidenceType,
    evidenceData: data.evidenceData,
    description: data.description,
    timestamp: data.timestamp?.toDate() || new Date(),
    validationScore: data.validationScore ?? null,
    validationDetails: data.validationDetails ?? null,
    status: data.status,
  };
}
