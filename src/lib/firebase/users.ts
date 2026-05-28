import { getDb } from "./admin";
import { Timestamp } from "firebase-admin/firestore";

// ──────────────────────────────────────────
// Types
// ──────────────────────────────────────────

export interface UserProfile {
  address: string;
  displayName: string | null;
  role: "client" | "freelancer" | "both";
  reputation: number;
  completedJobs: number;
  totalEarned: number;
  totalSpent: number;
  createdAt: Date;
}

// ──────────────────────────────────────────
// User helpers
// ──────────────────────────────────────────

export async function getOrCreateUser(address: string): Promise<UserProfile> {
  const db = getDb();
  const normalizedAddress = address.toLowerCase();
  const doc = await db.collection("users").doc(normalizedAddress).get();

  if (doc.exists) {
    return docToUser(doc);
  }

  // Create new user with defaults
  const newUser = {
    address: normalizedAddress,
    displayName: null,
    role: "client" as const,
    reputation: 50,
    completedJobs: 0,
    totalEarned: 0,
    totalSpent: 0,
    createdAt: Timestamp.now(),
  };

  await db.collection("users").doc(normalizedAddress).set(newUser);

  return {
    ...newUser,
    createdAt: new Date(),
  };
}

export async function updateUser(
  address: string,
  updates: Partial<Omit<UserProfile, "address" | "createdAt">>
): Promise<void> {
  const db = getDb();
  const normalizedAddress = address.toLowerCase();
  await db.collection("users").doc(normalizedAddress).update(updates);
}

export async function getUserReputation(address: string): Promise<number> {
  const db = getDb();
  const normalizedAddress = address.toLowerCase();
  const doc = await db.collection("users").doc(normalizedAddress).get();

  if (!doc.exists) return 50; // Default reputation

  const data = doc.data()!;
  return data.reputation ?? 50;
}

// ──────────────────────────────────────────
// Internal helpers
// ──────────────────────────────────────────

function docToUser(
  doc: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot
): UserProfile {
  const data = doc.data()!;
  return {
    address: data.address,
    displayName: data.displayName || null,
    role: data.role,
    reputation: data.reputation ?? 50,
    completedJobs: data.completedJobs || 0,
    totalEarned: data.totalEarned || 0,
    totalSpent: data.totalSpent || 0,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
}
