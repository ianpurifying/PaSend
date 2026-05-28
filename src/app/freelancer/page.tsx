"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Hammer, Wallet, Star, Sparkles, Search, DollarSign, TrendingUp, ArrowRight,
} from "lucide-react";
import { useIdentity } from "@/contexts/IdentityContext";
import { useEthPrice } from "@/hooks/useEthPrice";
import Button from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";

interface FreelancerJob {
  id: string;
  title: string;
  status: string;
  budget: number;
  category: string;
}

export default function FreelancerDashboard() {
  const { address, isConnected, connect, setRole } = useIdentity();
  const { usdToEth } = useEthPrice();
  const [jobs, setJobs] = useState<FreelancerJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setRole("freelancer");
  }, [setRole]);

  useEffect(() => {
    async function fetchData() {
      if (!address) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/jobs?limit=20`);
        const data = await res.json();
        setJobs(
          (data.jobs || []).filter(
            (j: FreelancerJob & { freelancerAddress: string | null }) =>
              j.freelancerAddress?.toLowerCase() === address.toLowerCase()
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
  const completedJobs = jobs.filter((j) => j.status === "completed");
  const totalEarned = completedJobs.reduce((sum, j) => sum + j.budget, 0);

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Hammer size={48} className="text-[--color-text-muted] mb-4 opacity-30" />
        <h2 className="text-lg font-semibold text-[--color-text-primary] mb-2">
          Connect your wallet
        </h2>
        <p className="text-sm text-[--color-text-muted] mb-6 max-w-sm">
          Connect your wallet to view your freelancer dashboard, track active work, and manage payouts.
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
          <h1 className="text-title text-[--color-text-primary]">Freelancer Dashboard</h1>
          <p className="text-sm text-[--color-text-muted] mt-1">Your work hub</p>
        </div>
        <Link href="/explore">
          <Button variant="primary" icon={<Search size={16} />}>Find Work</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Active Jobs", value: String(activeJobs.length), icon: Hammer, color: "var(--color-accent)", ethSub: null },
          { label: "Completed", value: String(completedJobs.length), icon: Star, color: "var(--color-success)", ethSub: null },
          { label: "Total Earned", value: `$${totalEarned.toLocaleString()}`, icon: DollarSign, color: "var(--color-success)", ethSub: `≈ ${usdToEth(totalEarned).toFixed(6)} ETH` },
          { label: "Reputation", value: completedJobs.length > 0 ? "Good" : "New", icon: TrendingUp, color: "var(--color-warning)", ethSub: null },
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

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link href="/explore">
          <Card variant="interactive" className="h-full">
            <CardContent className="py-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[--color-accent-muted] flex items-center justify-center flex-shrink-0">
                <Search size={20} className="text-[--color-accent]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[--color-text-primary]">Browse Open Jobs</p>
                <p className="text-xs text-[--color-text-muted]">Find work with escrow protection</p>
              </div>
              <ArrowRight size={16} className="text-[--color-text-muted]" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/freelancer/tools">
          <Card variant="interactive" className="h-full">
            <CardContent className="py-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center flex-shrink-0">
                <Sparkles size={20} className="text-purple-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[--color-text-primary]">AI Work Tools</p>
                <p className="text-xs text-[--color-text-muted]">Grammar, SEO, translation — pay per use</p>
              </div>
              <ArrowRight size={16} className="text-[--color-text-muted]" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Active Jobs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[--color-text-primary]">Active Work</h2>
            <Link href="/freelancer/jobs" className="text-xs text-[--color-accent] hover:underline">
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
              <Hammer size={32} className="mx-auto text-[--color-text-muted] mb-3 opacity-30" />
              <p className="text-sm text-[--color-text-muted] mb-4">No active jobs yet</p>
              <Link href="/explore">
                <Button variant="primary" size="sm">Find work</Button>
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
                    <p className="text-xs text-[--color-text-muted]">${job.budget} USDC</p>
                  </div>
                  <StatusBadge status={job.status as "in_progress"} />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
