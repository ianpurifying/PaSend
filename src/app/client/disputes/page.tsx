"use client";

import { useIdentity } from "@/contexts/IdentityContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { AlertTriangle, Scale } from "lucide-react";
import Button from "@/components/ui/Button";

export default function ClientDisputesPage() {
  const { isConnected, connect } = useIdentity();

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <AlertTriangle size={48} className="text-[--color-text-muted] mb-4 opacity-30" />
        <h2 className="text-lg font-semibold text-[--color-text-primary] mb-2">Connect to view disputes</h2>
        <Button variant="primary" onClick={connect}>Connect Wallet</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-title text-[--color-text-primary]">Dispute Center</h1>
        <p className="text-sm text-[--color-text-muted] mt-1">Track and manage your disputes</p>
      </div>

      {/* Dispute resolution info */}
      <Card variant="glass">
        <CardContent className="py-5">
          <div className="flex items-start gap-3">
            <Scale size={20} className="text-[--color-accent] flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[--color-text-primary] mb-1">
                3-Level Dispute Resolution
              </h3>
              <div className="space-y-1.5 text-xs text-[--color-text-secondary]">
                <p><strong className="text-[--color-text-primary]">Level 1 — Automated:</strong> System reviews proof, timestamps, and validation scores</p>
                <p><strong className="text-[--color-text-primary]">Level 2 — Human:</strong> Platform moderator reviews evidence and communication</p>
                <p><strong className="text-[--color-text-primary]">Level 3 — Arbitration:</strong> Third-party arbitration panel for high-value disputes</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-[--color-text-primary]">Active Disputes</h2>
        </CardHeader>
        <CardContent>
          <div className="text-center py-10">
            <AlertTriangle size={32} className="mx-auto text-[--color-text-muted] mb-3 opacity-30" />
            <p className="text-sm text-[--color-text-muted]">No disputes — that&apos;s great!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
