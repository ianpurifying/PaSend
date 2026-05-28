"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useIdentity } from "@/contexts/IdentityContext";
import { Card, CardContent } from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import { Hammer, Search } from "lucide-react";
import Button from "@/components/ui/Button";

interface FreelancerJobItem {
  id: string;
  title: string;
  status: string;
  budget: number;
  category: string;
  freelancerAddress: string | null;
}

export default function FreelancerJobsPage() {
  const { address } = useIdentity();
  const [jobs, setJobs] = useState<FreelancerJobItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchJobs() {
      if (!address) { setLoading(false); return; }
      try {
        const res = await fetch("/api/jobs?limit=50");
        const data = await res.json();
        setJobs(
          (data.jobs || []).filter(
            (j: FreelancerJobItem) =>
              j.freelancerAddress?.toLowerCase() === address.toLowerCase()
          )
        );
      } catch { /* ignore */ } finally { setLoading(false); }
    }
    fetchJobs();
  }, [address]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-title text-[--color-text-primary]">Active Jobs</h1>
        <Link href="/explore">
          <Button variant="primary" icon={<Search size={16} />}>Find More Work</Button>
        </Link>
      </div>

      <Card>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-10">
              <Hammer size={32} className="mx-auto text-[--color-text-muted] mb-3 opacity-30" />
              <p className="text-sm text-[--color-text-muted] mb-4">No active jobs</p>
              <Link href="/explore">
                <Button variant="primary" size="sm">Browse open jobs</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {jobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/explore/${job.id}`}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-[--color-elevated] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[--color-text-primary] truncate">{job.title}</p>
                    <p className="text-xs text-[--color-text-muted]">${job.budget} USDC · {job.category}</p>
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
