import { NextResponse } from "next/server";
import { getApplication, updateApplicationStatus } from "@/lib/firebase/applications";
import { getJob } from "@/lib/firebase/jobs";
import { getWalletFromRequest } from "@/lib/auth/wallet";

export async function POST(req: Request) {
  try {
    const walletAddress = getWalletFromRequest(req);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet required" }, { status: 401 });
    }

    const body = await req.json();
    const { applicationId, jobId } = body;

    if (!applicationId || !jobId) {
      return NextResponse.json({ error: "applicationId and jobId are required" }, { status: 400 });
    }

    const job = await getJob(jobId);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.clientAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return NextResponse.json({ error: "Only the job owner can reject applicants" }, { status: 403 });
    }

    const application = await getApplication(applicationId);
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (application.jobId !== jobId) {
      return NextResponse.json({ error: "Application does not belong to this job" }, { status: 400 });
    }

    await updateApplicationStatus(applicationId, "rejected");

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to reject application";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
