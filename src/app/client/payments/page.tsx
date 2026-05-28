"use client";

import { useState, useEffect } from "react";
import { useIdentity } from "@/contexts/IdentityContext";
import { useWalletBalance } from "@/hooks/useWalletBalance";
import { useEthPrice } from "@/hooks/useEthPrice";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import { CreditCard, Wallet, ExternalLink, ArrowUpRight } from "lucide-react";
import Button from "@/components/ui/Button";

interface PaymentRecord {
  id: string;
  jobId: string;
  escrowId: string;
  senderAddress: string;
  receiverAddress: string;
  amountUsd: number;
  amountEth: number;
  ethPriceAtTime: number;
  txHash: string;
  status: "pending" | "confirmed" | "failed";
  type: "escrow_fund" | "escrow_release" | "refund";
  createdAt: string;
}

const typeLabels: Record<PaymentRecord["type"], string> = {
  escrow_release: "Escrow Release",
  escrow_fund: "Escrow Fund",
  refund: "Refund",
};

const statusMap: Record<PaymentRecord["status"], "completed" | "pending" | "cancelled"> = {
  confirmed: "completed",
  pending: "pending",
  failed: "cancelled",
};

function truncateAddress(addr: string) {
  if (!addr) return "—";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export default function ClientPaymentsPage() {
  const { address, isConnected, connect } = useIdentity();
  const { balanceEth, balanceUsd, loading: balanceLoading } = useWalletBalance();
  const { usdToEth } = useEthPrice();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPayments() {
      if (!address) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/payments?role=client`, {
          headers: { "x-wallet-address": address },
        });
        const data = await res.json();
        setPayments(data.payments || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    setLoading(true);
    fetchPayments();
  }, [address]);

  // Compute totals from confirmed payments where this wallet is sender
  const confirmedSent = payments.filter(
    (p) =>
      p.status === "confirmed" &&
      p.senderAddress?.toLowerCase() === address?.toLowerCase()
  );
  const totalSpentUsd = confirmedSent.reduce((sum, p) => sum + p.amountUsd, 0);
  const totalSpentEth = confirmedSent.reduce((sum, p) => sum + p.amountEth, 0);

  /* ─── Connect gate ─── */
  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
          style={{ background: "var(--color-accent-muted)" }}
        >
          <Wallet size={28} style={{ color: "var(--color-accent)" }} />
        </div>
        <h2 className="text-lg font-semibold text-[--color-text-primary] mb-2">
          Connect to view payments
        </h2>
        <p className="text-sm text-[--color-text-muted] mb-6 max-w-sm">
          Connect your wallet to view your payment history, balances, and transaction records.
        </p>
        <Button variant="primary" onClick={connect}>
          Connect Wallet
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ─── Page Header ─── */}
      <div>
        <h1 className="text-title text-[--color-text-primary]">Payment History</h1>
        <p className="text-sm text-[--color-text-muted] mt-1">
          Track your balances, spending, and transaction records
        </p>
      </div>

      {/* ─── Balance Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Wallet Balance */}
        <Card variant="elevated">
          <CardContent className="py-5">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: "var(--color-accent-muted)" }}
                  >
                    <Wallet size={16} style={{ color: "var(--color-accent)" }} />
                  </div>
                  <span className="text-xs font-medium text-[--color-text-muted] uppercase tracking-wider">
                    Wallet Balance
                  </span>
                </div>
                {balanceLoading ? (
                  <div className="space-y-2">
                    <div className="skeleton h-8 w-32 rounded-lg" />
                    <div className="skeleton h-4 w-20 rounded-md" />
                  </div>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-[--color-text-primary] tracking-tight">
                      {balanceEth.toFixed(4)} <span className="text-sm font-medium text-[--color-text-muted]">ETH</span>
                    </p>
                    <p className="text-sm text-[--color-text-secondary] mt-0.5">
                      ${balanceUsd.toFixed(2)} USD
                    </p>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Spent */}
        <Card variant="elevated">
          <CardContent className="py-5">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: "var(--color-success-muted, rgba(16,185,129,0.15))" }}
                  >
                    <ArrowUpRight size={16} style={{ color: "var(--color-success)" }} />
                  </div>
                  <span className="text-xs font-medium text-[--color-text-muted] uppercase tracking-wider">
                    Total Spent
                  </span>
                </div>
                {loading ? (
                  <div className="space-y-2">
                    <div className="skeleton h-8 w-32 rounded-lg" />
                    <div className="skeleton h-4 w-20 rounded-md" />
                  </div>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-[--color-text-primary] tracking-tight">
                      ${totalSpentUsd.toFixed(2)} <span className="text-sm font-medium text-[--color-text-muted]">USD</span>
                    </p>
                    <p className="text-sm text-[--color-text-secondary] mt-0.5">
                      {totalSpentEth.toFixed(6)} ETH
                    </p>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ─── Transaction History ─── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard size={16} className="text-[--color-text-muted]" />
              <h2 className="text-base font-semibold text-[--color-text-primary]">
                Transactions
              </h2>
            </div>
            {!loading && payments.length > 0 && (
              <span className="text-xs text-[--color-text-muted]">
                {payments.length} record{payments.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            /* Skeleton rows */
            <div className="divide-y divide-[--color-border]">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="skeleton h-4 w-20 rounded-md" />
                  <div className="skeleton h-4 w-24 rounded-md" />
                  <div className="skeleton h-4 w-28 rounded-md flex-1" />
                  <div className="skeleton h-4 w-16 rounded-md" />
                  <div className="skeleton h-5 w-20 rounded-full" />
                </div>
              ))}
            </div>
          ) : payments.length === 0 ? (
            /* Empty state */
            <div className="text-center py-16">
              <div
                className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4"
                style={{ background: "var(--color-accent-muted)" }}
              >
                <CreditCard size={24} style={{ color: "var(--color-accent)" }} />
              </div>
              <p className="text-sm font-medium text-[--color-text-primary] mb-1">
                No payments yet
              </p>
              <p className="text-xs text-[--color-text-muted] max-w-xs mx-auto">
                Your payment history will appear here once you fund or release escrow contracts.
              </p>
            </div>
          ) : (
            /* Payment rows */
            <>
              {/* Table header (desktop) */}
              <div className="hidden md:flex items-center gap-4 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-[--color-text-muted] border-b border-[--color-border] bg-white/[0.02]">
                <span className="w-24">Date</span>
                <span className="w-28">Type</span>
                <span className="flex-1 min-w-0">To</span>
                <span className="w-24 text-right">Amount</span>
                <span className="w-24 text-right">ETH</span>
                <span className="w-24 text-center">Status</span>
                <span className="w-8" />
              </div>

              <div className="divide-y divide-[--color-border]">
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors"
                  >
                    {/* Date */}
                    <span className="text-xs text-[--color-text-muted] md:w-24 shrink-0">
                      {new Date(p.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>

                    {/* Type */}
                    <span className="text-sm font-medium text-[--color-text-primary] md:w-28 shrink-0">
                      {typeLabels[p.type] || p.type}
                    </span>

                    {/* To address */}
                    <span className="text-xs text-[--color-text-secondary] font-mono flex-1 min-w-0 truncate">
                      {truncateAddress(p.receiverAddress)}
                    </span>

                    {/* Amount USD */}
                    <span className="text-sm font-semibold text-[--color-text-primary] md:w-24 md:text-right shrink-0">
                      ${p.amountUsd.toFixed(2)}
                    </span>

                    {/* Amount ETH */}
                    <span className="text-xs text-[--color-text-muted] md:w-24 md:text-right shrink-0">
                      {p.amountEth.toFixed(6)}
                    </span>

                    {/* Status */}
                    <span className="md:w-24 md:flex md:justify-center shrink-0">
                      <StatusBadge status={statusMap[p.status]} />
                    </span>

                    {/* TX link */}
                    <span className="w-8 shrink-0 flex items-center justify-center">
                      {p.txHash && !p.txHash.startsWith("sim_") ? (
                        <a
                          href={`https://explorer-hoodi.morph.network/tx/${p.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[--color-accent] hover:text-[--color-accent-hover] transition-colors"
                          title="View on Explorer"
                        >
                          <ExternalLink size={14} />
                        </a>
                      ) : (
                        <span className="text-[--color-text-muted] opacity-20">
                          <ExternalLink size={14} />
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
