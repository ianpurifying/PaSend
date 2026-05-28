"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Briefcase, Shield, AlertTriangle, DollarSign, Plus, ArrowRight, Clock } from "lucide-react";
import { useIdentity } from "@/contexts/IdentityContext";
import { useEthPrice } from "@/hooks/useEthPrice";
import Button from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";

interface DashboardJob {
  id: string;
  title: string;
  status: string;
  budget: number;
  applicantCount: number;
  freelancerAddress: string | null;
}

export default function ClientDashboard() {
  const { address, isConnected, connect, setRole } = useIdentity();
  const { usdToEth } = useEthPrice();
  const [jobs, setJobs] = useState<DashboardJob[]>([]);
  const [loading, setLoading] = useState(true);

  // Ensure role is client
  useEffect(() => {
    setRole("client");
  }, [setRole]);

  useEffect(() => {
    async function fetchData() {
      if (!address) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/jobs?limit=10`, {
          headers: { "x-wallet-address": address },
        });
        const data = await res.json();
        // Filter to only this client's jobs
        setJobs(
          (data.jobs || []).filter(
            (j: DashboardJob & { clientAddress: string }) =>
              j.clientAddress?.toLowerCase() === address.toLowerCase()
          )
        );
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [address]);

  const activeJobs = jobs.filter((j) => !["completed", "cancelled"].includes(j.status));
  const pendingReviews = jobs.filter((j) => j.status === "proof_submitted" || j.status === "under_review");
  const totalSpent = jobs.filter((j) => j.status === "completed").reduce((sum, j) => sum + j.budget, 0);
  const escrowLocked = activeJobs.reduce((s, j) => s + j.budget, 0);

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Shield size={48} className="text-[--color-text-muted] mb-4 opacity-30" />
        <h2 className="text-lg font-semibold text-[--color-text-primary] mb-2">
          Connect your wallet
        </h2>
        <p className="text-sm text-[--color-text-muted] mb-6 max-w-sm">
          Connect your wallet to view your client dashboard, manage jobs, and track escrow.
        </p>
        <Button variant="primary" onClick={connect}>Connect Wallet</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title text-[--color-text-primary]">Client Dashboard</h1>
          <p className="text-sm text-[--color-text-muted] mt-1">Manage your jobs and escrow</p>
        </div>
        <Link href="/jobs/create">
          <Button variant="primary" icon={<Plus size={16} />}>Post a Job</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Active Jobs", value: String(activeJobs.length), icon: Briefcase, color: "var(--color-accent)", ethSub: null },
          { label: "Pending Reviews", value: String(pendingReviews.length), icon: Clock, color: "var(--color-warning)", ethSub: null },
          { label: "Escrow Locked", value: `$${escrowLocked.toLocaleString()}`, icon: Shield, color: "var(--color-success)", ethSub: `≈ ${usdToEth(escrowLocked).toFixed(6)} ETH` },
          { label: "Total Spent", value: `$${totalSpent.toLocaleString()}`, icon: DollarSign, color: "var(--color-text-secondary)", ethSub: `≈ ${usdToEth(totalSpent).toFixed(6)} ETH` },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="py-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={16} style={{ color: stat.color }} />
                  <span className="text-xs text-[--color-text-muted] font-medium">{stat.label}</span>
                </div>
                <p className="text-xl font-bold text-[--color-text-primary]">{stat.value}</p>
                {stat.ethSub && (
                  <p className="text-[11px] text-[--color-text-muted] font-mono mt-0.5">{stat.ethSub}</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pending Reviews */}
      {pendingReviews.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-[--color-warning]" />
              <h2 className="text-base font-semibold text-[--color-text-primary]">
                Pending Reviews ({pendingReviews.length})
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingReviews.map((job) => (
                <Link
                  key={job.id}
                  href={`/explore/${job.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-[--color-elevated] hover:bg-[--color-overlay] transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-[--color-text-primary]">{job.title}</p>
                    <p className="text-xs text-[--color-text-muted]">${job.budget} USDC</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={job.status as "proof_submitted"} pulse />
                    <ArrowRight size={14} className="text-[--color-text-muted]" />
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Jobs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[--color-text-primary]">
              Your Jobs
            </h2>
            <Link href="/client/jobs" className="text-xs text-[--color-accent] hover:underline">
              View all →
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-10">
              <Briefcase size={32} className="mx-auto text-[--color-text-muted] mb-3 opacity-30" />
              <p className="text-sm text-[--color-text-muted] mb-4">No jobs yet</p>
              <Link href="/jobs/create">
                <Button variant="primary" size="sm">Post your first job</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {jobs.slice(0, 5).map((job) => (
                <Link
                  key={job.id}
                  href={`/explore/${job.id}`}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-[--color-elevated] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[--color-text-primary] truncate">{job.title}</p>
                    <p className="text-xs text-[--color-text-muted]">
                      {job.applicantCount} applicants · ${job.budget} USDC
                    </p>
                  </div>
                  <StatusBadge status={job.status as "open"} />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
