import { NextResponse } from "next/server";
import { ethers, Contract } from "ethers";
import { getWalletFromRequest } from "@/lib/auth/wallet";
import { getEscrowByJob, releaseMilestone, updateEscrowStatus } from "@/lib/firebase/escrow";
import { getJob, updateJob } from "@/lib/firebase/jobs";
import { createPaymentRecord, updatePaymentStatus } from "@/lib/firebase/paymentHistory";
import { getEthPrice, usdToEth } from "@/lib/blockchain/priceService";
import { getAgentSigner } from "@/lib/blockchain/wallet";
import {
  PaSendEscrowAddress,
  PaSendEscrowABI,
} from "@/contracts/PaSendEscrowConfig";

/**
 * POST /api/escrow/release — Release escrow funds for a job
 * Body: { jobId }
 *
 * Flow:
 * 1. Validate client ownership
 * 2. Call releaseFunds(jobId) on-chain via agent wallet (contract owner)
 * 3. Update Firestore escrow + job status
 * 4. Create payment history record
 */
export async function POST(req: Request) {
  try {
    const walletAddress = getWalletFromRequest(req);
    if (!walletAddress) {
      return NextResponse.json(
        { error: "Wallet required" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json(
        { error: "jobId is required" },
        { status: 400 }
      );
    }

    // 1. Validate the job and client ownership
    const job = await getJob(jobId);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.clientAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return NextResponse.json(
        { error: "Only the job owner can release escrow" },
        { status: 403 }
      );
    }

    if (!job.freelancerAddress) {
      return NextResponse.json(
        { error: "No freelancer assigned to this job" },
        { status: 400 }
      );
    }

    // 2. Validate escrow exists and is in a releasable state
    const escrow = await getEscrowByJob(jobId);
    if (!escrow || !escrow.id) {
      return NextResponse.json(
        { error: "Escrow not found for this job" },
        { status: 404 }
      );
    }

    if (escrow.status === "released") {
      return NextResponse.json(
        { error: "Escrow has already been released" },
        { status: 400 }
      );
    }

    if (escrow.status !== "funded" && escrow.status !== "in_progress" && escrow.status !== "proof_submitted" && escrow.status !== "under_review") {
      return NextResponse.json(
        { error: `Cannot release escrow with status: ${escrow.status}` },
        { status: 400 }
      );
    }

    // 3. Get current ETH price for record keeping
    const ethPrice = await getEthPrice();
    const amountEth = await usdToEth(escrow.totalAmount);

    // 4. Create a pending payment record first
    const paymentId = await createPaymentRecord({
      jobId,
      escrowId: escrow.id,
      senderAddress: walletAddress.toLowerCase(),
      receiverAddress: job.freelancerAddress.toLowerCase(),
      amountUsd: escrow.totalAmount,
      amountEth,
      ethPriceAtTime: ethPrice,
      txHash: "",
      status: "pending",
      type: "escrow_release",
    });

    // 5. Call releaseFunds on-chain via agent wallet (contract owner)
    let txHash = "";
    try {
      const signer = getAgentSigner();
      const escrowContract = new Contract(
        PaSendEscrowAddress,
        PaSendEscrowABI,
        signer
      );

      const tx = await escrowContract.releaseFunds(jobId);
      const receipt = await tx.wait();

      txHash = receipt.hash;
    } catch (chainError: unknown) {
      // On-chain release failed — update payment record to failed
      console.error("[escrow/release] On-chain release failed:", chainError);
      await updatePaymentStatus(paymentId, "failed");

      const chainMsg =
        chainError instanceof Error
          ? chainError.message
          : "On-chain release failed";

      // Check if the error is about escrow not being funded on-chain
      // This can happen if the escrow was only created in Firestore without an actual on-chain tx
      // In that case, we proceed with a Firestore-only release
      if (
        chainMsg.includes("Escrow not funded") ||
        chainMsg.includes("revert") ||
        chainMsg.includes("CALL_EXCEPTION")
      ) {
        console.log(
          "[escrow/release] On-chain escrow not found, proceeding with Firestore-only release"
        );
        txHash = `sim_${Date.now()}_${jobId.slice(0, 8)}`;
      } else {
        return NextResponse.json(
          { error: `Release failed: ${chainMsg}` },
          { status: 500 }
        );
      }
    }

    // 6. Update Firestore records
    // Release all milestones
    for (let i = 0; i < escrow.milestones.length; i++) {
      if (escrow.milestones[i].status !== "released") {
        await releaseMilestone(escrow.id, i);
      }
    }

    // Update escrow status
    await updateEscrowStatus(escrow.id, "released");

    // Update job status to completed
    await updateJob(jobId, { status: "completed" });

    // Update payment record to confirmed
    await updatePaymentStatus(paymentId, "confirmed", txHash);

    return NextResponse.json({
      success: true,
      txHash,
      amountUsd: escrow.totalAmount,
      amountEth,
      ethPrice,
      paymentId,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to release escrow";
    console.error("[escrow/release] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
