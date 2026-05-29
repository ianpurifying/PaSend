# PaSend

![PaSend Logo](/public/logo.png)

PaSend is a programmable trust and payment infrastructure built for the **Build In! Payments Hackathon**. It acts as a dual-engine Web3 platform bridging the gap between B2B/Freelance Escrow and AI-driven M2M (Machine-to-Machine) micropayments.

Powered by the **Morph Hoodi Testnet**, PaSend ensures verifiable work, instant settlement, and native integration for agentic AI economies.

---

## 📖 Table of Contents

- [System Overview](#-system-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Local Setup & Installation](#-local-setup--installation)
- [Environment Variables](#-environment-variables)
- [How It Works](#-how-it-works)
- [API Usage](#-api-usage)
- [Hackathon Tracks](#-hackathon-tracks)
- [License](#-license)

---

## 🌐 System Overview

Payments today are broken for both humans and machines. Freelancers face delayed payrolls and high cross-border fees, while AI agents lack a native money layer to pay for micro-services.

**PaSend solves both:**

1. **The Human Layer (Escrow + Payroll):** A borderless B2B escrow system where clients lock funds in smart contracts. Freelancers get paid instantly upon task completion and validation.
2. **The Machine Layer (x402 Micropayments):** A seamless protocol allowing AI agents to self-fund and autonomously pay micro-fees for real-time APIs (e.g., grammar checking, SEO analysis, image sourcing) on-chain.

---

## ✨ Key Features

- **Decentralized Escrow:** Trustless locking and releasing of funds for freelance jobs.
- **x402 Agentic Payments:** The underlying protocol that lets AI pay for services sequentially using Ethers `NonceManager` to prevent on-chain collisions.
- **AI-Assisted Validation:** Uses LLMs (Gemini primary / Groq fallback) to validate freelance work submissions before payout.
- **Real-Time Streaming:** Server-Sent Events (SSE) provide live UI updates for agent activity and blockchain transaction status.
- **Gas-Optimized Settlement:** Exponential backoff and automatic gas-bumping for congested network periods during x402 settlements.

---

## 🛠 Tech Stack

- **Frontend:** Next.js React, Tailwind CSS, Framer Motion
- **Backend:** Next.js API Routes (Serverless Node.js)
- **Blockchain:** Ethers.js v6, Morph Hoodi Testnet (Chain ID 2910)
- **Database:** Firebase (Firestore) for off-chain state synchronization
- **AI Integration:** Google Gemini, Groq

---

## 📋 Prerequisites

Before running the project locally, ensure you have the following installed:

- Node.js (v18+)
- npm, yarn, or pnpm
- A Firebase Project (with Firestore enabled)
- A Web3 Wallet (e.g., MetaMask) configured for the Morph Hoodi Testnet.

---

## 🚀 Local Setup & Installation

**1. Clone the repository:**

```bash
git clone https://github.com/ianpurifying/PaSend.git
cd pasend/pasend-app
```

**2. Install dependencies:**

```bash
npm install
```

**3. Set up Environment Variables:**
Copy the example environment file (if available) or create a new one:

```bash
cp .env.example .env.local
```

_(Fill in the required variables as described in the [Environment Variables](#-environment-variables) section below)._

**4. Run the development server:**

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

---

## 🔐 Environment Variables

You need to configure `.env.local` with the following critical variables:

### AI Providers

- `GEMINI_API_KEY`: Your Google Gemini API Key.
- `GROQ_API_KEY`: Your Groq API Key (used as a fallback orchestrator).

### Blockchain & x402 System

- `AGENT_PRIVATE_KEY`: Private key for the server-side wallet executing x402 micropayments.
- `RECIPIENT_ADDRESS`: The wallet receiving micro-service fees.
- `MORPH_USDC_ADDRESS`: USDC token address on Morph Hoodi.
- `PASEND_REGISTRY_ADDRESS`: The deployed PaSend Smart Contract registry address.

### Firebase Configuration

- `FIREBASE_PROJECT_ID`: Your Firebase project ID.
- `FIREBASE_CLIENT_EMAIL`: Firebase Service account email.
- `FIREBASE_PRIVATE_KEY`: Firebase Service account private key (Must include `-----BEGIN PRIVATE KEY-----`).

### Public Configurations

- `NEXT_PUBLIC_MORPH_EXPLORER`: `https://explorer-hoodi.morph.network`
- `NEXT_PUBLIC_MORPH_CHAIN_ID`: `2910`

---

## 🔄 How It Works

### The B2B / Freelancer Workflow

1. **Client Posts a Job:** Client connects their wallet, creates a job, and deposits funds into the PaSend Escrow smart contract.
2. **Freelancer Applies:** Freelancer accepts the job terms.
3. **Submission & AI Validation:** Freelancer submits proof of work. The PaSend AI agent analyzes the submission.
4. **x402 Micropayments:** During validation, the AI agent autonomously pays micro-fees on-chain for required tools (Grammar checking, SEO audits, etc.).
5. **Release & Settlement:** The client reviews the AI report and releases the escrow. The freelancer receives funds directly to their wallet.

---

## 🔌 API Usage

PaSend exposes several internal API routes for orchestration and blockchain interactions.

### `POST /api/agent/run`

Executes the AI agent and initiates the x402 payment sequence.

- **Body:** `{ "task": "string", "sessionId": "string" }`
- **Response:** Initiates an SSE stream, returning the final generated draft, service results, and transaction hashes upon completion.

### `GET /api/agent/stream`

Server-Sent Events (SSE) endpoint to listen to real-time agent statuses and blockchain events.

- **Query:** `?sessionId=string`

### `POST /api/escrow/release`

Releases locked funds from the smart contract to the freelancer.

- **Body:** `{ "jobId": "string" }`
- **Headers:** `x-wallet-address`

---

## 🏆 Hackathon Tracks

PaSend was built specifically for the **Build In! Payments Hackathon**, natively targeting two primary tracks:

1. **Payroll + B2B:** Programmable payroll and escrow system for freelancers and SMEs.
2. **x402 Agentic Payments:** The underlying automated money layer for our AI validator.

---

## 📄 License

This project is licensed under the MIT License.
