import { getDb } from "./admin";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

// ──────────────────────────────────────────
// Types
// ──────────────────────────────────────────

export interface Transaction {
  id?: string;
  taskId: string;
  service: "grammar_check" | "seo_analysis" | "stock_image";
  amount: string;
  txHash: string;
  blockNumber?: number;
  fromAddress: string;
  toAddress: string;
  timestamp: Date;
  status: "confirmed" | "pending" | "failed";
}

export interface TaskStep {
  name: string;
  status: "pending" | "running" | "completed" | "failed";
  result?: unknown;
  txHash?: string;
  cost?: string;
}

export interface AgentTask {
  id?: string;
  sessionId: string;
  taskDescription: string;
  status: "running" | "completed" | "failed";
  draft?: string;
  services: TaskStep[];
  totalCost: string;
  createdAt: Date;
  completedAt?: Date;
}

// ──────────────────────────────────────────
// Transaction helpers
// ──────────────────────────────────────────

export async function logTransaction(tx: Omit<Transaction, "id">): Promise<string> {
  const db = getDb();
  const ref = await db.collection("transactions").add({
    ...tx,
    timestamp: Timestamp.fromDate(tx.timestamp),
  });

  // Update global stats
  await db
    .collection("stats")
    .doc("global")
    .set(
      {
        totalTransactions: FieldValue.increment(1),
        totalSpent: FieldValue.increment(parseFloat(tx.amount)),
        lastUpdated: Timestamp.now(),
      },
      { merge: true }
    );

  return ref.id;
}

export async function getTransactions(limit = 20): Promise<Transaction[]> {
  const db = getDb();
  const snapshot = await db
    .collection("transactions")
    .orderBy("timestamp", "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      taskId: data.taskId,
      service: data.service,
      amount: data.amount,
      txHash: data.txHash,
      blockNumber: data.blockNumber,
      fromAddress: data.fromAddress,
      toAddress: data.toAddress,
      timestamp: data.timestamp?.toDate() || new Date(),
      status: data.status,
    } as Transaction;
  });
}

// ──────────────────────────────────────────
// Agent task helpers
// ──────────────────────────────────────────

export async function logAgentTask(
  task: Omit<AgentTask, "id" | "createdAt">
): Promise<string> {
  const db = getDb();
  const ref = await db.collection("tasks").add({
    ...task,
    createdAt: Timestamp.now(),
  });

  // Update global task count
  await db
    .collection("stats")
    .doc("global")
    .set(
      {
        totalTasks: FieldValue.increment(1),
        lastUpdated: Timestamp.now(),
      },
      { merge: true }
    );

  return ref.id;
}

export async function updateTaskStatus(
  taskId: string,
  updates: Partial<AgentTask>
): Promise<void> {
  const db = getDb();
  const data: Record<string, unknown> = { ...updates };

  if (updates.completedAt) {
    data.completedAt = Timestamp.fromDate(updates.completedAt);
  }

  await db.collection("tasks").doc(taskId).update(data);
}

export async function getTask(taskId: string): Promise<AgentTask | null> {
  const db = getDb();
  const doc = await db.collection("tasks").doc(taskId).get();
  if (!doc.exists) return null;

  const data = doc.data()!;
  return {
    id: doc.id,
    sessionId: data.sessionId,
    taskDescription: data.taskDescription,
    status: data.status,
    draft: data.draft,
    services: data.services,
    totalCost: data.totalCost,
    createdAt: data.createdAt?.toDate() || new Date(),
    completedAt: data.completedAt?.toDate(),
  };
}

// ──────────────────────────────────────────
// Global stats
// ──────────────────────────────────────────

export interface GlobalStats {
  totalTransactions: number;
  totalSpent: number;
  totalTasks: number;
  lastUpdated: Date;
}

export async function getGlobalStats(): Promise<GlobalStats> {
  const db = getDb();
  const doc = await db.collection("stats").doc("global").get();

  if (!doc.exists) {
    return {
      totalTransactions: 0,
      totalSpent: 0,
      totalTasks: 0,
      lastUpdated: new Date(),
    };
  }

  const data = doc.data()!;
  return {
    totalTransactions: data.totalTransactions || 0,
    totalSpent: data.totalSpent || 0,
    totalTasks: data.totalTasks || 0,
    lastUpdated: data.lastUpdated?.toDate() || new Date(),
  };
}
