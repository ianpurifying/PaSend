import { getDb } from "./admin";
import { Timestamp } from "firebase-admin/firestore";

// ──────────────────────────────────────────
// Types
// ──────────────────────────────────────────

export interface Application {
  id?: string;
  jobId: string;
  freelancerAddress: string;
  bid: number;
  coverLetter: string;
  status: "pending" | "accepted" | "rejected";
  appliedAt: Date;
  skills: string[];
}

// ──────────────────────────────────────────
// Application helpers
// ──────────────────────────────────────────

export async function submitApplication(
  app: Omit<Application, "id" | "appliedAt" | "status">
): Promise<string> {
  const db = getDb();
  const ref = await db.collection("applications").add({
    ...app,
    status: "pending",
    appliedAt: Timestamp.now(),
  });

  return ref.id;
}

export async function getApplication(appId: string): Promise<Application | null> {
  const db = getDb();
  const doc = await db.collection("applications").doc(appId).get();
  if (!doc.exists) return null;
  return docToApplication(doc);
}

export async function getApplicationsByJob(
  jobId: string
): Promise<Application[]> {
  const db = getDb();
  const snapshot = await db
    .collection("applications")
    .where("jobId", "==", jobId)
    .get();

  const applications = snapshot.docs.map(docToApplication);
  return applications.sort((a, b) => b.appliedAt.getTime() - a.appliedAt.getTime());
}

export async function getApplicationsByFreelancer(
  address: string
): Promise<Application[]> {
  const db = getDb();
  const snapshot = await db
    .collection("applications")
    .where("freelancerAddress", "==", address)
    .get();

  const applications = snapshot.docs.map(docToApplication);
  return applications.sort((a, b) => b.appliedAt.getTime() - a.appliedAt.getTime());
}

export async function updateApplicationStatus(
  appId: string,
  status: Application["status"]
): Promise<void> {
  const db = getDb();
  await db.collection("applications").doc(appId).update({ status });
}

// ──────────────────────────────────────────
// Internal helpers
// ──────────────────────────────────────────

function docToApplication(
  doc: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot
): Application {
  const data = doc.data()!;
  return {
    id: doc.id,
    jobId: data.jobId,
    freelancerAddress: data.freelancerAddress,
    bid: data.bid,
    coverLetter: data.coverLetter,
    status: data.status,
    appliedAt: data.appliedAt?.toDate() || new Date(),
    skills: data.skills || [],
  };
}
