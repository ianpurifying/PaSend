import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
  console.log("Starting PaSendEscrow deployment...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance));

  const PaSendEscrow = await ethers.getContractFactory("PaSendEscrow");
  const escrow = await PaSendEscrow.deploy();
  await escrow.waitForDeployment();
  const escrowAddress = await escrow.getAddress();

  console.log("PaSendEscrow deployed to:", escrowAddress);

  // Write deployment info to frontend
  const artifactPath = path.join(__dirname, "../artifacts/contracts/PaSendEscrow.sol/PaSendEscrow.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));
  
  const configContent = `
export const PaSendEscrowAddress = "${escrowAddress}";

export const PaSendEscrowABI = ${JSON.stringify(artifact.abi, null, 2)};
`;

  const configPath = path.join(__dirname, "../../src/contracts/PaSendEscrowConfig.ts");
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.writeFileSync(configPath, configContent);

  console.log(`Configuration written to ${configPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
