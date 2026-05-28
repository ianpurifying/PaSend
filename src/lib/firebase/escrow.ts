import { getDb } from "./admin";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

// ──────────────────────────────────────────
// Types
// ──────────────────────────────────────────

export type EscrowStatus =
  | "unfunded"
  | "funded"
  | "in_progress"
  | "proof_submitted"
  | "under_review"
  | "released"
  | "disputed";

export interface EscrowMilestone {
  index: number;
  amount: number;
  status: "locked" | "released" | "refunded";
  releasedAt: Date | null;
}

export interface Escrow {
  id?: string;
  jobId: string;
  clientAddress: string;
  freelancerAddress: string | null;
  totalAmount: number;
  milestones: EscrowMilestone[];
  currentMilestoneIndex: number;
  status: EscrowStatus;
  fundedAt: Date | null;
  autoReleaseDeadline: Date | null;
  autoReleaseHours: number;
  createdAt: Date;
}

// ──────────────────────────────────────────
// Escrow helpers
// ──────────────────────────────────────────

export async function createEscrow(
  escrow: Omit<Escrow, "id" | "createdAt">
): Promise<string> {
  const db = getDb();
  const ref = await db.collection("escrows").add({
    ...escrow,
    fundedAt: escrow.fundedAt ? Timestamp.fromDate(escrow.fundedAt) : null,
    autoReleaseDeadline: escrow.autoReleaseDeadline
      ? Timestamp.fromDate(escrow.autoReleaseDeadline)
      : null,
    milestones: escrow.milestones.map((m) => ({
      ...m,
      releasedAt: m.releasedAt ? Timestamp.fromDate(m.releasedAt) : null,
    })),
    createdAt: Timestamp.now(),
  });

  // Update global stats
  await db
    .collection("stats")
    .doc("global")
    .set(
      {
        totalEscrows: FieldValue.increment(1),
        lastUpdated: Timestamp.now(),
      },
      { merge: true }
    );

  return ref.id;
}

export async function getEscrow(escrowId: string): Promise<Escrow | null> {
  const db = getDb();
  const doc = await db.collection("escrows").doc(escrowId).get();
  if (!doc.exists) return null;

  return docToEscrow(doc);
}

export async function getEscrowByJob(jobId: string): Promise<Escrow | null> {
  const db = getDb();
  const snapshot = await db
    .collection("escrows")
    .where("jobId", "==", jobId)
    .limit(1)
    .get();

  if (snapshot.empty) return null;
  return docToEscrow(snapshot.docs[0]);
}

export async function updateEscrowStatus(
  escrowId: string,
  status: EscrowStatus
): Promise<void> {
  const db = getDb();
  const data: Record<string, unknown> = { status };

  if (status === "funded") {
    data.fundedAt = Timestamp.now();
  }

  await db.collection("escrows").doc(escrowId).update(data);
}

export async function releaseMilestone(
  escrowId: string,
  milestoneIndex: number
): Promise<void> {
  const db = getDb();
  const doc = await db.collection("escrows").doc(escrowId).get();
  if (!doc.exists) throw new Error(`Escrow ${escrowId} not found`);

  const data = doc.data()!;
  const milestones = [...data.milestones];

  if (milestoneIndex < 0 || milestoneIndex >= milestones.length) {
    throw new Error(`Invalid milestone index: ${milestoneIndex}`);
  }

  milestones[milestoneIndex] = {
    ...milestones[milestoneIndex],
    status: "released",
    releasedAt: Timestamp.now(),
  };

  const allReleased = milestones.every((m) => m.status === "released");

  await db
    .collection("escrows")
    .doc(escrowId)
    .update({
      milestones,
      currentMilestoneIndex: allReleased
        ? milestones.length - 1
        : milestoneIndex + 1,
      status: allReleased ? "released" : data.status,
    });
}

export async function listEscrowsByClient(
  clientAddress: string
): Promise<Escrow[]> {
  const db = getDb();
  const snapshot = await db
    .collection("escrows")
    .where("clientAddress", "==", clientAddress)
    .get();

  const escrows = snapshot.docs.map(docToEscrow);
  return escrows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function listEscrowsByFreelancer(
  freelancerAddress: string
): Promise<Escrow[]> {
  const db = getDb();
  const snapshot = await db
    .collection("escrows")
    .where("freelancerAddress", "==", freelancerAddress)
    .get();

  const escrows = snapshot.docs.map(docToEscrow);
  return escrows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// ──────────────────────────────────────────
// Internal helpers
// ──────────────────────────────────────────

function docToEscrow(
  doc: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot
): Escrow {
  const data = doc.data()!;
  return {
    id: doc.id,
    jobId: data.jobId,
    clientAddress: data.clientAddress,
    freelancerAddress: data.freelancerAddress || null,
    totalAmount: data.totalAmount,
    milestones: (data.milestones || []).map(
      (m: Record<string, unknown>) =>
        ({
          index: m.index,
          amount: m.amount,
          status: m.status,
          releasedAt: m.releasedAt
            ? (m.releasedAt as FirebaseFirestore.Timestamp).toDate()
            : null,
        }) as EscrowMilestone
    ),
    currentMilestoneIndex: data.currentMilestoneIndex || 0,
    status: data.status,
    fundedAt: data.fundedAt?.toDate() || null,
    autoReleaseDeadline: data.autoReleaseDeadline?.toDate() || null,
    autoReleaseHours: data.autoReleaseHours ?? 72,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
}
