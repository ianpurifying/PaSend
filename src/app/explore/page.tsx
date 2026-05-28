"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, Briefcase, MapPin, Clock, Users, Filter, Plus } from "lucide-react";
import { IdentityProvider } from "@/contexts/IdentityContext";
import Nav from "@/components/Nav";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

interface JobListing {
  id: string;
  title: string;
  description: string;
  category: "physical" | "digital";
  subcategory: string;
  budget: number;
  status: string;
  skills: string[];
  applicantCount: number;
  location: string | null;
  deadline: string;
  createdAt: string;
}

const CATEGORIES = [
  { value: "", label: "All Jobs" },
  { value: "physical", label: "Physical" },
  { value: "digital", label: "Digital" },
];

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function ExploreContent() {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      params.set("status", "open");
      params.set("limit", "30");

      const res = await fetch(`/api/jobs?${params.toString()}`);
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const filteredJobs = search
    ? jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(search.toLowerCase()) ||
          j.description.toLowerCase().includes(search.toLowerCase()) ||
          j.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()))
      )
    : jobs;

  return (
    <div className="min-h-screen bg-[--color-bg]">
      <Nav />

      <main className="pt-[76px] pb-20">
        <div className="container-default">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-title text-[--color-text-primary] mb-1">
                Explore Jobs
              </h1>
              <p className="text-sm text-[--color-text-muted]">
                Browse open jobs with escrow protection
              </p>
            </div>
            <Link href="/jobs/create">
              <Button variant="primary" size="md" icon={<Plus size={16} />}>
                Post a Job
              </Button>
            </Link>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[--color-text-muted]"
              />
              <input
                type="text"
                placeholder="Search jobs, skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-[--radius-md] bg-[--color-surface] border border-[--color-border] text-sm text-[--color-text-primary] placeholder:text-[--color-text-muted] focus:outline-none focus:border-[--color-accent] transition-colors"
              />
            </div>

            {/* Category pills */}
            <div className="flex items-center gap-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-colors",
                    category === cat.value
                      ? "bg-[--color-accent-muted] text-[--color-accent]"
                      : "text-[--color-text-secondary] hover:bg-[--color-elevated]"
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Job List */}
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton h-28 rounded-[--radius-lg]" />
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-20">
              <Briefcase size={40} className="mx-auto text-[--color-text-muted] mb-4 opacity-40" />
              <h3 className="text-base font-medium text-[--color-text-secondary] mb-2">
                No jobs found
              </h3>
              <p className="text-sm text-[--color-text-muted] mb-6">
                {search ? "Try different search terms" : "Be the first to post a job"}
              </p>
              <Link href="/jobs/create">
                <Button variant="primary" size="md">Post a Job</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredJobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/explore/${job.id}`}
                  className="block surface-interactive p-5 group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <h3 className="text-base font-semibold text-[--color-text-primary] group-hover:text-[--color-accent] transition-colors truncate">
                          {job.title}
                        </h3>
                        <StatusBadge status={job.status as "open"} />
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide",
                          job.category === "physical"
                            ? "bg-[--color-success-muted] text-[--color-success]"
                            : "bg-[--color-accent-muted] text-[--color-accent]"
                        )}>
                          {job.category}
                        </span>
                      </div>
                      <p className="text-sm text-[--color-text-secondary] line-clamp-2 mb-3">
                        {job.description}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-[--color-text-muted]">
                        {job.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={12} /> {job.location}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {timeAgo(job.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={12} /> {job.applicantCount} applied
                        </span>
                      </div>
                      {job.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {job.skills.slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[--color-elevated] text-[--color-text-secondary] border border-[--color-border]"
                            >
                              {skill}
                            </span>
                          ))}
                          {job.skills.length > 4 && (
                            <span className="text-[11px] text-[--color-text-muted]">
                              +{job.skills.length - 4} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Budget */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-lg font-bold text-[--color-text-primary]">
                        ${job.budget.toLocaleString()}
                      </p>
                      <p className="text-xs text-[--color-text-muted]">USDC</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <IdentityProvider>
      <ExploreContent />
    </IdentityProvider>
  );
}
