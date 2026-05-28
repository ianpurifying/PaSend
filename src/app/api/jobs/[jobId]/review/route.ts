import { NextResponse } from "next/server";
import { getJob, updateJob } from "@/lib/firebase/jobs";
import { getEscrowByJob, updateEscrowStatus, releaseMilestone } from "@/lib/firebase/escrow";
import { createDispute } from "@/lib/firebase/disputes";
import { getWalletFromRequest } from "@/lib/auth/wallet";
import { ethers } from "ethers";
import { PaSendEscrowAddress } from "@/contracts/PaSendEscrowConfig";

/**
 * POST /api/jobs/[jobId]/review — Client review action
 * Body: { action: "approve" | "revision" | "dispute", reason?: string, milestoneIndex?: number }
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

    if (job.clientAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return NextResponse.json({ error: "Only the client can review" }, { status: 403 });
    }

    const body = await req.json();
    const { action, reason, milestoneIndex = 0, txHash } = body;

    if (!["approve", "revision", "dispute"].includes(action)) {
      return NextResponse.json(
        { error: "Action must be: approve, revision, or dispute" },
        { status: 400 }
      );
    }

    const escrow = await getEscrowByJob(jobId);

    switch (action) {
      case "approve": {
        if (txHash) {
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
        await updateJob(jobId, { status: "completed" });
        if (escrow?.id) {
          await releaseMilestone(escrow.id, milestoneIndex);
          const allCompleted = milestoneIndex >= (escrow.milestones.length - 1);
          if (allCompleted) {
            await updateEscrowStatus(escrow.id, "released");
          }
        }
        return NextResponse.json({ success: true, action: "approved" });
      }

      case "revision": {
        await updateJob(jobId, { status: "in_progress" });
        if (escrow?.id) {
          await updateEscrowStatus(escrow.id, "in_progress");
        }
        return NextResponse.json({ success: true, action: "revision_requested" });
      }

      case "dispute": {
        await updateJob(jobId, { status: "disputed" });
        if (escrow?.id) {
          await updateEscrowStatus(escrow.id, "disputed");
        }

        const disputeId = await createDispute({
          jobId,
          escrowId: escrow?.id || "",
          initiatedBy: walletAddress,
          reason: reason || "Client disputed the submitted work",
          level: 1,
          evidence: [],
          status: "open",
        });

        return NextResponse.json({ success: true, action: "disputed", disputeId });
      }
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to process review";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
