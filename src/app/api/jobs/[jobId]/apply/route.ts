import { NextResponse } from "next/server";
import { submitApplication, getApplicationsByJob } from "@/lib/firebase/applications";
import { getJob, incrementApplicantCount } from "@/lib/firebase/jobs";
import { getWalletFromRequest } from "@/lib/auth/wallet";

/**
 * POST /api/jobs/[jobId]/apply — Submit job application
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const walletAddress = getWalletFromRequest(req);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet required to apply" }, { status: 401 });
    }

    const { jobId } = await params;
    const job = await getJob(jobId);

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.status !== "open") {
      return NextResponse.json({ error: "Job is not accepting applications" }, { status: 400 });
    }

    if (job.clientAddress.toLowerCase() === walletAddress.toLowerCase()) {
      return NextResponse.json({ error: "Cannot apply to your own job" }, { status: 400 });
    }

    const existingApps = await getApplicationsByJob(jobId);
    const hasApplied = existingApps.some(app => app.freelancerAddress.toLowerCase() === walletAddress.toLowerCase());
    if (hasApplied) {
      return NextResponse.json({ error: "You have already applied to this job" }, { status: 400 });
    }

    const body = await req.json();
    const { bid, coverLetter, skills } = body;

    const applicationId = await submitApplication({
      jobId,
      freelancerAddress: walletAddress,
      bid: bid ? parseFloat(bid) : job.budget,
      coverLetter: coverLetter || "",
      skills: skills || [],
    });

    await incrementApplicantCount(jobId);

    return NextResponse.json({ success: true, applicationId }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to apply";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * GET /api/jobs/[jobId]/apply — List applications (job owner only)
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const walletAddress = getWalletFromRequest(req);
    const { jobId } = await params;

    const job = await getJob(jobId);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const applications = await getApplicationsByJob(jobId);

    // Only job owner can see full application details
    if (!walletAddress || job.clientAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      const hasApplied = walletAddress ? applications.some(app => app.freelancerAddress.toLowerCase() === walletAddress.toLowerCase()) : false;
      return NextResponse.json({ applications: [], count: job.applicantCount, hasApplied });
    }

    return NextResponse.json({ applications, count: applications.length });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch applications";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
