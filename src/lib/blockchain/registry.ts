import { Contract } from "ethers";
import { getMorphProvider } from "./provider";
import { getAgentSigner } from "./wallet";
import { MORPH_CONFIG } from "@/lib/x402/constants";

const REGISTRY_ABI = [
  "function setBudget(uint256 _budget) external",
  "function recordPayment(address _service, uint256 _amount, string calldata _serviceType) external",
  "function getPaymentHistory(address _agent) external view returns (tuple(address agent, address service, uint256 amount, string serviceType, uint256 timestamp)[])",
  "function getRemainingBudget(address _agent) external view returns (uint256)",
  "function agentBudgets(address) external view returns (uint256)",
  "function agentTotalSpent(address) external view returns (uint256)",
  "event PaymentRecorded(address indexed agent, address indexed service, uint256 amount, string serviceType)",
  "event BudgetSet(address indexed agent, uint256 budget)",
];

function getRegistryContract(writable = false): Contract {
  const address = MORPH_CONFIG.registryAddress;
  if (!address) {
    throw new Error("PASEND_REGISTRY_ADDRESS not set");
  }
  const signerOrProvider = writable ? getAgentSigner() : getMorphProvider();
  return new Contract(address, REGISTRY_ABI, signerOrProvider);
}

export async function setBudget(budget: bigint): Promise<string> {
  const registry = getRegistryContract(true);
  const tx = await registry.setBudget(budget);
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function recordPayment(
  serviceAddress: string,
  amount: bigint,
  serviceType: string
): Promise<string> {
  const registry = getRegistryContract(true);
  const tx = await registry.recordPayment(serviceAddress, amount, serviceType);
  const receipt = await tx.wait();
  return receipt.hash;
}

export interface OnChainPayment {
  agent: string;
  service: string;
  amount: bigint;
  serviceType: string;
  timestamp: bigint;
}

export async function getPaymentHistory(
  agentAddress: string
): Promise<OnChainPayment[]> {
  const registry = getRegistryContract(false);
  const payments = await registry.getPaymentHistory(agentAddress);
  return payments.map((p: OnChainPayment) => ({
    agent: p.agent,
    service: p.service,
    amount: p.amount,
    serviceType: p.serviceType,
    timestamp: p.timestamp,
  }));
}

export async function getRemainingBudget(agentAddress: string): Promise<bigint> {
  const registry = getRegistryContract(false);
  return registry.getRemainingBudget(agentAddress);
}
