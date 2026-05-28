import { getDb } from "./admin";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

// ──────────────────────────────────────────
// Types
// ──────────────────────────────────────────

export type DisputeStatus =
  | "open"
  | "under_review"
  | "resolved_release"
  | "resolved_refund"
  | "resolved_partial"
  | "escalated"
  | "arbitration";

export interface DisputeEvidence {
  type: "text" | "image" | "link";
  content: string;
  submittedBy: string;
  submittedAt: Date;
}

export interface Dispute {
  id?: string;
  jobId: string;
  escrowId: string;
  initiatedBy: string;
  reason: string;
  level: 1 | 2 | 3;
  evidence: DisputeEvidence[];
  status: DisputeStatus;
  resolution: string | null;
  resolvedAt: Date | null;
  createdAt: Date;
}

// ──────────────────────────────────────────
// Dispute helpers
// ──────────────────────────────────────────

export async function createDispute(
  dispute: Omit<Dispute, "id" | "createdAt" | "resolvedAt" | "resolution">
): Promise<string> {
  const db = getDb();
  const ref = await db.collection("disputes").add({
    ...dispute,
    resolution: null,
    resolvedAt: null,
    evidence: dispute.evidence.map((e) => ({
      ...e,
      submittedAt: Timestamp.fromDate(e.submittedAt),
    })),
    createdAt: Timestamp.now(),
  });

  // Update global stats
  await db
    .collection("stats")
    .doc("global")
    .set(
      {
        totalDisputes: FieldValue.increment(1),
        lastUpdated: Timestamp.now(),
      },
      { merge: true }
    );

  return ref.id;
}

export async function getDispute(disputeId: string): Promise<Dispute | null> {
  const db = getDb();
  const doc = await db.collection("disputes").doc(disputeId).get();
  if (!doc.exists) return null;

  return docToDispute(doc);
}

export async function getDisputesByJob(jobId: string): Promise<Dispute[]> {
  const db = getDb();
  const snapshot = await db
    .collection("disputes")
    .where("jobId", "==", jobId)
    .get();

  const disputes = snapshot.docs.map(docToDispute);
  return disputes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function addEvidence(
  disputeId: string,
  evidence: DisputeEvidence
): Promise<void> {
  const db = getDb();
  await db
    .collection("disputes")
    .doc(disputeId)
    .update({
      evidence: FieldValue.arrayUnion({
        ...evidence,
        submittedAt: Timestamp.fromDate(evidence.submittedAt),
      }),
    });
}

export async function updateDisputeStatus(
  disputeId: string,
  status: DisputeStatus,
  resolution?: string
): Promise<void> {
  const db = getDb();
  const data: Record<string, unknown> = { status };

  if (resolution !== undefined) {
    data.resolution = resolution;
  }

  const isResolved = status.startsWith("resolved_");
  if (isResolved) {
    data.resolvedAt = Timestamp.now();
  }

  await db.collection("disputes").doc(disputeId).update(data);
}

export async function listDisputesByUser(address: string): Promise<Dispute[]> {
  const db = getDb();

  // Query disputes where user is the initiator
  const snapshot = await db
    .collection("disputes")
    .where("initiatedBy", "==", address)
    .get();

  const disputes = snapshot.docs.map(docToDispute);
  return disputes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// ──────────────────────────────────────────
// Internal helpers
// ──────────────────────────────────────────

function docToDispute(
  doc: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot
): Dispute {
  const data = doc.data()!;
  return {
    id: doc.id,
    jobId: data.jobId,
    escrowId: data.escrowId,
    initiatedBy: data.initiatedBy,
    reason: data.reason,
    level: data.level,
    evidence: (data.evidence || []).map(
      (e: Record<string, unknown>) =>
        ({
          type: e.type,
          content: e.content,
          submittedBy: e.submittedBy,
          submittedAt: e.submittedAt
            ? (e.submittedAt as FirebaseFirestore.Timestamp).toDate()
            : new Date(),
        }) as DisputeEvidence
    ),
    status: data.status,
    resolution: data.resolution || null,
    resolvedAt: data.resolvedAt?.toDate() || null,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
}
