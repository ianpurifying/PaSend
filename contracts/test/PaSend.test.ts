import { expect } from "chai";
import { ethers } from "hardhat";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("PaSend Contracts", function () {
  // ═══════════════════════════════════════════════════════════
  //  TestUSDC
  // ═══════════════════════════════════════════════════════════
  describe("TestUSDC", function () {
    let usdc: any;
    let owner: SignerWithAddress;
    let alice: SignerWithAddress;
    let bob: SignerWithAddress;

    beforeEach(async function () {
      [owner, alice, bob] = await ethers.getSigners();
      const TestUSDC = await ethers.getContractFactory("TestUSDC");
      usdc = await TestUSDC.deploy();
      await usdc.waitForDeployment();
    });

    it("should have correct name, symbol, and decimals", async function () {
      expect(await usdc.name()).to.equal("Test USDC");
      expect(await usdc.symbol()).to.equal("USDC");
      expect(await usdc.decimals()).to.equal(6);
    });

    it("should allow anyone to mint tokens", async function () {
      const amount = ethers.parseUnits("1000", 6);
      await usdc.mint(alice.address, amount);
      expect(await usdc.balanceOf(alice.address)).to.equal(amount);
    });

    it("should allow standard transfers", async function () {
      const amount = ethers.parseUnits("500", 6);
      await usdc.mint(alice.address, amount);

      await usdc.connect(alice).transfer(bob.address, amount);
      expect(await usdc.balanceOf(bob.address)).to.equal(amount);
      expect(await usdc.balanceOf(alice.address)).to.equal(0);
    });

    it("should support transferWithAuthorization (EIP-3009)", async function () {
      const amount = ethers.parseUnits("100", 6);
      await usdc.mint(alice.address, amount);

      const validAfter = 0; // valid immediately
      const validBefore = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const nonce = ethers.hexlify(ethers.randomBytes(32));

      // Build EIP-712 domain
      const chainId = (await ethers.provider.getNetwork()).chainId;
      const contractAddress = await usdc.getAddress();

      const domain = {
        name: "Test USDC",
        version: "1",
        chainId: chainId,
        verifyingContract: contractAddress,
      };

      const types = {
        TransferWithAuthorization: [
          { name: "from", type: "address" },
          { name: "to", type: "address" },
          { name: "value", type: "uint256" },
          { name: "validAfter", type: "uint256" },
          { name: "validBefore", type: "uint256" },
          { name: "nonce", type: "bytes32" },
        ],
      };

      const message = {
        from: alice.address,
        to: bob.address,
        value: amount,
        validAfter: validAfter,
        validBefore: validBefore,
        nonce: nonce,
      };

      // Alice signs the authorization off-chain
      const signature = await alice.signTypedData(domain, types, message);
      const { v, r, s } = ethers.Signature.from(signature);

      // Anyone can submit the signed authorization
      await usdc.transferWithAuthorization(
        alice.address,
        bob.address,
        amount,
        validAfter,
        validBefore,
        nonce,
        v,
        r,
        s
      );

      expect(await usdc.balanceOf(bob.address)).to.equal(amount);
      expect(await usdc.balanceOf(alice.address)).to.equal(0);
    });

    it("should reject replayed authorizations", async function () {
      const amount = ethers.parseUnits("50", 6);
      await usdc.mint(alice.address, ethers.parseUnits("200", 6));

      const validAfter = 0;
      const validBefore = Math.floor(Date.now() / 1000) + 3600;
      const nonce = ethers.hexlify(ethers.randomBytes(32));

      const chainId = (await ethers.provider.getNetwork()).chainId;
      const contractAddress = await usdc.getAddress();

      const domain = {
        name: "Test USDC",
        version: "1",
        chainId: chainId,
        verifyingContract: contractAddress,
      };

      const types = {
        TransferWithAuthorization: [
          { name: "from", type: "address" },
          { name: "to", type: "address" },
          { name: "value", type: "uint256" },
          { name: "validAfter", type: "uint256" },
          { name: "validBefore", type: "uint256" },
          { name: "nonce", type: "bytes32" },
        ],
      };

      const message = {
        from: alice.address,
        to: bob.address,
        value: amount,
        validAfter,
        validBefore,
        nonce,
      };

      const signature = await alice.signTypedData(domain, types, message);
      const { v, r, s } = ethers.Signature.from(signature);

      // First call succeeds
      await usdc.transferWithAuthorization(
        alice.address,
        bob.address,
        amount,
        validAfter,
        validBefore,
        nonce,
        v,
        r,
        s
      );

      // Second call with same nonce should fail
      await expect(
        usdc.transferWithAuthorization(
          alice.address,
          bob.address,
          amount,
          validAfter,
          validBefore,
          nonce,
          v,
          r,
          s
        )
      ).to.be.revertedWithCustomError(usdc, "AuthorizationAlreadyUsed");
    });

    it("should reject expired authorizations", async function () {
      const amount = ethers.parseUnits("50", 6);
      await usdc.mint(alice.address, amount);

      const validAfter = 0;
      const validBefore = 1; // already expired (timestamp 1)
      const nonce = ethers.hexlify(ethers.randomBytes(32));

      const chainId = (await ethers.provider.getNetwork()).chainId;
      const contractAddress = await usdc.getAddress();

      const domain = {
        name: "Test USDC",
        version: "1",
        chainId: chainId,
        verifyingContract: contractAddress,
      };

      const types = {
        TransferWithAuthorization: [
          { name: "from", type: "address" },
          { name: "to", type: "address" },
          { name: "value", type: "uint256" },
          { name: "validAfter", type: "uint256" },
          { name: "validBefore", type: "uint256" },
          { name: "nonce", type: "bytes32" },
        ],
      };

      const message = {
        from: alice.address,
        to: bob.address,
        value: amount,
        validAfter,
        validBefore,
        nonce,
      };

      const signature = await alice.signTypedData(domain, types, message);
      const { v, r, s } = ethers.Signature.from(signature);

      await expect(
        usdc.transferWithAuthorization(
          alice.address,
          bob.address,
          amount,
          validAfter,
          validBefore,
          nonce,
          v,
          r,
          s
        )
      ).to.be.revertedWithCustomError(usdc, "AuthorizationExpired");
    });
  });

  // ═══════════════════════════════════════════════════════════
  //  PaSendRegistry
  // ═══════════════════════════════════════════════════════════
  describe("PaSendRegistry", function () {
    let registry: any;
    let agent: SignerWithAddress;
    let service: SignerWithAddress;

    beforeEach(async function () {
      [agent, service] = await ethers.getSigners();
      const PaSendRegistry = await ethers.getContractFactory("PaSendRegistry");
      registry = await PaSendRegistry.deploy();
      await registry.waitForDeployment();
    });

    it("should set a budget", async function () {
      const budget = ethers.parseUnits("500", 6);
      await expect(registry.connect(agent).setBudget(budget))
        .to.emit(registry, "BudgetSet")
        .withArgs(agent.address, budget);

      expect(await registry.agentBudgets(agent.address)).to.equal(budget);
    });

    it("should reject zero budget", async function () {
      await expect(
        registry.connect(agent).setBudget(0)
      ).to.be.revertedWithCustomError(registry, "ZeroBudget");
    });

    it("should record a payment", async function () {
      const amount = ethers.parseUnits("10", 6);

      await expect(
        registry
          .connect(agent)
          .recordPayment(service.address, amount, "grammar_check")
      )
        .to.emit(registry, "PaymentRecorded")
        .withArgs(agent.address, service.address, amount, "grammar_check");

      const history = await registry.getPaymentHistory(agent.address);
      expect(history.length).to.equal(1);
      expect(history[0].serviceType).to.equal("grammar_check");
      expect(history[0].amount).to.equal(amount);
    });

    it("should reject payment to zero address", async function () {
      await expect(
        registry
          .connect(agent)
          .recordPayment(ethers.ZeroAddress, 100, "test")
      ).to.be.revertedWithCustomError(registry, "ZeroAddress");
    });

    it("should reject zero amount payment", async function () {
      await expect(
        registry
          .connect(agent)
          .recordPayment(service.address, 0, "test")
      ).to.be.revertedWithCustomError(registry, "ZeroAmount");
    });

    it("should enforce budget limits", async function () {
      const budget = ethers.parseUnits("100", 6);
      await registry.connect(agent).setBudget(budget);

      // Record a payment within budget
      const amount1 = ethers.parseUnits("60", 6);
      await registry
        .connect(agent)
        .recordPayment(service.address, amount1, "seo_analysis");

      // Try to exceed budget
      const amount2 = ethers.parseUnits("50", 6);
      await expect(
        registry
          .connect(agent)
          .recordPayment(service.address, amount2, "stock_image")
      ).to.be.revertedWithCustomError(registry, "BudgetExceeded");
    });

    it("should return correct remaining budget", async function () {
      const budget = ethers.parseUnits("100", 6);
      await registry.connect(agent).setBudget(budget);

      const amount = ethers.parseUnits("30", 6);
      await registry
        .connect(agent)
        .recordPayment(service.address, amount, "grammar_check");

      const remaining = await registry.getRemainingBudget(agent.address);
      expect(remaining).to.equal(ethers.parseUnits("70", 6));
    });

    it("should return max uint256 when no budget is set", async function () {
      const remaining = await registry.getRemainingBudget(agent.address);
      expect(remaining).to.equal(ethers.MaxUint256);
    });

    it("should allow unlimited spending when no budget is set", async function () {
      const amount = ethers.parseUnits("999999", 6);
      await registry
        .connect(agent)
        .recordPayment(service.address, amount, "grammar_check");

      expect(await registry.agentTotalSpent(agent.address)).to.equal(amount);
    });

    it("should track payment count correctly", async function () {
      await registry
        .connect(agent)
        .recordPayment(service.address, 100, "grammar_check");
      await registry
        .connect(agent)
        .recordPayment(service.address, 200, "seo_analysis");
      await registry
        .connect(agent)
        .recordPayment(service.address, 300, "stock_image");

      expect(await registry.getPaymentCount(agent.address)).to.equal(3);
    });
  });
});
