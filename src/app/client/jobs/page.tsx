"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useIdentity } from "@/contexts/IdentityContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import { Briefcase, Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface JobItem {
  id: string;
  title: string;
  status: string;
  budget: number;
  applicantCount: number;
  category: string;
  createdAt: string;
  clientAddress: string;
}

const FILTERS = ["all", "open", "in_progress", "completed", "disputed"];

export default function ClientJobsPage() {
  const { address } = useIdentity();
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    async function fetchJobs() {
      if (!address) { setLoading(false); return; }
      try {
        const res = await fetch("/api/jobs?limit=50");
        const data = await res.json();
        setJobs(
          (data.jobs || []).filter(
            (j: JobItem) => j.clientAddress?.toLowerCase() === address.toLowerCase()
          )
        );
      } catch { /* ignore */ } finally {
        setLoading(false);
      }
    }
    fetchJobs();
  }, [address]);

  const filtered = filter === "all" ? jobs : jobs.filter((j) => j.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-title text-[--color-text-primary]">My Jobs</h1>
        <Link href="/jobs/create">
          <Button variant="primary" icon={<Plus size={16} />}>Post a Job</Button>
        </Link>
      </div>

      <div className="flex gap-1 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors",
              filter === f
                ? "bg-[--color-accent-muted] text-[--color-accent]"
                : "text-[--color-text-muted] hover:bg-[--color-elevated]"
            )}
          >
            {f.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      <Card>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-10">
              <Briefcase size={32} className="mx-auto text-[--color-text-muted] mb-3 opacity-30" />
              <p className="text-sm text-[--color-text-muted]">No jobs found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((job) => (
                <Link
                  key={job.id}
                  href={`/explore/${job.id}`}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-[--color-elevated] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[--color-text-primary] truncate">{job.title}</p>
                    <p className="text-xs text-[--color-text-muted]">
                      {job.applicantCount} applicants · ${job.budget} USDC · {job.category}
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
