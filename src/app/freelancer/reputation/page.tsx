"use client";

import { useIdentity } from "@/contexts/IdentityContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Star, TrendingUp, Award, Shield } from "lucide-react";
import Button from "@/components/ui/Button";

export default function FreelancerReputationPage() {
  const { isConnected, connect } = useIdentity();

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Star size={48} className="text-[--color-text-muted] mb-4 opacity-30" />
        <h2 className="text-lg font-semibold text-[--color-text-primary] mb-2">Connect to view reputation</h2>
        <Button variant="primary" onClick={connect}>Connect Wallet</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-title text-[--color-text-primary]">Reputation</h1>

      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="py-4 text-center">
            <Star size={18} className="mx-auto text-[--color-warning] mb-1" />
            <p className="text-xl font-bold text-[--color-text-primary]">50</p>
            <p className="text-xs text-[--color-text-muted]">Trust Score</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 text-center">
            <Award size={18} className="mx-auto text-[--color-accent] mb-1" />
            <p className="text-xl font-bold text-[--color-text-primary]">0</p>
            <p className="text-xs text-[--color-text-muted]">Jobs Completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 text-center">
            <Shield size={18} className="mx-auto text-[--color-success] mb-1" />
            <p className="text-xl font-bold text-[--color-text-primary]">0%</p>
            <p className="text-xs text-[--color-text-muted]">Dispute Rate</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-[--color-success]" />
            <h2 className="text-base font-semibold text-[--color-text-primary]">How Reputation Works</h2>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-[--color-text-secondary]">
            <p>Your trust score starts at 50 and changes based on your work history:</p>
            <ul className="space-y-2 ml-4 list-disc">
              <li><strong className="text-[--color-success]">+5</strong> for each completed job with positive review</li>
              <li><strong className="text-[--color-warning]">-3</strong> for revision requests</li>
              <li><strong className="text-[--color-error]">-10</strong> for disputes lost</li>
              <li><strong className="text-[--color-accent]">+2</strong> for on-time completion streak</li>
            </ul>
            <p className="text-xs text-[--color-text-muted] pt-2">
              Higher reputation unlocks priority job listings, higher escrow limits, and faster dispute resolution.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
