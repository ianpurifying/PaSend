import { Wallet, NonceManager } from "ethers";
import { getMorphProvider } from "./provider";

// Singleton agent wallet — server-side only
let _wallet: Wallet | null = null;

export function getAgentWallet(): Wallet {
  if (!_wallet) {
    const privateKey = process.env.AGENT_PRIVATE_KEY;
    if (!privateKey) {
      throw new Error("AGENT_PRIVATE_KEY environment variable is not set");
    }
    _wallet = new Wallet(privateKey, getMorphProvider());
  }
  return _wallet;
}

export function getAgentAddress(): string {
  return getAgentWallet().address;
}

let _nonceManager: NonceManager | null = null;

export function getAgentSigner(): NonceManager {
  if (!_nonceManager) {
    _nonceManager = new NonceManager(getAgentWallet());
  }
  return _nonceManager;
}
