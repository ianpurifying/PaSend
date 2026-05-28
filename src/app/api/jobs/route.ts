import { NextResponse } from "next/server";
import { listJobs, createJob, type JobFilters } from "@/lib/firebase/jobs";
import { getWalletFromRequest } from "@/lib/auth/wallet";

/**
 * GET /api/jobs?category=digital&status=open&limit=20
 * Public — no auth required
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const filters: JobFilters = {};

    const category = url.searchParams.get("category");
    if (category === "physical" || category === "digital") {
      filters.category = category;
    }

    const status = url.searchParams.get("status");
    if (status) {
      filters.status = status as JobFilters["status"];
    }

    const minBudget = url.searchParams.get("minBudget");
    if (minBudget) filters.minBudget = parseFloat(minBudget);

    const maxBudget = url.searchParams.get("maxBudget");
    if (maxBudget) filters.maxBudget = parseFloat(maxBudget);

    const limit = url.searchParams.get("limit");
    if (limit) filters.limit = parseInt(limit, 10);

    const jobs = await listJobs(filters);
    return NextResponse.json({ jobs });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch jobs";
    console.error("[api/jobs] GET error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/jobs — Create a new job
 * Requires wallet address in x-wallet-address header
 */
export async function POST(req: Request) {
  try {
    const walletAddress = getWalletFromRequest(req);
    if (!walletAddress) {
      return NextResponse.json(
        { error: "Wallet connection required to post jobs" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { title, description, category, subcategory, budget, milestones, deadline, requiredProofTypes, skills, location } = body;

    if (!title || !description || !category || !budget) {
      return NextResponse.json(
        { error: "Missing required fields: title, description, category, budget" },
        { status: 400 }
      );
    }

    const jobId = await createJob({
      title,
      description,
      category,
      subcategory: subcategory || "",
      budget: parseFloat(budget),
      milestones: milestones || [
        { index: 0, title: "Full Completion", description: "Complete the job", percentage: 100, status: "pending", amount: parseFloat(budget) },
      ],
      clientAddress: walletAddress,
      freelancerAddress: null,
      status: "open",
      deadline: deadline ? new Date(deadline) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      requiredProofTypes: requiredProofTypes || ["image"],
      skills: skills || [],
      location: location || null,
    });

    return NextResponse.json({ success: true, jobId }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create job";
    console.error("[api/jobs] POST error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
