import { NextResponse } from "next/server";
import { getTransactions, getGlobalStats } from "@/lib/firebase/collections";

/**
 * GET /api/transactions?limit=20
 *
 * Returns transaction history and aggregated stats for the dashboard.
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const limit = parseInt(url.searchParams.get("limit") || "20", 10);

    const [transactions, stats] = await Promise.all([
      getTransactions(limit),
      getGlobalStats(),
    ]);

    // Calculate savings vs traditional tools
    // Traditional: ~$37/month for Grammarly ($12) + Canva ($12.99) + SEO tool ($12)
    const traditionalMonthlyCost = 37;
    const savings =
      stats.totalTasks > 0
        ? Math.round(
            (1 - stats.totalSpent / (stats.totalTasks * traditionalMonthlyCost)) *
              100
          )
        : 93; // Default to 93% for first load

    return NextResponse.json({
      transactions: transactions.map((tx) => ({
        ...tx,
        explorerUrl: `${process.env.NEXT_PUBLIC_MORPH_EXPLORER}/tx/${tx.txHash}`,
      })),
      stats: {
        totalSpent: stats.totalSpent.toFixed(2),
        totalTasks: stats.totalTasks,
        totalTransactions: stats.totalTransactions,
        savings: Math.min(savings, 99), // Cap at 99%
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch transactions";
    console.error("[transactions] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
