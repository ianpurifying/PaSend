"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, MapPin, Clock, Users, Shield, Calendar,
  CheckCircle, DollarSign,
} from "lucide-react";
import { IdentityProvider, useIdentity } from "@/contexts/IdentityContext";
import Nav from "@/components/Nav";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { ethers } from "ethers";
import { PaSendEscrowAddress, PaSendEscrowABI } from "@/contracts/PaSendEscrowConfig";

interface JobDetail {
  id: string;
  title: string;
  description: string;
  category: "physical" | "digital";
  subcategory: string;
  budget: number;
  milestones: Array<{
    index: number;
    title: string;
    description: string;
    percentage: number;
    status: string;
    amount: number;
  }>;
  status: string;
  skills: string[];
  applicantCount: number;
  location: string | null;
  deadline: string;
  createdAt: string;
  requiredProofTypes: string[];
  clientAddress: string;
  freelancerAddress: string | null;
}

function JobDetailContent() {
  const { jobId } = useParams() as { jobId: string };
  const { address, isConnected, connect, provider, signer } = useIdentity();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [applications, setApplications] = useState<any[]>([]);

  useEffect(() => {
    async function fetchJobData() {
      try {
        const res = await fetch(`/api/jobs/${jobId}`);
        const data = await res.json();
        setJob(data.job);
        
        // Fetch applications info
        const appRes = await fetch(`/api/jobs/${jobId}/apply`, {
          headers: address ? { "x-wallet-address": address } : {}
        });
        if (appRes.ok) {
          const appData = await appRes.json();
          if (appData.hasApplied) setApplied(true);
          if (appData.applications) setApplications(appData.applications);
        }
      } catch (err) {
        console.error("Failed to fetch job data:", err);
      } finally {
        setLoading(false);
      }
    }
    if (jobId) fetchJobData();
  }, [jobId, address]);

  const handleApply = async () => {
    if (!isConnected) {
      connect();
      return;
    }
    setApplying(true);
    try {
      const res = await fetch(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-wallet-address": address || "",
        },
        body: JSON.stringify({
          bid: job?.budget,
          coverLetter,
        }),
      });
      if (res.ok) setApplied(true);
    } catch (err) {
      console.error("Failed to apply:", err);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[--color-bg]">
        <Nav />
        <main className="pt-[76px] pb-20 container-default">
          <div className="skeleton h-8 w-48 mb-6 mt-8 rounded-lg" />
          <div className="skeleton h-64 rounded-[--radius-lg]" />
        </main>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-[--color-bg]">
        <Nav />
        <main className="pt-[76px] pb-20 container-default text-center py-20">
          <h2 className="text-lg font-medium text-[--color-text-secondary]">Job not found</h2>
          <Link href="/explore" className="text-sm text-[--color-accent] mt-2 inline-block">
            ← Back to explore
          </Link>
        </main>
      </div>
    );
  }

  const isOwner = address && job.clientAddress.toLowerCase() === address.toLowerCase();

  return (
    <div className="min-h-screen bg-[--color-bg]">
      <Nav />
      <main className="pt-[76px] pb-20">
        <div className="container-default">
          {/* Back link */}
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm text-[--color-text-muted] hover:text-[--color-text-primary] transition-colors mt-6 mb-6"
          >
            <ArrowLeft size={14} /> Back to jobs
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Title card */}
              <Card>
                <CardContent className="py-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <StatusBadge status={job.status as "open"} pulse={job.status === "open"} />
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-[--color-elevated] text-[--color-text-muted] border border-[--color-border]">
                          {job.category}
                        </span>
                      </div>
                      <h1 className="text-xl font-bold text-[--color-text-primary]">
                        {job.title}
                      </h1>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-2xl font-bold text-[--color-text-primary]">
                        ${job.budget.toLocaleString()}
                      </p>
                      <p className="text-xs text-[--color-text-muted]">USDC Budget</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-[--color-text-muted] mb-6">
                    {job.location && (
                      <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                    )}
                    <span className="flex items-center gap-1"><Users size={12} /> {job.applicantCount} applicants</span>
                    <span className="flex items-center gap-1"><Calendar size={12} /> Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><Shield size={12} className="text-[--color-success]" /> Escrow Protected</span>
                  </div>

                  <div className="prose prose-sm max-w-none text-[--color-text-secondary] leading-relaxed whitespace-pre-wrap">
                    {job.description}
                  </div>

                  {/* Skills */}
                  {job.skills.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-[--color-border]">
                      <p className="text-xs font-medium text-[--color-text-muted] mb-2">Required Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {job.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-1 rounded-full text-xs font-medium bg-[--color-elevated] text-[--color-text-secondary] border border-[--color-border]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Milestones */}
              <Card>
                <CardHeader>
                  <h2 className="text-base font-semibold text-[--color-text-primary]">
                    Milestones
                  </h2>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {job.milestones.map((m, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-3 rounded-xl bg-[--color-elevated]"
                      >
                        <div className="w-7 h-7 rounded-full bg-[--color-accent-muted] flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-bold text-[--color-accent]">{i + 1}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[--color-text-primary]">
                            {m.title}
                          </p>
                          {m.description && (
                            <p className="text-xs text-[--color-text-muted] mt-0.5">
                              {m.description}
                            </p>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-semibold text-[--color-text-primary]">
                            ${m.amount.toLocaleString()}
                          </p>
                          <p className="text-[10px] text-[--color-text-muted]">{m.percentage}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Apply Card (Freelancer) */}
              {!isOwner && job.status === "open" && (
                <Card variant="glass">
                  <CardContent className="py-6">
                    <div className="flex items-center gap-2 mb-4">
                      <DollarSign size={18} className="text-[--color-success]" />
                      <h3 className="text-base font-semibold text-[--color-text-primary]">
                        Apply for this job
                      </h3>
                    </div>

                    {applied ? (
                      <div className="text-center py-4">
                        <CheckCircle size={32} className="mx-auto text-[--color-success] mb-2" />
                        <p className="text-sm font-medium text-[--color-success]">
                          Application submitted!
                        </p>
                      </div>
                    ) : (
                      <>
                        <textarea
                          placeholder="Why are you the right person for this job? (optional)"
                          value={coverLetter}
                          onChange={(e) => setCoverLetter(e.target.value)}
                          className="w-full h-24 p-3 rounded-[--radius-md] bg-[--color-surface] border border-[--color-border] text-sm text-[--color-text-primary] placeholder:text-[--color-text-muted] focus:outline-none focus:border-[--color-accent] transition-colors resize-none mb-4"
                        />
                        <Button
                          variant="primary"
                          fullWidth
                          loading={applying}
                          onClick={handleApply}
                        >
                          {isConnected ? "Submit Application" : "Connect Wallet to Apply"}
                        </Button>
                      </>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Owner Card (Client) - Manage Applicants */}
              {isOwner && job.status === "open" && (
                <Card variant="glass">
                  <CardContent className="py-6 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield size={18} className="text-[--color-accent]" />
                      <h3 className="text-base font-semibold text-[--color-text-primary]">
                        Manage Job
                      </h3>
                    </div>
                    
                    <div className="p-3 bg-[--color-elevated] rounded-xl text-center">
                      <p className="text-2xl font-bold text-[--color-text-primary]">{job.applicantCount}</p>
                      <p className="text-xs text-[--color-text-muted]">Total Applicants</p>
                    </div>

                    {applications.filter(a => a.status === "pending").length > 0 ? (
                      <div className="mt-4 space-y-4">
                        <p className="text-sm font-medium text-[--color-text-primary]">Pending Applications</p>
                        {applications.filter(a => a.status === "pending").map(app => (
                          <div key={app.id} className="p-4 bg-[--color-surface] rounded-[--radius-lg] border border-[--color-border] space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-sm font-medium text-[--color-text-primary]">
                                  {app.freelancerAddress.slice(0, 6)}...{app.freelancerAddress.slice(-4)}
                                </p>
                                <p className="text-[10px] text-[--color-text-muted] mt-0.5">{new Date(app.appliedAt).toLocaleDateString()}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-bold text-[--color-text-primary]">${app.bid}</p>
                                <p className="text-[10px] text-[--color-text-muted]">Bid Amount</p>
                              </div>
                            </div>
                            
                            {app.coverLetter && (
                              <div className="text-xs text-[--color-text-secondary] bg-[--color-elevated] p-2 rounded-[--radius-md]">
                                "{app.coverLetter}"
                              </div>
                            )}

                            <div className="flex gap-2 pt-2">
                              <Button 
                                variant="primary" 
                                size="sm"
                                className="flex-1"
                                onClick={async () => {
                                  if (!signer) {
                                    alert("Wallet not connected. Please connect MetaMask.");
                                    return;
                                  }
                                  try {
                                     // 1. Execute smart contract transaction
                                     const escrowContract = new ethers.Contract(PaSendEscrowAddress, PaSendEscrowABI, signer);
                                     
                                     let txHash = "";
                                     try {
                                       const escrowData = await escrowContract.escrows(jobId);
                                       if (escrowData.status !== 0n) {
                                         console.log("Escrow already funded on-chain, bypassing funding transaction...");
                                       } else {
                                         // Use the applicant's bid, but scale it down massively for testnet ETH (e.g. 100 USDC = 0.001 ETH)
                                         // This prevents CALL_EXCEPTION (insufficient funds) since faucets only give tiny amounts
                                         const testnetEthAmount = Math.max(Number(app.bid) * 0.00001, 0.000001).toFixed(6);
                                         const value = ethers.parseEther(testnetEthAmount);
                                         
                                         const tx = await escrowContract.fundJob(jobId, app.freelancerAddress, { value });
                                         await tx.wait(); // Wait for confirmation
                                         txHash = tx.hash;
                                       }
                                     } catch (chainErr) {
                                       console.error("Blockchain error:", chainErr);
                                       alert("Blockchain transaction failed. Please ensure you have sufficient Morph Testnet ETH.");
                                       return;
                                     }
                                     
                                     // 2. Call backend with txHash
                                     const res = await fetch("/api/escrow/fund", {
                                       method: "POST",
                                       headers: { "Content-Type": "application/json", "x-wallet-address": address || "" },
                                       body: JSON.stringify({ jobId, applicationId: app.id, txHash: txHash || undefined })
                                     });
                                     if (res.ok) {
                                       alert("Escrow funded and applicant accepted!");
                                       window.location.reload();
                                     } else {
                                       const { error } = await res.json();
                                       alert(`Failed backend sync: ${error}`);
                                     }
                                  } catch (e) {
                                     console.error(e);
                                     alert("Transaction failed or rejected.");
                                  }
                                }}
                              >
                                Accept
                              </Button>
                              <Button 
                                variant="danger" 
                                size="sm"
                                onClick={async () => {
                                  try {
                                     const res = await fetch("/api/applications/reject", {
                                       method: "POST",
                                       headers: { "Content-Type": "application/json", "x-wallet-address": address || "" },
                                       body: JSON.stringify({ jobId, applicationId: app.id })
                                     });
                                     if (res.ok) {
                                       setApplications(apps => apps.map(a => a.id === app.id ? { ...a, status: "rejected" } : a));
                                       alert("Applicant rejected.");
                                     }
                                  } catch (e) {
                                     console.error(e);
                                  }
                                }}
                              >
                                Reject
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[--color-text-muted] text-center pt-2">
                        No pending applications yet.
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Freelancer Card - Submit Proof */}
              {!isOwner && job.status === "in_progress" && job.freelancerAddress?.toLowerCase() === address?.toLowerCase() && (
                <Card variant="glass">
                  <CardContent className="py-6 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle size={18} className="text-[--color-accent]" />
                      <h3 className="text-base font-semibold text-[--color-text-primary]">
                        Submit Work
                      </h3>
                    </div>
                    <p className="text-xs text-[--color-text-muted]">
                      Submit your proof of completion to release the escrow.
                    </p>
                    <Button 
                      variant="primary" 
                      fullWidth 
                      onClick={async () => {
                        try {
                           const res = await fetch(`/api/jobs/${jobId}/proof`, {
                             method: "POST",
                             headers: { "Content-Type": "application/json", "x-wallet-address": address || "" },
                             body: JSON.stringify({ milestoneIndex: 0, evidenceType: "link", evidenceData: "https://example.com/proof", description: "Demo proof" })
                           });
                           if (res.ok) {
                             alert("Proof submitted successfully! (Demo)");
                             window.location.reload();
                           } else {
                             alert("Failed to submit proof.");
                           }
                        } catch (e) {
                           console.error(e);
                        }
                      }}
                    >
                      Submit Proof of Completion
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Client Card - Review Proof */}
              {isOwner && job.status === "proof_submitted" && (
                <Card variant="glass">
                  <CardContent className="py-6 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle size={18} className="text-[--color-success]" />
                      <h3 className="text-base font-semibold text-[--color-text-primary]">
                        Review Work
                      </h3>
                    </div>
                    <p className="text-xs text-[--color-text-muted]">
                      The freelancer has submitted proof of completion.
                    </p>
                    <Button 
                      variant="primary" 
                      fullWidth 
                      onClick={async () => {
                        if (!signer) {
                          alert("Please connect wallet.");
                          return;
                        }
                        try {
                           // 1. Release funds via smart contract
                           const escrowContract = new ethers.Contract(PaSendEscrowAddress, PaSendEscrowABI, signer);
                           
                           const tx = await escrowContract.releaseFunds(jobId);
                           await tx.wait(); // Wait for confirmation
                           
                           // 2. Sync backend state
                           const res = await fetch(`/api/jobs/${jobId}/review`, {
                             method: "POST",
                             headers: { "Content-Type": "application/json", "x-wallet-address": address || "" },
                             body: JSON.stringify({ action: "approve", txHash: tx.hash })
                           });
                           if (res.ok) {
                             alert("Work approved and payment released!");
                             window.location.reload();
                           } else {
                             const data = await res.json();
                             alert(`Failed to sync backend: ${data.error}`);
                           }
                        } catch (e) {
                           console.error(e);
                           alert("Transaction failed or rejected.");
                        }
                      }}
                    >
                      Approve & Release Payment
                    </Button>
                    <Button 
                      variant="secondary" 
                      fullWidth 
                      onClick={async () => {
                        try {
                           const res = await fetch(`/api/jobs/${jobId}/review`, {
                             method: "POST",
                             headers: { "Content-Type": "application/json", "x-wallet-address": address || "" },
                             body: JSON.stringify({ action: "revision" })
                           });
                           if (res.ok) {
                             alert("Revision requested! (Demo)");
                             window.location.reload();
                           }
                        } catch (e) { console.error(e); }
                      }}
                    >
                      Request Revision
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Info card */}
              <Card>
                <CardContent>
                  <h3 className="text-sm font-semibold text-[--color-text-primary] mb-3">
                    Proof Requirements
                  </h3>
                  <div className="space-y-2">
                    {job.requiredProofTypes.map((type) => (
                      <div key={type} className="flex items-center gap-2 text-sm text-[--color-text-secondary]">
                        <CheckCircle size={14} className="text-[--color-accent]" />
                        <span className="capitalize">{type.replace(/_/g, " ")}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function JobDetailPage() {
  return (
    <IdentityProvider>
      <JobDetailContent />
    </IdentityProvider>
  );
}
