import { getDb } from "./admin";
import { Timestamp } from "firebase-admin/firestore";

// ──────────────────────────────────────────
// Types
// ──────────────────────────────────────────

export type PaymentType = "escrow_fund" | "escrow_release" | "refund";
export type PaymentStatus = "pending" | "confirmed" | "failed";

export interface PaymentRecord {
  id?: string;
  jobId: string;
  escrowId: string;
  senderAddress: string;
  receiverAddress: string;
  amountUsd: number;
  amountEth: number;
  ethPriceAtTime: number;
  txHash: string;
  status: PaymentStatus;
  type: PaymentType;
  createdAt: Date;
}

// ──────────────────────────────────────────
// Payment History helpers
// ──────────────────────────────────────────

export async function createPaymentRecord(
  record: Omit<PaymentRecord, "id" | "createdAt">
): Promise<string> {
  const db = getDb();
  const ref = await db.collection("payment_history").add({
    ...record,
    createdAt: Timestamp.now(),
  });
  return ref.id;
}

export async function updatePaymentStatus(
  paymentId: string,
  status: PaymentStatus,
  txHash?: string
): Promise<void> {
  const db = getDb();
  const data: Record<string, unknown> = { status };
  if (txHash) data.txHash = txHash;
  await db.collection("payment_history").doc(paymentId).update(data);
}

export async function getPaymentsByAddress(
  address: string,
  role: "client" | "freelancer",
  limit = 50
): Promise<PaymentRecord[]> {
  const db = getDb();
  const field = role === "client" ? "senderAddress" : "receiverAddress";

  const snapshot = await db
    .collection("payment_history")
    .where(field, "==", address.toLowerCase())
    .limit(limit)
    .get();

  const records = snapshot.docs.map(docToPaymentRecord);
  return records.sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}

export async function getPaymentsByJob(
  jobId: string
): Promise<PaymentRecord[]> {
  const db = getDb();
  const snapshot = await db
    .collection("payment_history")
    .where("jobId", "==", jobId)
    .get();

  const records = snapshot.docs.map(docToPaymentRecord);
  return records.sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}

export async function getAllPaymentsForAddress(
  address: string,
  limit = 50
): Promise<PaymentRecord[]> {
  const db = getDb();
  const addr = address.toLowerCase();

  // Firestore doesn't support OR queries on different fields, so we do two queries
  const [sentSnap, receivedSnap] = await Promise.all([
    db
      .collection("payment_history")
      .where("senderAddress", "==", addr)
      .limit(limit)
      .get(),
    db
      .collection("payment_history")
      .where("receiverAddress", "==", addr)
      .limit(limit)
      .get(),
  ]);

  const seen = new Set<string>();
  const records: PaymentRecord[] = [];

  for (const doc of [...sentSnap.docs, ...receivedSnap.docs]) {
    if (!seen.has(doc.id)) {
      seen.add(doc.id);
      records.push(docToPaymentRecord(doc));
    }
  }

  return records.sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}

// ──────────────────────────────────────────
// Internal helpers
// ──────────────────────────────────────────

function docToPaymentRecord(
  doc:
    | FirebaseFirestore.QueryDocumentSnapshot
    | FirebaseFirestore.DocumentSnapshot
): PaymentRecord {
  const data = doc.data()!;
  return {
    id: doc.id,
    jobId: data.jobId,
    escrowId: data.escrowId,
    senderAddress: data.senderAddress,
    receiverAddress: data.receiverAddress,
    amountUsd: data.amountUsd,
    amountEth: data.amountEth,
    ethPriceAtTime: data.ethPriceAtTime,
    txHash: data.txHash,
    status: data.status,
    type: data.type,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
}
