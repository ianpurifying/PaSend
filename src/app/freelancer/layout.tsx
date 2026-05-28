"use client";

import { IdentityProvider } from "@/contexts/IdentityContext";
import { EscrowProvider } from "@/contexts/EscrowContext";
import AppShell from "@/components/layout/AppShell";

export default function FreelancerLayout({ children }: { children: React.ReactNode }) {
  return (
    <IdentityProvider>
      <EscrowProvider>
        <AppShell>{children}</AppShell>
      </EscrowProvider>
    </IdentityProvider>
  );
}
