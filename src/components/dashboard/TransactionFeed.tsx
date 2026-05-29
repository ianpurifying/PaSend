"use client";

import { useEffect, useState } from "react";
import Card from "../ui/Card";
import Icon, { IconName } from "../ui/Icon";
import { motion, AnimatePresence } from "framer-motion";

interface Transaction {
  id: string;
  service: string;
  amount: string;
  txHash: string;
  timestamp: string;
  status: string;
  explorerUrl: string;
}

const SERVICE_ICONS: Record<string, IconName> = {
  grammar_check: "document",
  seo_analysis: "chart",
  stock_image: "image",
};

const SERVICE_NAMES: Record<string, string> = {
  grammar_check: "Grammar Check",
  seo_analysis: "SEO Analysis",
  stock_image: "Stock Image",
};

const formatTimeAgo = (timestamp: string) => {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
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



  return (
    <Card variant="default" className="flex flex-col h-full max-h-[400px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Icon name="scroll" className="text-[--color-text-primary]" size={20} />
          <h2 className="text-lg font-semibold tracking-tight text-[--color-text-primary]">
            Transaction Feed
          </h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 -mr-2">
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-[60px] rounded-xl bg-[--color-elevated] animate-pulse" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-[--color-text-muted]">
            <Icon name="scroll" size={40} className="mb-4 text-[--color-text-secondary]" />
            <p className="text-[15px]">No transactions yet. Run a task!</p>
          </div>
        ) : (
          <div className="space-y-1">
            <AnimatePresence initial={false}>
              {transactions.map((tx, i) => (
                <motion.div
                  key={tx.id || i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-[--color-border-hover] transition-colors group"
                >
                  <div className="h-10 w-10 rounded-full bg-[--color-elevated] flex items-center justify-center shrink-0 border border-[--color-border]">
                    <Icon name={SERVICE_ICONS[tx.service] || "creditCard"} size={18} className="text-[--color-text-primary]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-medium text-[--color-text-primary]">
                      {SERVICE_NAMES[tx.service] || tx.service}
                    </div>
                    <div className="flex items-center gap-1.5 text-[12px] text-[--color-text-muted]">
                      <span>{formatTimeAgo(tx.timestamp)}</span>
                      {tx.status === "confirmed" && (
                        <>
                          <span>·</span>
                          <span className="text-[--color-success] flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-[--color-success]" />
                            Confirmed
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[14px] font-medium text-[--color-text-primary]">
                      ${tx.amount}
                    </div>
                    <a
                      href={tx.explorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-[--color-text-muted] hover:text-[--color-accent] transition-colors flex items-center gap-1 justify-end mt-0.5"
                    >
                      {tx.txHash?.slice(0, 6)}...
                      <Icon name="externalLink" size={10} />
                    </a>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </Card>
  );
}
