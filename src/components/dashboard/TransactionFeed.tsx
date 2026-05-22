"use client";

import { useEffect, useState } from "react";

interface Transaction {
  id: string;
  service: string;
  amount: string;
  txHash: string;
  timestamp: string;
  status: string;
  explorerUrl: string;
}

const SERVICE_ICONS: Record<string, string> = {
  grammar_check: "📝",
  seo_analysis: "📊",
  stock_image: "🖼️",
};

const SERVICE_NAMES: Record<string, string> = {
  grammar_check: "Grammar Check",
  seo_analysis: "SEO Analysis",
  stock_image: "Stock Image",
};

export default function TransactionFeed({
  refreshKey,
}: {
  refreshKey: number;
}) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTransactions() {
      try {
        const res = await fetch("/api/transactions?limit=15");
        if (res.ok) {
          const data = await res.json();
          setTransactions(data.transactions);
        }
      } catch {
        // Silent fail
      } finally {
        setLoading(false);
      }
    }
    fetchTransactions();
  }, [refreshKey]);

  const formatTimeAgo = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="glass-card p-6">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-xl">📜</span>
        Transaction Feed
        <span className="ml-auto text-xs text-slate-500 font-normal">
          Morph Hoodi Testnet
        </span>
      </h2>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 rounded-lg shimmer" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-slate-500">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-sm">No transactions yet. Run a task!</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {transactions.map((tx, i) => (
            <div
              key={tx.id || i}
              className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-all fade-in-up group"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              {/* Status icon */}
              <div className="relative">
                <span className="text-lg">
                  {SERVICE_ICONS[tx.service] || "💰"}
                </span>
                {tx.status === "confirmed" && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border border-slate-800" />
                )}
              </div>

              {/* Service info */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white">
                  {SERVICE_NAMES[tx.service] || tx.service}
                </div>
                <div className="text-xs text-slate-500">
                  {formatTimeAgo(tx.timestamp)}
                </div>
              </div>

              {/* Amount */}
              <div className="text-right shrink-0">
                <div className="text-sm font-semibold text-emerald-400">
                  -${tx.amount}
                </div>
                <a
                  href={tx.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-slate-600 hover:text-indigo-400 font-mono transition-colors"
                >
                  {tx.txHash?.slice(0, 6)}...{tx.txHash?.slice(-4)}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
