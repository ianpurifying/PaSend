import { NextResponse } from "next/server";
import { getDb } from "@/lib/firebase/admin";
import { releaseMilestone, updateEscrowStatus } from "@/lib/firebase/escrow";
import { updateJob } from "@/lib/firebase/jobs";

/**
 * POST /api/cron/auto-release
 * Endpoint intended to be called by a cron job (e.g. Vercel Cron or GitHub Actions)
 * It finds escrows in "proof_submitted" state past their autoReleaseDeadline and releases them.
 */
export async function POST(req: Request) {
  try {
    // Simple auth mechanism for cron — expect a specific header
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    const now = new Date();

    // Query for escrows that have proofs submitted and have passed their auto-release deadline
    const snapshot = await db
      .collection("escrows")
      .where("status", "==", "proof_submitted")
      .where("autoReleaseDeadline", "<=", now)
      .get();

    if (snapshot.empty) {
      return NextResponse.json({ success: true, releasedCount: 0, message: "No escrows to auto-release" });
    }

    let releasedCount = 0;

    for (const doc of snapshot.docs) {
      const escrow = doc.data();
      const escrowId = doc.id;
      
      // Safety check
      if (escrow.status !== "proof_submitted") continue;

      const currentMilestoneIndex = escrow.currentMilestoneIndex || 0;
      
      // Auto-approve the milestone
      await releaseMilestone(escrowId, currentMilestoneIndex);
      
      // Update job status to completed
      await updateJob(escrow.jobId, { status: "completed" });
      
      // Check if this was the last milestone
      const allCompleted = currentMilestoneIndex >= (escrow.milestones.length - 1);
      if (allCompleted) {
        await updateEscrowStatus(escrowId, "released");
      } else {
        // Move to next milestone (in a real system we'd set status back to in_progress or wait for next proof)
        await db.collection("escrows").doc(escrowId).update({
           currentMilestoneIndex: currentMilestoneIndex + 1,
           status: "in_progress"
        });
      }
      
      releasedCount++;
    }

    return NextResponse.json({ 
      success: true, 
      releasedCount, 
      message: `Successfully auto-released ${releasedCount} escrows.` 
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Cron failed";
    console.error("Auto-release cron error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
