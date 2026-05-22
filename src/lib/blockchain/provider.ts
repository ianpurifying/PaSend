import { JsonRpcProvider } from "ethers";
import { MORPH_CONFIG } from "@/lib/x402/constants";

// Singleton provider for Morph Hoodi Testnet
let _provider: JsonRpcProvider | null = null;

export function getMorphProvider(): JsonRpcProvider {
  if (!_provider) {
    _provider = new JsonRpcProvider(MORPH_CONFIG.rpc, {
      chainId: MORPH_CONFIG.chainId,
      name: MORPH_CONFIG.name,
    });
  }
  return _provider;
}
