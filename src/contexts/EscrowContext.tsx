"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useIdentity } from "./IdentityContext";

export interface EscrowState {
  id: string;
  jobId: string;
  totalAmount: number;
  status: string;
  milestones: any[];
}

interface EscrowContextType {
  escrows: EscrowState[];
  loading: boolean;
  refreshEscrows: () => Promise<void>;
}

const EscrowContext = createContext<EscrowContextType>({
  escrows: [],
  loading: true,
  refreshEscrows: async () => {},
});

export function EscrowProvider({ children }: { children: ReactNode }) {
  const { address, isConnected, role } = useIdentity();
  const [escrows, setEscrows] = useState<EscrowState[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshEscrows = async () => {
    if (!isConnected || !address) {
      setEscrows([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/escrow/list?role=${role}`, {
        headers: { "x-wallet-address": address },
      });
      if (res.ok) {
        const data = await res.json();
        setEscrows(data.escrows || []);
      }
    } catch (err) {
      console.error("Failed to fetch escrows", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshEscrows();
  }, [address, isConnected, role]);

  return (
    <EscrowContext.Provider value={{ escrows, loading, refreshEscrows }}>
      {children}
    </EscrowContext.Provider>
  );
}

export function useEscrow() {
  return useContext(EscrowContext);
}
