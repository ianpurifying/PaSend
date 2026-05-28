"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { ethers, JsonRpcProvider, Wallet as EthersWallet } from "ethers";
import {
  DEMO_WALLETS,
  MORPH_HOODI_TESTNET,
  type DemoWallet,
} from "@/lib/blockchain/demoWallets";
import WalletSelectionModal from "@/components/ui/WalletSelectionModal";
import MetaMaskModal from "@/components/ui/MetaMaskModal";

export type UserRole = "client" | "freelancer" | "guest";

interface IdentityState {
  address: string | null;
  role: UserRole;
  isConnected: boolean;
  sessionId: string;
  connect: () => Promise<void>;
  disconnect: () => void;
  setRole: (role: UserRole) => void;
  /** JSON-RPC provider for read-only operations */
  provider: JsonRpcProvider | null;
  /** Ethers Wallet signer for write operations (signing tx) */
  signer: EthersWallet | null;
  /** The currently selected demo wallet (null when disconnected) */
  demoWallet: DemoWallet | null;
}

const IdentityContext = createContext<IdentityState | null>(null);

function generateSessionId(): string {
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const STORAGE_KEY = "pasend_identity";
const WALLET_STORAGE_KEY = "pasend_demo_wallet";

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole>("guest");
  const [sessionId, setSessionId] = useState<string>("");
  const [mounted, setMounted] = useState(false);

  // Demo wallet state
  const [selectedWallet, setSelectedWallet] = useState<DemoWallet | null>(null);
  const [rpcProvider, setRpcProvider] = useState<JsonRpcProvider | null>(null);
  const [signer, setSigner] = useState<EthersWallet | null>(null);

  // Modal state
  const [showWalletSelection, setShowWalletSelection] = useState(false);
  const [showMetaMask, setShowMetaMask] = useState(false);

  const address = selectedWallet?.address || null;
  const isConnected = !!selectedWallet;

  // ── Initialize provider (singleton) ──
  useEffect(() => {
    const provider = new JsonRpcProvider(MORPH_HOODI_TESTNET.rpcUrl, {
      chainId: MORPH_HOODI_TESTNET.chainId,
      name: MORPH_HOODI_TESTNET.name,
    });
    setRpcProvider(provider);
  }, []);

  // ── Restore session from localStorage ──
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setRoleState(parsed.role || "guest");
        setSessionId(parsed.sessionId || generateSessionId());
      } else {
        const newSession = generateSessionId();
        setSessionId(newSession);
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ sessionId: newSession, role: "guest" })
        );
      }

      // Restore demo wallet (auto-reconnect)
      const savedWalletAddr = localStorage.getItem(WALLET_STORAGE_KEY);
      if (savedWalletAddr) {
        const wallet = DEMO_WALLETS.find(
          (w) => w.address.toLowerCase() === savedWalletAddr.toLowerCase()
        );
        if (wallet) {
          setSelectedWallet(wallet);
        }
      }
    } catch {
      setSessionId(generateSessionId());
    }
    setMounted(true);
  }, []);

  // ── Persist identity to localStorage ──
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ role, sessionId })
      );
    } catch {
      // localStorage unavailable
    }
  }, [role, sessionId, mounted]);

  // ── Create signer when wallet or provider changes ──
  useEffect(() => {
    if (selectedWallet && rpcProvider) {
      try {
        const walletSigner = new EthersWallet(
          selectedWallet.privateKey,
          rpcProvider
        );
        setSigner(walletSigner);
      } catch (err) {
        console.error("Failed to create wallet signer:", err);
        setSigner(null);
      }
    } else {
      setSigner(null);
    }
  }, [selectedWallet, rpcProvider]);

  // ── Role auto-promotion/demotion ──
  useEffect(() => {
    if (isConnected && role === "guest") {
      setRoleState("freelancer");
    } else if (!isConnected && role !== "guest") {
      setRoleState("guest");
    }
  }, [isConnected, role]);

  // ── Connect: opens the wallet selection modal ──
  const connect = useCallback(async () => {
    setShowWalletSelection(true);
  }, []);

  // ── Handle MetaMask selection from wallet picker ──
  const handleSelectMetaMask = useCallback(() => {
    setShowWalletSelection(false);
    // Small delay for smooth transition between modals
    setTimeout(() => setShowMetaMask(true), 150);
  }, []);

  // ── Handle demo wallet connected from MetaMask modal ──
  const handleMetaMaskConnect = useCallback((wallet: DemoWallet) => {
    setSelectedWallet(wallet);
    setShowMetaMask(false);

    // Persist for auto-reconnect
    try {
      localStorage.setItem(WALLET_STORAGE_KEY, wallet.address);
    } catch {
      // ignore
    }
  }, []);

  // ── Disconnect ──
  const disconnect = useCallback(() => {
    setSelectedWallet(null);
    setSigner(null);

    try {
      localStorage.removeItem(WALLET_STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }

    setSessionId(generateSessionId());
    setRoleState("guest");
  }, []);

  const setRole = useCallback((newRole: UserRole) => {
    setRoleState(newRole);
  }, []);

  return (
    <IdentityContext.Provider
      value={{
        address,
        role,
        isConnected,
        sessionId,
        connect,
        disconnect,
        setRole,
        provider: rpcProvider,
        signer,
        demoWallet: selectedWallet,
      }}
    >
      {children}

      {/* Wallet connection modals — rendered at the provider level */}
      <WalletSelectionModal
        isOpen={showWalletSelection}
        onClose={() => setShowWalletSelection(false)}
        onSelectMetaMask={handleSelectMetaMask}
      />
      <MetaMaskModal
        isOpen={showMetaMask}
        onClose={() => setShowMetaMask(false)}
        onConnect={handleMetaMaskConnect}
      />
    </IdentityContext.Provider>
  );
}

export function useIdentity(): IdentityState {
  const context = useContext(IdentityContext);
  if (!context) {
    throw new Error("useIdentity must be used within an IdentityProvider");
  }
  return context;
}
