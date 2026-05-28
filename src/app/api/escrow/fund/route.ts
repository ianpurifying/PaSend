import { NextResponse } from "next/server";
import { createEscrow, getEscrowByJob, updateEscrowStatus } from "@/lib/firebase/escrow";
import { getJob, updateJob } from "@/lib/firebase/jobs";
import { getApplication, getApplicationsByJob, updateApplicationStatus } from "@/lib/firebase/applications";
import { getWalletFromRequest } from "@/lib/auth/wallet";
import { ethers } from "ethers";
import { PaSendEscrowAddress } from "@/contracts/PaSendEscrowConfig";

/**
 * POST /api/escrow/fund — Fund escrow for a job
 * Body: { jobId, milestones?: [{index, amount}] }
 */
export async function POST(req: Request) {
  try {
    const walletAddress = getWalletFromRequest(req);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet required" }, { status: 401 });
    }

    const body = await req.json();
    const { jobId, applicationId, txHash } = body;

    if (!jobId || !applicationId) {
      return NextResponse.json({ error: "jobId and applicationId are required" }, { status: 400 });
    }

    if (txHash) {
      // Verify transaction on-chain
      try {
        const provider = new ethers.JsonRpcProvider("https://rpc-hoodi.morph.network");
        const receipt = await provider.getTransactionReceipt(txHash);
        if (!receipt || receipt.status !== 1) {
          return NextResponse.json({ error: "Transaction verification failed or reverted" }, { status: 400 });
        }
        if (receipt.to?.toLowerCase() !== PaSendEscrowAddress.toLowerCase()) {
          return NextResponse.json({ error: "Transaction was not sent to Escrow Contract" }, { status: 400 });
        }
      } catch (err) {
        console.error("Tx Verification Error:", err);
        return NextResponse.json({ error: "Failed to verify transaction" }, { status: 500 });
      }
    }

    const job = await getJob(jobId);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.clientAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return NextResponse.json({ error: "Only the job owner can fund escrow" }, { status: 403 });
    }

    // Check if escrow already exists
    const existing = await getEscrowByJob(jobId);
    if (existing && existing.status !== "unfunded") {
      return NextResponse.json({ error: "Escrow already funded" }, { status: 400 });
    }

    // Build escrow milestones from job milestones
    const escrowMilestones = job.milestones.map((m, i) => ({
      index: i,
      amount: (m.percentage / 100) * job.budget,
      status: "locked" as const,
      releasedAt: null,
    }));

    const application = await getApplication(applicationId);
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }
    
    if (application.jobId !== jobId) {
      return NextResponse.json({ error: "Application does not belong to this job" }, { status: 400 });
    }

    const assignedFreelancer = application.freelancerAddress;

    // Update job to in_progress and assign freelancer
    await updateJob(jobId, {
      status: "in_progress",
      freelancerAddress: assignedFreelancer,
    });

    // Update applications
    const allApplications = await getApplicationsByJob(jobId);
    for (const app of allApplications) {
      if (app.id === applicationId) {
        await updateApplicationStatus(app.id!, "accepted");
      } else if (app.id && app.status === "pending") {
        await updateApplicationStatus(app.id, "rejected");
      }
    }

    if (existing?.id) {
      // Update existing unfunded escrow
      await updateEscrowStatus(existing.id, "funded");
      return NextResponse.json({ success: true, escrowId: existing.id });
    }

    // Create new escrow
    const autoReleaseHours = 72;
    const escrowId = await createEscrow({
      jobId,
      clientAddress: walletAddress,
      freelancerAddress: assignedFreelancer,
      totalAmount: job.budget,
      milestones: escrowMilestones,
      currentMilestoneIndex: 0,
      status: "funded",
      fundedAt: new Date(),
      autoReleaseDeadline: new Date(Date.now() + autoReleaseHours * 60 * 60 * 1000),
      autoReleaseHours,
    });

    return NextResponse.json({ success: true, escrowId }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fund escrow";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
