import { getDb } from "./admin";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

// ──────────────────────────────────────────
// Types
// ──────────────────────────────────────────

export interface Milestone {
  index: number;
  title: string;
  description: string;
  percentage: number;
  status: "pending" | "in_progress" | "completed" | "released";
  amount: number;
}

export interface Job {
  id?: string;
  title: string;
  description: string;
  category: "physical" | "digital";
  subcategory: string;
  budget: number;
  milestones: Milestone[];
  clientAddress: string;
  freelancerAddress: string | null;
  status:
    | "open"
    | "in_progress"
    | "proof_submitted"
    | "under_review"
    | "completed"
    | "disputed"
    | "cancelled";
  createdAt: Date;
  deadline: Date;
  requiredProofTypes: string[];
  skills: string[];
  applicantCount: number;
  location: string | null;
}

export interface JobFilters {
  category?: "physical" | "digital";
  status?: Job["status"];
  minBudget?: number;
  maxBudget?: number;
  limit?: number;
}

// ──────────────────────────────────────────
// Job helpers
// ──────────────────────────────────────────

export async function createJob(
  job: Omit<Job, "id" | "createdAt" | "applicantCount">
): Promise<string> {
  const db = getDb();
  const ref = await db.collection("jobs").add({
    ...job,
    applicantCount: 0,
    createdAt: Timestamp.now(),
    deadline: Timestamp.fromDate(job.deadline),
  });

  // Update global stats
  await db
    .collection("stats")
    .doc("global")
    .set(
      {
        totalJobs: FieldValue.increment(1),
        lastUpdated: Timestamp.now(),
      },
      { merge: true }
    );

  return ref.id;
}

export async function getJob(jobId: string): Promise<Job | null> {
  const db = getDb();
  const doc = await db.collection("jobs").doc(jobId).get();
  if (!doc.exists) return null;

  return docToJob(doc);
}

export async function listJobs(filters?: JobFilters): Promise<Job[]> {
  const db = getDb();
  let query: FirebaseFirestore.Query = db.collection("jobs");

  if (filters?.category) {
    query = query.where("category", "==", filters.category);
  }
  if (filters?.status) {
    query = query.where("status", "==", filters.status);
  }
  if (filters?.minBudget !== undefined) {
    query = query.where("budget", ">=", filters.minBudget);
  }
  if (filters?.maxBudget !== undefined) {
    query = query.where("budget", "<=", filters.maxBudget);
  }

  const snapshot = await query.get();
  const jobs = snapshot.docs.map(docToJob);
  return jobs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function updateJob(
  jobId: string,
  updates: Partial<Omit<Job, "id" | "createdAt">>
): Promise<void> {
  const db = getDb();
  const data: Record<string, unknown> = { ...updates };

  if (updates.deadline) {
    data.deadline = Timestamp.fromDate(updates.deadline);
  }

  await db.collection("jobs").doc(jobId).update(data);
}

export async function getJobsByClient(clientAddress: string): Promise<Job[]> {
  const db = getDb();
  const snapshot = await db
    .collection("jobs")
    .where("clientAddress", "==", clientAddress)
    .get();

  const jobs = snapshot.docs.map(docToJob);
  return jobs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function getJobsByFreelancer(
  freelancerAddress: string
): Promise<Job[]> {
  const db = getDb();
  const snapshot = await db
    .collection("jobs")
    .where("freelancerAddress", "==", freelancerAddress)
    .get();

  const jobs = snapshot.docs.map(docToJob);
  return jobs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function incrementApplicantCount(jobId: string): Promise<void> {
  const db = getDb();
  await db.collection("jobs").doc(jobId).update({
    applicantCount: FieldValue.increment(1),
  });
}

// ──────────────────────────────────────────
// Internal helpers
// ──────────────────────────────────────────

function docToJob(
  doc: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot
): Job {
  const data = doc.data()!;
  return {
    id: doc.id,
    title: data.title,
    description: data.description,
    category: data.category,
    subcategory: data.subcategory,
    budget: data.budget,
    milestones: data.milestones || [],
    clientAddress: data.clientAddress,
    freelancerAddress: data.freelancerAddress || null,
    status: data.status,
    createdAt: data.createdAt?.toDate() || new Date(),
    deadline: data.deadline?.toDate() || new Date(),
    requiredProofTypes: data.requiredProofTypes || [],
    skills: data.skills || [],
    applicantCount: data.applicantCount || 0,
    location: data.location || null,
  };
}
