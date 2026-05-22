import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log(
    "Account balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address)),
    "ETH"
  );

  // ── 1. Deploy TestUSDC ────────────────────────────────────────
  console.log("\n--- Deploying TestUSDC ---");
  const TestUSDC = await ethers.getContractFactory("TestUSDC");
  const testUSDC = await TestUSDC.deploy();
  await testUSDC.waitForDeployment();
  const usdcAddress = await testUSDC.getAddress();
  console.log("TestUSDC deployed to:", usdcAddress);

  // ── 2. Deploy PaSendRegistry ──────────────────────────────────
  console.log("\n--- Deploying PaSendRegistry ---");
  const PaSendRegistry = await ethers.getContractFactory("PaSendRegistry");
  const registry = await PaSendRegistry.deploy();
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log("PaSendRegistry deployed to:", registryAddress);

  // ── 3. Mint test USDC ─────────────────────────────────────────
  const testAddress =
    process.env.TEST_MINT_ADDRESS || deployer.address;
  const mintAmount = ethers.parseUnits("1000", 6); // 1000 USDC (6 decimals)

  console.log(`\nMinting 1000 USDC to ${testAddress}...`);
  const mintTx = await testUSDC.mint(testAddress, mintAmount);
  await mintTx.wait();
  console.log("Minted successfully!");

  // ── 4. Save addresses to JSON ─────────────────────────────────
  const addresses = {
    TestUSDC: usdcAddress,
    PaSendRegistry: registryAddress,
    network: "morphHoodi",
    chainId: 2910,
    deployedAt: new Date().toISOString(),
    deployer: deployer.address,
  };

  // Save to contracts directory
  const contractsOutputPath = path.join(__dirname, "..", "deployed-addresses.json");
  fs.writeFileSync(contractsOutputPath, JSON.stringify(addresses, null, 2));
  console.log(`\nAddresses saved to ${contractsOutputPath}`);

  // Also save to frontend src for easy import
  const frontendOutputPath = path.join(
    __dirname,
    "..",
    "..",
    "src",
    "contracts",
    "deployed-addresses.json"
  );

  // Create directory if it doesn't exist
  const frontendDir = path.dirname(frontendOutputPath);
  if (!fs.existsSync(frontendDir)) {
    fs.mkdirSync(frontendDir, { recursive: true });
  }

  fs.writeFileSync(frontendOutputPath, JSON.stringify(addresses, null, 2));
  console.log(`Addresses also saved to ${frontendOutputPath}`);

  // ── Summary ───────────────────────────────────────────────────
  console.log("\n══════════════════════════════════════════");
  console.log("  Deployment Summary");
  console.log("══════════════════════════════════════════");
  console.log(`  TestUSDC:        ${usdcAddress}`);
  console.log(`  PaSendRegistry:  ${registryAddress}`);
  console.log(`  Network:         Morph Hoodi Testnet`);
  console.log(`  Chain ID:        2910`);
  console.log("══════════════════════════════════════════\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
