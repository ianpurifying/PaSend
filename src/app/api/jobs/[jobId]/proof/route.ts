import { NextResponse } from "next/server";
import { getJob, updateJob } from "@/lib/firebase/jobs";
import { getEscrowByJob, updateEscrowStatus } from "@/lib/firebase/escrow";
import { getWalletFromRequest } from "@/lib/auth/wallet";
import { submitProof, getProofsByJob } from "@/lib/firebase/proofs";

/**
 * POST /api/jobs/[jobId]/proof — Submit proof of completion
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const walletAddress = getWalletFromRequest(req);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet required" }, { status: 401 });
    }

    const { jobId } = await params;
    const job = await getJob(jobId);

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (!job.freelancerAddress || job.freelancerAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return NextResponse.json({ error: "Only assigned freelancer can submit proof" }, { status: 403 });
    }

    const body = await req.json();
    const { milestoneIndex, evidenceType, evidenceData, description } = body;

    const proofId = await submitProof({
      jobId,
      milestoneIndex: milestoneIndex ?? 0,
      submittedBy: walletAddress,
      evidenceType: evidenceType || "text",
      evidenceData: evidenceData || "",
      description: description || "",
    });

    // Update job and escrow status
    await updateJob(jobId, { status: "proof_submitted" });
    const escrow = await getEscrowByJob(jobId);
    if (escrow?.id) {
      await updateEscrowStatus(escrow.id, "proof_submitted");
    }

    return NextResponse.json({ success: true, proofId }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to submit proof";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * GET /api/jobs/[jobId]/proof — Get proofs for a job
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;
    const proofs = await getProofsByJob(jobId);
    return NextResponse.json({ proofs });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch proofs";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
