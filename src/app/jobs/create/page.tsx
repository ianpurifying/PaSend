"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, AlertCircle } from "lucide-react";
import { IdentityProvider, useIdentity } from "@/contexts/IdentityContext";
import Nav from "@/components/Nav";
import Button from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { useEthPrice } from "@/hooks/useEthPrice";

interface MilestoneInput {
  title: string;
  description: string;
  percentage: number;
}

const JOB_CATEGORIES = [
  { value: "physical", label: "Physical Service", examples: "Plumbing, cleaning, repairs, delivery" },
  { value: "digital", label: "Digital Work", examples: "Coding, design, writing, translation" },
];

const SKILL_SUGGESTIONS = {
  physical: ["Plumbing", "Electrical", "Carpentry", "Cleaning", "Painting", "Landscaping", "Moving", "Delivery"],
  digital: ["JavaScript", "React", "Python", "Design", "Writing", "Translation", "SEO", "Video Editing"],
};

function JobCreateContent() {
  const router = useRouter();
  const { isConnected, address, connect } = useIdentity();
  const { usdToEth } = useEthPrice();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<"physical" | "digital">("digital");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [location, setLocation] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [milestones, setMilestones] = useState<MilestoneInput[]>([
    { title: "Full Completion", description: "Complete the entire job", percentage: 100 },
  ]);

  const totalPercentage = milestones.reduce((sum, m) => sum + m.percentage, 0);

  const addMilestone = () => {
    setMilestones([
      ...milestones,
      { title: "", description: "", percentage: 0 },
    ]);
  };

  const removeMilestone = (index: number) => {
    if (milestones.length <= 1) return;
    setMilestones(milestones.filter((_, i) => i !== index));
  };

  const updateMilestone = (index: number, field: keyof MilestoneInput, value: string | number) => {
    const updated = [...milestones];
    updated[index] = { ...updated[index], [field]: value };
    setMilestones(updated);
  };

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
    }
    setSkillInput("");
  };

  const handleSubmit = async () => {
    if (!isConnected) {
      connect();
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const budgetNum = parseFloat(budget);
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-wallet-address": address || "",
        },
        body: JSON.stringify({
          title,
          description,
          category,
          budget: budgetNum,
          milestones: milestones.map((m, i) => ({
            index: i,
            title: m.title,
            description: m.description,
            percentage: m.percentage,
            status: "pending",
            amount: (m.percentage / 100) * budgetNum,
          })),
          deadline: deadline || undefined,
          skills,
          location: location || null,
          requiredProofTypes: category === "physical" ? ["image", "location"] : ["file", "link"],
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create job");
      }

      const data = await res.json();
      router.push(`/explore/${data.jobId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full h-10 px-3 rounded-[--radius-md] bg-[--color-surface] border border-[--color-border] text-sm text-[--color-text-primary] placeholder:text-[--color-text-muted] focus:outline-none focus:border-[--color-accent] transition-colors";

  return (
    <div className="min-h-screen bg-[--color-bg]">
      <Nav />
      <main className="pt-[76px] pb-20">
        <div className="container-narrow">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm text-[--color-text-muted] hover:text-[--color-text-primary] transition-colors mt-6 mb-6"
          >
            <ArrowLeft size={14} /> Back to jobs
          </Link>

          <h1 className="text-title text-[--color-text-primary] mb-2">
            Post a Job
          </h1>
          <p className="text-sm text-[--color-text-muted] mb-8">
            Describe the work you need. Escrow protects both you and the freelancer.
          </p>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <button
                  onClick={() => setStep(s)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    step >= s
                      ? "bg-[--color-accent] text-white"
                      : "bg-[--color-elevated] text-[--color-text-muted]"
                  }`}
                >
                  {s}
                </button>
                {s < 3 && (
                  <div className={`w-12 h-0.5 rounded-full ${step > s ? "bg-[--color-accent]" : "bg-[--color-border]"}`} />
                )}
              </div>
            ))}
            <span className="ml-3 text-xs text-[--color-text-muted]">
              {step === 1 ? "Details" : step === 2 ? "Milestones" : "Review"}
            </span>
          </div>

          {/* Step 1: Details */}
          {step === 1 && (
            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-[--color-text-primary]">Job Details</h2>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-[--color-text-secondary] mb-1.5">Title *</label>
                  <input className={inputClass} placeholder="e.g. Fix leaking kitchen faucet" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[--color-text-secondary] mb-1.5">Description *</label>
                  <textarea
                    className={`${inputClass} h-32 resize-none py-2.5`}
                    placeholder="Describe the work in detail..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[--color-text-secondary] mb-1.5">Category *</label>
                  <div className="grid grid-cols-2 gap-3">
                    {JOB_CATEGORIES.map((cat) => (
                      <button
                        key={cat.value}
                        onClick={() => setCategory(cat.value as "physical" | "digital")}
                        className={`p-4 rounded-[--radius-lg] border text-left transition-all ${
                          category === cat.value
                            ? "border-[--color-accent] bg-[--color-accent-muted]"
                            : "border-[--color-border] bg-[--color-surface] hover:border-[--color-border-hover]"
                        }`}
                      >
                        <p className="text-sm font-medium text-[--color-text-primary]">{cat.label}</p>
                        <p className="text-xs text-[--color-text-muted] mt-0.5">{cat.examples}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[--color-text-secondary] mb-1.5 flex justify-between">
                      <span>Budget (USD) *</span>
                      {budget && !isNaN(parseFloat(budget)) && (
                        <span className="text-[--color-text-muted] text-xs">≈ {usdToEth(parseFloat(budget)).toFixed(6)} ETH</span>
                      )}
                    </label>
                    <input className={inputClass} type="number" placeholder="100" value={budget} onChange={(e) => setBudget(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[--color-text-secondary] mb-1.5">Deadline</label>
                    <input className={inputClass} type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
                  </div>
                </div>
                {category === "physical" && (
                  <div>
                    <label className="block text-sm font-medium text-[--color-text-secondary] mb-1.5">Location</label>
                    <input className={inputClass} placeholder="e.g. Manila, Philippines" value={location} onChange={(e) => setLocation(e.target.value)} />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-[--color-text-secondary] mb-1.5">Skills</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      className={`${inputClass} flex-1`}
                      placeholder="Add a skill..."
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill(skillInput))}
                    />
                    <Button variant="secondary" size="md" onClick={() => addSkill(skillInput)}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {skills.map((s) => (
                      <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[--color-accent-muted] text-[--color-accent]">
                        {s}
                        <button onClick={() => setSkills(skills.filter((sk) => sk !== s))} className="hover:text-[--color-error]">×</button>
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {SKILL_SUGGESTIONS[category].filter((s) => !skills.includes(s)).slice(0, 5).map((s) => (
                      <button key={s} onClick={() => addSkill(s)} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[--color-elevated] text-[--color-text-muted] hover:text-[--color-text-primary] border border-[--color-border] transition-colors">
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <div className="ml-auto">
                  <Button variant="primary" onClick={() => setStep(2)} disabled={!title || !description || !budget}>
                    Next: Milestones →
                  </Button>
                </div>
              </CardFooter>
            </Card>
          )}

          {/* Step 2: Milestones */}
          {step === 2 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[--color-text-primary]">Payment Milestones</h2>
                  <Button variant="ghost" size="sm" icon={<Plus size={14} />} onClick={addMilestone}>
                    Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-[--color-text-muted]">
                  Split the budget across milestones. Percentages must total 100%.
                </p>
                {milestones.map((m, i) => (
                  <div key={i} className="p-4 rounded-xl bg-[--color-elevated] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[--color-accent]">Milestone {i + 1}</span>
                      {milestones.length > 1 && (
                        <button onClick={() => removeMilestone(i)} className="text-[--color-text-muted] hover:text-[--color-error] transition-colors">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <input className={inputClass} placeholder="Milestone title" value={m.title} onChange={(e) => updateMilestone(i, "title", e.target.value)} />
                    <input className={inputClass} placeholder="Description (optional)" value={m.description} onChange={(e) => updateMilestone(i, "description", e.target.value)} />
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <input className={inputClass} type="number" min={0} max={100} placeholder="%" value={m.percentage || ""} onChange={(e) => updateMilestone(i, "percentage", parseInt(e.target.value) || 0)} />
                      </div>
                      <span className="text-sm font-medium text-[--color-text-secondary] flex-shrink-0 text-right">
                        ${budget ? ((m.percentage / 100) * parseFloat(budget)).toFixed(2) : "0.00"} USD
                        <br />
                        <span className="text-xs text-[--color-text-muted]">≈ {budget ? usdToEth((m.percentage / 100) * parseFloat(budget)).toFixed(6) : "0.000000"} ETH</span>
                      </span>
                    </div>
                  </div>
                ))}
                <div className={`flex items-center gap-2 text-sm ${totalPercentage === 100 ? "text-[--color-success]" : "text-[--color-error]"}`}>
                  {totalPercentage === 100 ? (
                    <span>✓ Total: 100%</span>
                  ) : (
                    <><AlertCircle size={14} /><span>Total: {totalPercentage}% (must be 100%)</span></>
                  )}
                </div>
              </CardContent>
              <CardFooter className="justify-between">
                <Button variant="ghost" onClick={() => setStep(1)}>← Back</Button>
                <Button variant="primary" onClick={() => setStep(3)} disabled={totalPercentage !== 100}>
                  Next: Review →
                </Button>
              </CardFooter>
            </Card>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-[--color-text-primary]">Review & Post</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-xl bg-[--color-elevated] space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-[--color-text-muted]">Title</span>
                    <span className="text-sm font-medium text-[--color-text-primary]">{title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[--color-text-muted]">Category</span>
                    <span className="text-sm font-medium text-[--color-text-primary] capitalize">{category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[--color-text-muted]">Budget</span>
                    <div className="text-right">
                      <span className="text-sm font-bold text-[--color-text-primary]">${parseFloat(budget).toLocaleString()} USD</span>
                      <div className="text-xs text-[--color-text-muted]">≈ {usdToEth(parseFloat(budget)).toFixed(6)} ETH</div>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[--color-text-muted]">Milestones</span>
                    <span className="text-sm font-medium text-[--color-text-primary]">{milestones.length}</span>
                  </div>
                  {skills.length > 0 && (
                    <div className="flex justify-between items-start">
                      <span className="text-sm text-[--color-text-muted]">Skills</span>
                      <div className="flex flex-wrap gap-1 justify-end max-w-[200px]">
                        {skills.map((s) => (
                          <span key={s} className="px-1.5 py-0.5 rounded text-[10px] bg-[--color-surface] text-[--color-text-secondary]">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-[--color-error] bg-[--color-error-muted] p-3 rounded-[--radius-md]">
                    <AlertCircle size={14} /> {error}
                  </div>
                )}
              </CardContent>
              <CardFooter className="justify-between">
                <Button variant="ghost" onClick={() => setStep(2)}>← Back</Button>
                <Button variant="primary" loading={submitting} onClick={handleSubmit}>
                  {isConnected ? "Post Job" : "Connect Wallet & Post"}
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

export default function JobCreatePage() {
  return (
    <IdentityProvider>
      <JobCreateContent />
    </IdentityProvider>
  );
}
