"use client";

import { useState, useEffect } from "react";
import { useIdentity } from "@/contexts/IdentityContext";
import { useEscrow } from "@/contexts/EscrowContext";
import { useWalletBalance } from "@/hooks/useWalletBalance";
import { useEthPrice } from "@/hooks/useEthPrice";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import {
  Wallet,
  ArrowDownRight,
  ArrowUpRight,
  ExternalLink,
  Star,
} from "lucide-react";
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

function truncateAddress(addr: string): string {
  if (!addr || addr.length < 10) return addr || "—";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function mapStatus(
  status: PaymentRecord["status"]
): "completed" | "pending" | "cancelled" {
  switch (status) {
    case "confirmed":
      return "completed";
    case "pending":
      return "pending";
    case "failed":
      return "cancelled";
    default:
      return "pending";
  }
}

export default function FreelancerPayoutsPage() {
  const { isConnected, connect, address } = useIdentity();
  const { escrows } = useEscrow();
  const { balanceEth, balanceUsd, loading: balanceLoading } = useWalletBalance();
  const { usdToEth } = useEthPrice();

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch payments
  useEffect(() => {
    async function fetchPayments() {
      if (!address) {
        setPayments([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/payments?role=freelancer`, {
          headers: { "x-wallet-address": address },
        });
        if (res.ok) {
          const data = await res.json();
          setPayments(data.payments || []);
        }
      } catch (err) {
        console.error("Failed to fetch payments:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPayments();
  }, [address]);

  // Compute pending escrow (active, non-released, non-cancelled)
  const pendingEscrowUsd = escrows
    .filter(
      (e) =>
        !["released", "cancelled", "completed"].includes(
          e.status.toLowerCase()
        )
    )
    .reduce((sum, e) => sum + e.totalAmount, 0);
  const pendingEscrowEth = usdToEth(pendingEscrowUsd);

  // Compute total earned from confirmed payments where this wallet is receiver
  const confirmedPayments = payments.filter(
    (p) =>
      p.status === "confirmed" &&
      p.receiverAddress?.toLowerCase() === address?.toLowerCase()
  );
  const totalEarnedUsd = confirmedPayments.reduce(
    (sum, p) => sum + p.amountUsd,
    0
  );
  const totalEarnedEth = confirmedPayments.reduce(
    (sum, p) => sum + p.amountEth,
    0
  );

  // --- Not connected gate ---
  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-[--color-elevated] flex items-center justify-center mb-5">
          <Wallet size={28} className="text-[--color-text-muted] opacity-40" />
        </div>
        <h2 className="text-lg font-semibold text-[--color-text-primary] mb-2">
          Connect to view payouts
        </h2>
        <p className="text-sm text-[--color-text-muted] mb-6 max-w-sm">
          Connect your wallet to track earnings, view payout history, and manage
          your freelancer balance.
        </p>
        <Button variant="primary" onClick={connect}>
          Connect Wallet
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Page Header ── */}
      <div>
        <h1 className="text-title text-[--color-text-primary]">
          Payouts &amp; Earnings
        </h1>
        <p className="text-sm text-[--color-text-muted] mt-1">
          Track your income, pending escrows, and payout history
        </p>
      </div>

      {/* ── Balance Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Available Balance */}
        <Card>
          <CardContent className="py-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[--color-text-muted] font-medium uppercase tracking-wide">
                Available Balance
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                <ArrowDownRight size={16} className="text-[--color-success]" />
              </div>
            </div>
            {balanceLoading ? (
              <div className="space-y-2">
                <div className="skeleton h-7 w-32 rounded-lg" />
                <div className="skeleton h-4 w-20 rounded-lg" />
              </div>
            ) : (
              <>
                <p className="text-2xl font-bold text-[--color-text-primary] tracking-tight">
                  {balanceEth.toFixed(4)}{" "}
                  <span className="text-sm font-medium text-[--color-text-muted]">
                    ETH
                  </span>
                </p>
                <p className="text-sm text-[--color-text-secondary] mt-0.5">
                  ≈ ${balanceUsd.toFixed(2)}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Pending in Escrow */}
        <Card>
          <CardContent className="py-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[--color-text-muted] font-medium uppercase tracking-wide">
                Pending in Escrow
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center">
                <ArrowUpRight size={16} className="text-[--color-accent]" />
              </div>
            </div>
            <p className="text-2xl font-bold text-[--color-text-primary] tracking-tight">
              {pendingEscrowEth.toFixed(4)}{" "}
              <span className="text-sm font-medium text-[--color-text-muted]">
                ETH
              </span>
            </p>
            <p className="text-sm text-[--color-text-secondary] mt-0.5">
              ≈ ${pendingEscrowUsd.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        {/* Total Earned */}
        <Card>
          <CardContent className="py-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[--color-text-muted] font-medium uppercase tracking-wide">
                Total Earned
              </span>
              <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center">
                <Star size={16} className="text-purple-400" />
              </div>
            </div>
            {loading ? (
              <div className="space-y-2">
                <div className="skeleton h-7 w-28 rounded-lg" />
                <div className="skeleton h-4 w-20 rounded-lg" />
              </div>
            ) : (
              <>
                <p className="text-2xl font-bold text-[--color-text-primary] tracking-tight">
                  {totalEarnedEth.toFixed(4)}{" "}
                  <span className="text-sm font-medium text-[--color-text-muted]">
                    ETH
                  </span>
                </p>
                <p className="text-sm text-[--color-text-secondary] mt-0.5">
                  ≈ ${totalEarnedUsd.toFixed(2)}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Payout History ── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[--color-text-primary]">
              Payout History
            </h2>
            {payments.length > 0 && (
              <span className="text-xs text-[--color-text-muted]">
                {payments.length} transaction{payments.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            /* Skeleton loader — 3 rows */
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-xl bg-[--color-elevated]"
                >
                  <div className="skeleton w-10 h-10 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-32 rounded-lg" />
                    <div className="skeleton h-3 w-24 rounded-lg" />
                  </div>
                  <div className="space-y-2 text-right">
                    <div className="skeleton h-4 w-16 rounded-lg ml-auto" />
                    <div className="skeleton h-3 w-20 rounded-lg ml-auto" />
                  </div>
                </div>
              ))}
            </div>
          ) : payments.length === 0 ? (
            /* Empty state */
            <div className="text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-[--color-elevated] flex items-center justify-center mx-auto mb-4">
                <Wallet
                  size={24}
                  className="text-[--color-text-muted] opacity-40"
                />
              </div>
              <p className="text-sm font-medium text-[--color-text-secondary] mb-1">
                No payouts yet
              </p>
              <p className="text-xs text-[--color-text-muted]">
                Complete jobs to earn — payments will appear here
              </p>
            </div>
          ) : (
            /* Payment rows */
            <div className="space-y-2">
              {payments.map((payment) => {
                const hasTxLink =
                  payment.txHash && !payment.txHash.startsWith("sim_");

                return (
                  <div
                    key={payment.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-[--color-elevated] hover:bg-[--color-border]/30 transition-colors"
                  >
                    {/* Date column */}
                    <div className="hidden sm:flex w-10 h-10 rounded-xl bg-[--color-surface] items-center justify-center flex-shrink-0">
                      <ArrowDownRight
                        size={18}
                        className="text-[--color-success]"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-medium text-[--color-text-primary]">
                          {formatDate(payment.createdAt)}
                        </p>
                        <StatusBadge status={mapStatus(payment.status)} />
                      </div>
                      <p className="text-xs text-[--color-text-muted] truncate">
                        From{" "}
                        <span className="font-mono">
                          {truncateAddress(payment.senderAddress)}
                        </span>
                      </p>
                    </div>

                    {/* Amounts */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-semibold text-[--color-success]">
                        +${payment.amountUsd.toFixed(2)}
                      </p>
                      <p className="text-xs text-[--color-text-muted] font-mono">
                        {payment.amountEth.toFixed(6)} ETH
                      </p>
                    </div>

                    {/* TX link */}
                    <div className="flex-shrink-0 w-8 flex items-center justify-center">
                      {hasTxLink ? (
                        <a
                          href={`https://explorer-hoodi.morph.network/tx/${payment.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-8 h-8 rounded-lg hover:bg-[--color-surface] flex items-center justify-center transition-colors"
                          title="View on Explorer"
                        >
                          <ExternalLink
                            size={14}
                            className="text-[--color-text-muted] hover:text-[--color-accent]"
                          />
                        </a>
                      ) : (
                        <span className="w-8" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
