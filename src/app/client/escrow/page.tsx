"use client";

import { useState } from "react";
import Link from "next/link";
import { useIdentity } from "@/contexts/IdentityContext";
import { useEscrow } from "@/contexts/EscrowContext";
import { useWalletBalance } from "@/hooks/useWalletBalance";
import { useEthPrice } from "@/hooks/useEthPrice";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import { Shield, DollarSign, Clock, Loader2, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import Button from "@/components/ui/Button";

const RELEASABLE_STATUSES = ["funded", "in_progress", "proof_submitted", "under_review"];
const EXPLORER_BASE = "https://explorer-hoodi.morph.network";

type ReleaseStatus = "idle" | "confirming" | "processing" | "success" | "error";

interface ReleaseResult {
  txHash?: string;
  amountUsd?: number;
  amountEth?: number;
  error?: string;
}

export default function ClientEscrowPage() {
  const { isConnected, connect, address } = useIdentity();
  const { escrows, loading, refreshEscrows } = useEscrow();
  const { usdToEth, loading: priceLoading } = useEthPrice();
  const { fetchBalance } = useWalletBalance();

  const [releasingEscrowId, setReleasingEscrowId] = useState<string | null>(null);
  const [releaseStatus, setReleaseStatus] = useState<ReleaseStatus>("idle");
  const [releaseResult, setReleaseResult] = useState<ReleaseResult>({});

  /* ── Connect Wallet Gate ── */
  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in">
        <div className="p-5 rounded-full bg-[--color-elevated] mb-5">
          <Shield size={40} className="text-[--color-text-muted] opacity-40" />
        </div>
        <h2 className="text-xl font-semibold text-[--color-text-primary] mb-2">
          Connect Your Wallet
        </h2>
        <p className="text-sm text-[--color-text-muted] mb-6 max-w-xs">
          Connect your wallet to view and manage your escrow accounts.
        </p>
        <Button variant="primary" onClick={connect}>
          Connect Wallet
        </Button>
      </div>
    );
  }

  /* ── Derived Data ── */
  const activeEscrows = escrows.filter(
    (e) => e.status !== "released" && e.status !== "cancelled"
  );
  const totalLocked = activeEscrows.reduce((sum, e) => sum + e.totalAmount, 0);
  const totalLockedEth = usdToEth(totalLocked);

  /* ── Release Flow Handlers ── */
  const handleReleaseClick = (escrowId: string) => {
    setReleasingEscrowId(escrowId);
    setReleaseStatus("confirming");
    setReleaseResult({});
  };

  const handleCancelRelease = () => {
    setReleasingEscrowId(null);
    setReleaseStatus("idle");
    setReleaseResult({});
  };

  const handleConfirmRelease = async () => {
    if (!releasingEscrowId || !address || releaseStatus === "processing") return;

    setReleaseStatus("processing");
    const releasingEscrow = escrows.find((e) => e.id === releasingEscrowId);
    if (!releasingEscrow) return;

    try {
      const res = await fetch("/api/escrow/release", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-wallet-address": address,
        },
        body: JSON.stringify({ jobId: releasingEscrow.jobId }),
      });

      const data = await res.json();

      if (!res.ok) {
        setReleaseStatus("error");
        setReleaseResult({ error: data.error || "Release failed" });
        return;
      }

      setReleaseStatus("success");
      setReleaseResult({
        txHash: data.txHash,
        amountUsd: data.amountUsd,
        amountEth: data.amountEth,
      });
      await refreshEscrows();
      await fetchBalance();
    } catch (err) {
      setReleaseStatus("error");
      setReleaseResult({
        error: err instanceof Error ? err.message : "Network error. Please try again.",
      });
    }
  };

  const handleDismissResult = () => {
    setReleasingEscrowId(null);
    setReleaseStatus("idle");
    setReleaseResult({});
  };

  /* ── Get escrow for the currently-releasing job ── */
  const releasingEscrow = escrows.find((e) => e.id === releasingEscrowId);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Success Banner ── */}
      {releaseStatus === "success" && releaseResult.txHash && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.25)]">
          <CheckCircle size={20} className="text-[--color-success] flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[--color-success]">
              Payment released successfully!
            </p>
            <p className="text-xs text-[--color-text-muted] mt-0.5">
              ${releaseResult.amountUsd?.toLocaleString()} ({releaseResult.amountEth?.toFixed(6)} ETH) sent to freelancer
            </p>
          </div>
          <a
            href={`${EXPLORER_BASE}/tx/${releaseResult.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-[--color-accent] hover:text-[--color-accent-hover] transition-colors flex-shrink-0"
          >
            View Tx <ExternalLink size={12} />
          </a>
          <button
            onClick={handleDismissResult}
            className="text-[--color-text-muted] hover:text-[--color-text-secondary] transition-colors text-lg leading-none px-1"
          >
            ×
          </button>
        </div>
      )}

      {/* ── Page Header ── */}
      <div>
        <h1 className="text-title text-[--color-text-primary]">Escrow Tracking</h1>
        <p className="text-sm text-[--color-text-muted] mt-1">
          Monitor your locked funds, track escrow statuses, and release payments to freelancers.
        </p>
      </div>

      {/* ── Summary Stats Row ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Locked in Escrow */}
        <Card>
          <CardContent className="py-5 text-center">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[rgba(16,185,129,0.12)] mb-3">
              <DollarSign size={18} className="text-[--color-success]" />
            </div>
            {loading || priceLoading ? (
              <div className="space-y-2">
                <div className="skeleton h-7 w-24 mx-auto rounded-lg" />
                <div className="skeleton h-4 w-20 mx-auto rounded-lg" />
              </div>
            ) : (
              <>
                <p className="text-2xl font-bold text-[--color-text-primary]">
                  ${totalLocked.toLocaleString()}
                </p>
                <p className="text-xs text-[--color-text-muted] mt-1">
                  ≈ {totalLockedEth.toFixed(6)} ETH
                </p>
              </>
            )}
            <p className="text-xs text-[--color-text-muted] mt-2 font-medium uppercase tracking-wide">
              Locked in Escrow
            </p>
          </CardContent>
        </Card>

        {/* Active Escrows */}
        <Card>
          <CardContent className="py-5 text-center">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[rgba(59,130,246,0.12)] mb-3">
              <Shield size={18} className="text-[--color-accent]" />
            </div>
            {loading ? (
              <div className="space-y-2">
                <div className="skeleton h-7 w-10 mx-auto rounded-lg" />
                <div className="skeleton h-4 w-16 mx-auto rounded-lg" />
              </div>
            ) : (
              <p className="text-2xl font-bold text-[--color-text-primary]">
                {activeEscrows.length}
              </p>
            )}
            <p className="text-xs text-[--color-text-muted] mt-2 font-medium uppercase tracking-wide">
              Active Escrows
            </p>
          </CardContent>
        </Card>

        {/* Auto-Release Window */}
        <Card>
          <CardContent className="py-5 text-center">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[rgba(245,158,11,0.12)] mb-3">
              <Clock size={18} className="text-[--color-warning]" />
            </div>
            <p className="text-2xl font-bold text-[--color-text-primary]">72h</p>
            <p className="text-xs text-[--color-text-muted] mt-2 font-medium uppercase tracking-wide">
              Auto-Release Window
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Escrow List ── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[--color-text-primary]">
              Escrow History
            </h2>
            {!loading && escrows.length > 0 && (
              <span className="text-xs text-[--color-text-muted]">
                {escrows.length} total · {activeEscrows.length} active
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            /* ── Skeleton Loaders ── */
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-[--color-surface] border border-[--color-border]"
                >
                  <div className="flex items-center justify-between">
                    <div className="space-y-2.5">
                      <div className="skeleton h-4 w-40 rounded-lg" />
                      <div className="skeleton h-3 w-28 rounded-lg" />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="skeleton h-4 w-20 rounded-lg" />
                      <div className="skeleton h-5 w-16 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : escrows.length === 0 ? (
            /* ── Empty State ── */
            <div className="text-center py-14">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[--color-elevated] mb-4">
                <Shield size={28} className="text-[--color-text-muted] opacity-40" />
              </div>
              <p className="text-sm text-[--color-text-secondary] mb-1 font-medium">
                No escrow accounts yet
              </p>
              <p className="text-xs text-[--color-text-muted] mb-5 max-w-xs mx-auto">
                Escrow accounts are created automatically when you post a job and fund it.
              </p>
              <Link href="/jobs/create">
                <Button variant="primary" size="sm">
                  Post a Job
                </Button>
              </Link>
            </div>
          ) : (
            /* ── Escrow Items ── */
            <div className="space-y-3">
              {escrows.map((escrow) => {
                const isReleasable = RELEASABLE_STATUSES.includes(escrow.status);
                const isThisReleasing = releasingEscrowId === escrow.id;
                const escrowEth = usdToEth(escrow.totalAmount);

                return (
                  <div
                    key={escrow.id}
                    className="relative p-4 rounded-xl bg-[--color-surface] border border-[--color-border] transition-colors hover:border-[--color-border-hover]"
                  >
                    {/* ── Main Row ── */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[--color-text-primary] mb-1">
                          Escrow #{escrow.id?.slice(0, 8)}…
                        </p>
                        <p className="text-xs text-[--color-text-muted]">
                          Job:{" "}
                          <Link
                            href={`/explore/${escrow.jobId}`}
                            className="text-[--color-accent] hover:text-[--color-accent-hover] hover:underline transition-colors"
                          >
                            {escrow.jobId}
                          </Link>
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-sm font-bold text-[--color-text-primary]">
                            ${escrow.totalAmount.toLocaleString()}
                          </p>
                          <p className="text-[11px] text-[--color-text-muted]">
                            ≈ {escrowEth.toFixed(6)} ETH
                          </p>
                        </div>
                        <StatusBadge status={escrow.status as any} />
                      </div>
                    </div>

                    {/* ── Release Button ── */}
                    {isReleasable && !isThisReleasing && releaseStatus !== "success" && (
                      <div className="mt-3 pt-3 border-t border-[--color-border]">
                        <Button
                          variant="success"
                          size="sm"
                          fullWidth
                          onClick={() => handleReleaseClick(escrow.id!)}
                        >
                          Release Payment
                        </Button>
                      </div>
                    )}

                    {/* ── Confirmation Overlay ── */}
                    {isThisReleasing && releaseStatus === "confirming" && releasingEscrow && (
                      <div className="absolute inset-0 rounded-xl bg-[--color-elevated] bg-opacity-95 backdrop-blur-md flex flex-col items-center justify-center p-5 z-20 animate-fade-in">
                        <div className="text-center max-w-sm">
                          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(245,158,11,0.15)] mb-3">
                            <AlertCircle size={20} className="text-[--color-warning]" />
                          </div>
                          <h3 className="text-sm font-semibold text-[--color-text-primary] mb-1">
                            Confirm Payment Release
                          </h3>
                          <p className="text-xs text-[--color-text-muted] mb-4">
                            You are about to release{" "}
                            <span className="text-[--color-text-primary] font-semibold">
                              ${releasingEscrow.totalAmount.toLocaleString()}
                            </span>{" "}
                            <span className="text-[--color-text-secondary]">
                              ({usdToEth(releasingEscrow.totalAmount).toFixed(6)} ETH)
                            </span>{" "}
                            to the freelancer. This action cannot be undone.
                          </p>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="flex-1"
                              onClick={handleCancelRelease}
                            >
                              Cancel
                            </Button>
                            <Button
                              variant="success"
                              size="sm"
                              className="flex-1"
                              onClick={handleConfirmRelease}
                              disabled={releaseStatus === "processing"}
                            >
                              Confirm Release
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ── Processing Overlay ── */}
                    {isThisReleasing && releaseStatus === "processing" && (
                      <div className="absolute inset-0 rounded-xl bg-[--color-elevated] bg-opacity-95 backdrop-blur-md flex flex-col items-center justify-center p-5 z-20">
                        <Loader2 size={28} className="text-[--color-accent] animate-spin mb-3" />
                        <p className="text-sm font-medium text-[--color-text-primary]">
                          Processing Release…
                        </p>
                        <p className="text-xs text-[--color-text-muted] mt-1">
                          Sending transaction on-chain
                        </p>
                      </div>
                    )}

                    {/* ── Error Overlay ── */}
                    {isThisReleasing && releaseStatus === "error" && (
                      <div className="absolute inset-0 rounded-xl bg-[--color-elevated] bg-opacity-95 backdrop-blur-md flex flex-col items-center justify-center p-5 z-20 animate-fade-in">
                        <div className="text-center max-w-sm">
                          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(239,68,68,0.15)] mb-3">
                            <AlertCircle size={20} className="text-[--color-error]" />
                          </div>
                          <h3 className="text-sm font-semibold text-[--color-error] mb-1">
                            Release Failed
                          </h3>
                          <p className="text-xs text-[--color-text-muted] mb-4">
                            {releaseResult.error || "An unexpected error occurred."}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="flex-1"
                              onClick={handleCancelRelease}
                            >
                              Dismiss
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              className="flex-1"
                              onClick={handleConfirmRelease}
                            >
                              Retry
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ── Per-Card Success Overlay ── */}
                    {isThisReleasing && releaseStatus === "success" && (
                      <div className="absolute inset-0 rounded-xl bg-[--color-elevated] bg-opacity-95 backdrop-blur-md flex flex-col items-center justify-center p-5 z-20 animate-fade-in">
                        <div className="text-center">
                          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(16,185,129,0.15)] mb-3">
                            <CheckCircle size={20} className="text-[--color-success]" />
                          </div>
                          <h3 className="text-sm font-semibold text-[--color-success] mb-1">
                            Payment Released
                          </h3>
                          {releaseResult.txHash && (
                            <a
                              href={`${EXPLORER_BASE}/tx/${releaseResult.txHash}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-[--color-accent] hover:text-[--color-accent-hover] transition-colors mt-1"
                            >
                              View on Explorer <ExternalLink size={11} />
                            </a>
                          )}
                          <div className="mt-3">
                            <Button variant="ghost" size="sm" onClick={handleDismissResult}>
                              Done
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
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
