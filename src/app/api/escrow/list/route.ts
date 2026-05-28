import { NextResponse } from "next/server";
import { listEscrowsByClient, listEscrowsByFreelancer } from "@/lib/firebase/escrow";
import { getWalletFromRequest } from "@/lib/auth/wallet";

export async function GET(req: Request) {
  try {
    const walletAddress = getWalletFromRequest(req);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet required" }, { status: 401 });
    }

    const url = new URL(req.url);
    const role = url.searchParams.get("role") || "client";

    let escrows = [];
    if (role === "freelancer") {
      escrows = await listEscrowsByFreelancer(walletAddress);
    } else {
      escrows = await listEscrowsByClient(walletAddress);
    }

    return NextResponse.json({ escrows });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch escrows";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
