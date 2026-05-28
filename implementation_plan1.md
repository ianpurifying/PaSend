# PaSend Redesign: Trust Infrastructure for Real-World Work

## Background & Context

The current PaSend is a working hackathon prototype — an "AI Payment Gateway for Filipino Freelancers" that lets an AI agent autonomously pay for grammar checking, SEO analysis, and stock images via x402 micropayments on Morph L2. It has:

- A **landing page** (dark theme, GSAP animations, Three.js showcase)
- A **dashboard** (white theme, agent task runner, transaction feed, cost breakdown)
- **Working x402 payment flow** (EIP-3009 signing → facilitator verification → Morph settlement)
- **Firebase backend** (Firestore for transactions, tasks, global stats)
- **AI agent** (Gemini API for content generation)
- **Smart contracts** (PaSendRegistry on Morph Hoodi testnet)

The redesign transforms this into **"Programmable Trust and Payment Infrastructure"** — an escrow-based marketplace for both physical and digital work, with AI-assisted validation, dispute resolution, and instant settlement.

> [!IMPORTANT]
> ### Core Philosophy Change
> **Before:** AI tools marketplace with micropayments  
> **After:** Verified Work → Verified Payment infrastructure  
> AI utilities become *work accelerators* (secondary), while **escrow + validation + settlement** becomes the core product.

## User Review Required

> [!WARNING]
> ### Breaking Changes
> - The landing page will be completely redesigned with new messaging and flow
> - The dashboard route `/dashboard` will be replaced by role-based dashboards at `/client` and `/freelancer`
> - The current "Run Agent Task" flow will be moved into the AI Utilities section (secondary feature)
> - Navigation structure changes entirely

> [!IMPORTANT]
> ### Key Design Decisions Needing Your Input
> 1. **Routing Strategy**: I plan to keep `/dashboard` as a redirect that detects your role (client vs freelancer) and sends you to the right view. Or would you prefer a unified dashboard with tab switching?
> 2. **Guest Identity**: For guest users browsing jobs, I'll generate a temporary session ID stored in localStorage. When they connect a wallet, the session migrates. Is this acceptable?
> 3. **Firebase Collections**: The existing `transactions`, `tasks`, and `stats` collections will be preserved. New collections (`jobs`, `escrow`, `disputes`, `proofs`, `users`) will be added alongside. No data migration needed.
> 4. **Smart Contracts**: The existing `PaSendRegistry` stays. A new `PaSendEscrow` contract needs to be deployed for milestone escrow. Should I write this contract now, or mock the escrow logic in Firebase first for faster iteration?

## Open Questions

> [!IMPORTANT]
> 1. **Deployment target**: Are you still deploying to Vercel? The escrow system will need server-side cron jobs for auto-release timers — Vercel's serverless functions have a 10s timeout (300s on Pro). Should I design around this limitation or plan for a different host?
> 2. **Real payments vs demo mode**: Should the job marketplace use real testnet USDC for escrow, or should I implement a simulated escrow first that logs to Firebase and can be swapped for on-chain later?
> 3. **AI Validation complexity**: For the MVP, should AI validation be simple (confidence scoring on proof submissions) or comprehensive (plagiarism detection, geolocation, before/after image comparison)?
> 4. **Mobile-first or Desktop-first**: The current app is desktop-first. The spec mentions "globally accessible" — should I prioritize mobile responsiveness in this phase?

---

## Proposed Changes

The redesign is organized into **6 phases**, each building on the previous. I recommend executing Phases 1–3 as the initial build, then 4–6 as follow-up iterations.

---

### Phase 1: Design System & Core Layout Overhaul

Complete visual redesign inspired by Linear/Stripe/Vercel. Replace the current dual-theme (dark landing + white dashboard) with a cohesive dark-mode-first design system.

#### [MODIFY] [globals.css](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/app/globals.css)
- Replace the entire design system with new CSS custom properties
- New color palette: deep navy backgrounds, subtle blue-green accents, warm neutrals for text
- Remove Apple-style light mode variables
- Add comprehensive spacing, radius, shadow, and typography tokens
- Add animation keyframes for escrow state transitions, pulse effects, slide-ins
- Add glassmorphism utility classes
- Add status color tokens (escrow-locked, escrow-released, disputed, completed)

#### [MODIFY] [layout.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/app/layout.tsx)
- Update metadata for new product positioning
- Add Outfit font alongside Inter
- Add a global `AppShell` wrapper with sidebar navigation for authenticated views
- Implement a context provider for wallet/identity state

#### [NEW] `src/contexts/IdentityContext.tsx`
- Progressive identity system: guest → wallet-connected → verified
- Stores wallet address, session token, role (client/freelancer/both)
- Persists to localStorage for guest sessions
- No login walls — identity is inferred from wallet connection

#### [NEW] `src/contexts/EscrowContext.tsx`
- Global state for active escrow contracts
- Real-time updates via SSE when escrow state changes

#### [MODIFY] [Nav.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/Nav.tsx)
- Redesign as a sleek top bar with:
  - PaSend wordmark (left)
  - Navigation links: Explore Jobs, AI Tools, How It Works (center)
  - Wallet connect button / identity pill (right)
- Glassmorphism backdrop
- Mobile hamburger menu

#### [NEW] `src/components/layout/Sidebar.tsx`
- Dashboard sidebar navigation (only shown on `/client/*` and `/freelancer/*` routes)
- Client items: Jobs, Escrow, Payments, Disputes, Settings
- Freelancer items: Find Work, Active Jobs, Payouts, AI Tools, Reputation, Settings
- Collapsible on mobile

#### [NEW] `src/components/layout/AppShell.tsx`
- Layout wrapper that conditionally shows sidebar vs landing nav
- Manages responsive breakpoints

#### [NEW] `src/components/ui/WalletButton.tsx`
- Wallet connect/disconnect button
- Shows truncated address when connected
- Dropdown with balance, role switch, disconnect

#### [MODIFY] [Button.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/ui/Button.tsx)
- Add new variants: `primary`, `secondary`, `ghost`, `danger`, `success`
- Add size variants: `sm`, `md`, `lg`
- Add loading state with spinner

#### [MODIFY] [Card.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/ui/Card.tsx)
- Redesign with glassmorphism variant
- Add header/body/footer composition
- Add interactive hover state

#### [NEW] `src/components/ui/Modal.tsx`
- Reusable modal with backdrop blur
- Slide-up animation on mobile, center on desktop

#### [NEW] `src/components/ui/StatusBadge.tsx`
- Color-coded badges for job/escrow/dispute states
- Animated pulse for active states

#### [NEW] `src/components/ui/Timeline.tsx`
- Vertical timeline component for escrow state progression
- Visual steps: Created → Funded → In Progress → Submitted → Review → Released

#### [NEW] `src/components/ui/Avatar.tsx`
- Wallet-based avatar (jazzicon/blockies style)
- Fallback to initials

#### [NEW] `src/components/ui/EmptyState.tsx`
- Reusable empty state with illustration, title, description, CTA

#### [NEW] `src/components/ui/Tabs.tsx`
- Tab navigation component for dashboard sub-views

#### [NEW] `src/components/ui/ProgressBar.tsx`
- Animated progress bar for escrow milestones

---

### Phase 2: Landing Page Redesign

Complete rewrite of the landing page to communicate "Trust Infrastructure" rather than "AI Payment Gateway."

#### [MODIFY] [page.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/app/page.tsx)
- Restructure sections for new narrative flow

#### [MODIFY] [HeroSection.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/landing/HeroSection.tsx)
- New headline: "Verified Work. Verified Payment." or "Trust Infrastructure for Real-World Work"
- Subheadline explaining escrow + AI validation + instant settlement
- Two CTAs: "Post a Job" and "Find Work" (no login required — goes to explore)
- Animated background showing escrow flow visualization (CSS-based, not Three.js)
- Remove video background reference

#### [MODIFY] [WalkthroughSection.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/landing/WalkthroughSection.tsx)
- Show the primary system flow visually:
  1. Post Job → 2. Escrow Funded → 3. Work Done → 4. Proof Submitted → 5. Auto-Validated → 6. Instant Payment
- Interactive step-by-step with animations

#### [MODIFY] [FeaturesSection.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/landing/FeaturesSection.tsx)
- New features:
  - Milestone Escrow
  - AI Validation Engine
  - Auto-Release Protection
  - 3-Level Dispute Resolution
  - x402 Micropayments (for AI tools)
  - Instant Settlement

#### [MODIFY] [BentoGrid.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/landing/BentoGrid.tsx)
- Showcase job types: Physical (plumbing, cleaning, delivery) + Digital (coding, design, writing)
- Show proof types: photos, code diffs, before/after, timestamps

#### [MODIFY] [PricingSection.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/landing/PricingSection.tsx)
- Replace AI tool pricing with platform fee structure
- Show: "0% for workers, small platform fee on escrow release"
- Compare to Upwork (20%), Fiverr (20%), traditional freelance (invoice chasing)

#### [DELETE] [ThreeShowcase.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/landing/ThreeShowcase.tsx)
- Remove Three.js dependency (heavy, adds loading time, not needed for trust messaging)
- Replace with a lightweight CSS-animated escrow flow visualization

#### [MODIFY] [Testimonials.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/landing/Testimonials.tsx)
- Rewrite for marketplace context (clients and freelancers)

#### [MODIFY] [FinalCTA.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/landing/FinalCTA.tsx)
- "Start building trust" messaging
- Dual CTAs: "I need work done" / "I'm looking for work"

#### [MODIFY] [PremiumFooter.tsx](file:///c:/Users/IAN/OneDrive/Desktop/PaSend/pasend-app/src/components/landing/PremiumFooter.tsx)
- Update links and messaging

---

### Phase 3: Job Marketplace & Escrow System

The core product — job posting, applications, escrow, and settlement.

#### [NEW] `src/app/explore/page.tsx`
- **Public job board** (no auth required)
- Filterable by: category (physical/digital), budget range, location, skills
- Card-based job listings with escrow status badges
- Search functionality
- "Post a Job" floating action button

#### [NEW] `src/app/explore/[jobId]/page.tsx`
- **Public job detail page**
- Shows: description, budget, milestones, required skills, escrow terms
- Apply button (triggers wallet connect if not connected)
- View applicants count (not details — that's client-only)

#### [NEW] `src/app/jobs/create/page.tsx`
- **Job creation form** (wallet required)
- Fields: title, description, category, budget, milestones, deadline, required proof types
- Milestone builder UI (add/remove milestones with % allocation)
- Escrow funding step at the end
- Preview before submission

#### [NEW] `src/app/jobs/[jobId]/page.tsx`
- **Job management page** (for job owner)
- View applicants, select freelancer
- Track escrow state
- Review submitted proofs
- Approve / Request Revision / Dispute actions

#### [NEW] `src/app/jobs/[jobId]/submit/page.tsx`
- **Proof submission page** (for assigned freelancer)
- Upload evidence: images, files, text, links
- Add notes/description
- Timestamp auto-captured
- Submit for review

---

#### [NEW] `src/components/jobs/JobCard.tsx`
- Compact job listing card for explore page
- Shows: title, budget, category badge, escrow status, deadline, applicant count

#### [NEW] `src/components/jobs/JobForm.tsx`
- Multi-step job creation form component
- Step 1: Details → Step 2: Milestones → Step 3: Requirements → Step 4: Fund Escrow

#### [NEW] `src/components/jobs/MilestoneBuilder.tsx`
- Visual milestone editor
- Drag/drop reorder
- Percentage allocation with validation (must sum to 100%)

#### [NEW] `src/components/jobs/ApplicantList.tsx`
- List of freelancer applications
- Wallet-based identity, reputation score, bid amount

#### [NEW] `src/components/jobs/ProofSubmission.tsx`
- File upload with drag-and-drop
- Image preview
- Text/link evidence fields

#### [NEW] `src/components/jobs/ProofReview.tsx`
- Client-side proof review interface
- Three big buttons: APPROVE ✓ | REVISION ↻ | DISPUTE ✕
- Side-by-side proof viewer

#### [NEW] `src/components/escrow/EscrowTimeline.tsx`
- Visual escrow state machine
- States: Unfunded → Funded → In Progress → Proof Submitted → Under Review → Released / Disputed
- Animated transitions between states

#### [NEW] `src/components/escrow/EscrowCard.tsx`
- Summary card showing escrow balance, milestone progress, time remaining

#### [NEW] `src/components/escrow/AutoReleaseTimer.tsx`
- Countdown timer for auto-release
- Visual urgency indicator as deadline approaches

---

#### API Routes (Backend)

#### [NEW] `src/app/api/jobs/route.ts`
- `GET` — List jobs (public, with filters)
- `POST` — Create job (wallet-authenticated)

#### [NEW] `src/app/api/jobs/[jobId]/route.ts`
- `GET` — Get job details
- `PATCH` — Update job (owner only)

#### [NEW] `src/app/api/jobs/[jobId]/apply/route.ts`
- `POST` — Submit application (freelancer)

#### [NEW] `src/app/api/jobs/[jobId]/select/route.ts`
- `POST` — Select freelancer (client)

#### [NEW] `src/app/api/jobs/[jobId]/proof/route.ts`
- `POST` — Submit proof (freelancer)
- `GET` — Get proof submissions

#### [NEW] `src/app/api/jobs/[jobId]/review/route.ts`
- `POST` — Client review action (approve/revision/dispute)

#### [NEW] `src/app/api/escrow/fund/route.ts`
- `POST` — Fund escrow for a job

#### [NEW] `src/app/api/escrow/release/route.ts`
- `POST` — Release escrow (after approval)

#### [NEW] `src/app/api/escrow/[jobId]/route.ts`
- `GET` — Get escrow state for a job

---

#### Firebase Collections

#### [NEW] `src/lib/firebase/jobs.ts`
- `jobs` collection: id, title, description, category, budget, milestones[], client (wallet), freelancer (wallet), status, createdAt, deadline, requiredProofTypes[], skills[]
- CRUD operations

#### [NEW] `src/lib/firebase/escrow.ts`
- `escrow` collection: id, jobId, totalAmount, milestones[], currentMilestone, status, fundedAt, autoReleaseDeadline
- State machine transitions

#### [NEW] `src/lib/firebase/proofs.ts`
- `proofs` collection: id, jobId, milestoneIndex, submittedBy, evidence[], timestamp, validationScore, status

#### [NEW] `src/lib/firebase/applications.ts`
- `applications` collection: id, jobId, freelancer (wallet), bid, coverLetter, status, appliedAt

---

### Phase 4: Dashboards (Client & Freelancer)

Role-based dashboard experiences.

#### [NEW] `src/app/client/page.tsx`
- **Client Dashboard**
- Overview: active jobs, pending reviews, escrow balances, total spent
- Quick actions: Post new job, Review submissions

#### [NEW] `src/app/client/jobs/page.tsx`
- List of client's posted jobs with status filters

#### [NEW] `src/app/client/escrow/page.tsx`
- All escrow accounts with balances and timelines

#### [NEW] `src/app/client/disputes/page.tsx`
- Active and resolved disputes

#### [NEW] `src/app/freelancer/page.tsx`
- **Freelancer Dashboard**
- Overview: active work, pending payouts, validation scores, reputation
- Quick actions: Find work, Submit proof, Use AI tools

#### [NEW] `src/app/freelancer/jobs/page.tsx`
- Active and completed jobs

#### [NEW] `src/app/freelancer/payouts/page.tsx`
- Payout history and pending releases

#### [NEW] `src/app/freelancer/tools/page.tsx`
- **AI Utilities** (migrated from current dashboard)
- The existing agent task runner moves here
- x402-powered grammar, SEO, image tools
- Pay-per-use with wallet

#### [NEW] `src/app/freelancer/reputation/page.tsx`
- Reputation score breakdown
- Completed jobs, on-time delivery rate, client ratings

---

#### Dashboard Components

#### [NEW] `src/components/dashboard/OverviewStats.tsx`
- Replaces current `StatsCards` with role-aware stats
- Client: Jobs posted, Escrow locked, Pending reviews, Total spent
- Freelancer: Active jobs, Earned, Validation score, Reputation

#### [NEW] `src/components/dashboard/ActiveJobs.tsx`
- Compact job list with progress indicators

#### [NEW] `src/components/dashboard/PendingReviews.tsx`
- List of proofs awaiting client review, with urgency indicators

#### [NEW] `src/components/dashboard/PayoutTimeline.tsx`
- Visual timeline of upcoming and past payouts

#### [NEW] `src/components/dashboard/ReputationScore.tsx`
- Circular progress visualization for reputation
- Breakdown by category

---

### Phase 5: Validation & Dispute Systems

#### [NEW] `src/lib/validation/engine.ts`
- AI-assisted validation engine
- Checks: timestamp validity, proof completeness, image analysis, text quality
- Returns confidence score (0–100)
- Uses Gemini API for intelligent assessment

#### [NEW] `src/lib/validation/rules.ts`
- Validation rule definitions per job category
- Physical jobs: require images, location data, timestamps
- Digital jobs: require deliverables, code diffs, previews

#### [NEW] `src/app/api/validation/run/route.ts`
- `POST` — Run validation on submitted proof
- Returns confidence score and flag details

#### [NEW] `src/app/api/disputes/route.ts`
- `POST` — Open a dispute
- `GET` — List disputes

#### [NEW] `src/app/api/disputes/[disputeId]/route.ts`
- `GET` — Dispute details
- `PATCH` — Update dispute (moderator action)

#### [NEW] `src/app/api/disputes/[disputeId]/evidence/route.ts`
- `POST` — Submit additional evidence

#### [NEW] `src/lib/firebase/disputes.ts`
- `disputes` collection: id, jobId, initiatedBy, reason, level (1/2/3), evidence[], status, resolution, resolvedAt

#### [NEW] `src/components/disputes/DisputePanel.tsx`
- Dispute creation and tracking interface
- Evidence submission
- Resolution timeline

#### [NEW] `src/components/disputes/DisputeTimeline.tsx`
- Visual dispute progression: Level 1 (Auto) → Level 2 (Human) → Level 3 (Arbitration)

---

### Phase 6: Polish, Auto-Release & Advanced Features

#### [NEW] `src/app/api/cron/auto-release/route.ts`
- Cron endpoint that checks for expired review windows
- Auto-releases escrow if client is inactive past deadline
- Can be triggered by Vercel Cron or external scheduler

#### [NEW] `src/lib/escrow/auto-release.ts`
- Logic for auto-release timer
- Configurable per-job (default: 72 hours)
- Notification system before release

#### [NEW] `src/components/escrow/FundingFlow.tsx`
- Multi-step escrow funding wizard
- Wallet connection → Amount confirmation → Transaction signing → Confirmation

#### [MODIFY] Existing AI tools integration
- Move current `TaskPanel`, `AgentActivity`, `TransactionFeed`, `CostBreakdown` into freelancer tools section
- These become the "AI Utility Layer" — secondary feature
- Rename and restyle to fit new design system

#### [NEW] `src/lib/auth/wallet.ts`
- Wallet-based authentication utilities
- Message signing for identity verification
- Session token generation from wallet signature

---

## Architecture Diagram

```mermaid
graph TB
    subgraph "Public Layer (No Auth)"
        LP[Landing Page]
        EX[Explore Jobs]
        JD[Job Detail]
    end

    subgraph "Progressive Auth Layer"
        WC[Wallet Connect]
        GS[Guest Session]
    end

    subgraph "Client Dashboard"
        CD[Overview]
        CJ[My Jobs]
        CE[Escrow]
        CR[Reviews]
        CDP[Disputes]
    end

    subgraph "Freelancer Dashboard"
        FD[Overview]
        FJ[Active Work]
        FP[Payouts]
        FT[AI Tools]
        FR[Reputation]
    end

    subgraph "Core Infrastructure"
        ES["Escrow Engine<br/>(Firebase + Smart Contract)"]
        VE["Validation Engine<br/>(Gemini AI)"]
        DR["Dispute Resolution<br/>(3-Level Ladder)"]
        X4["x402 Payments<br/>(Morph L2)"]
    end

    subgraph "Data Layer"
        FB[Firebase Firestore]
        MC[Morph Blockchain]
    end

    LP --> EX
    EX --> JD
    JD -->|Apply| WC
    WC --> CD & FD

    CD --> CJ --> ES
    CE --> ES
    CR --> VE
    CDP --> DR

    FJ --> ES
    FP --> X4
    FT --> X4

    ES --> FB & MC
    VE --> FB
    DR --> FB
    X4 --> MC
```

---

## File Impact Summary

| Action | Count | Description |
|--------|-------|-------------|
| **NEW** | ~45 files | New pages, components, API routes, Firebase collections, contexts |
| **MODIFY** | ~15 files | Landing page components, design system, layout, existing UI components |
| **DELETE** | 1 file | ThreeShowcase.tsx (Three.js dependency removed) |
| **PRESERVE** | ~20 files | All x402, blockchain, Firebase core, SSE, AI, services libs |

### Dependencies to Add
- No new major dependencies needed — everything builds on existing Next.js + Firebase + ethers.js stack
- Remove: `three`, `@react-three/fiber`, `@react-three/drei` (saves ~500KB bundle)
- Keep: `framer-motion`, `gsap`, `lucide-react`, `ethers`, `firebase-admin`, `@google/generative-ai`

### Dependencies to Remove
```
@react-three/drei
@react-three/fiber  
three
```
These add significant bundle size (~500KB) for a single showcase section that will be replaced with a lightweight CSS animation.

---

## Verification Plan

### Automated Tests

1. **Build verification**: `npm run build` must pass with zero errors
2. **Lint check**: `npm run lint` must pass
3. **Route verification**: Every new page renders without crashes
4. **API route testing**: All new API endpoints return correct status codes
5. **Escrow state machine**: Unit test state transitions (unfunded → funded → in-progress → completed)

### Manual Verification

1. **Landing page**: Full scroll-through, all animations smooth, CTAs link correctly
2. **Job creation flow**: Create a job → fund escrow → complete full lifecycle
3. **Guest browsing**: Browse jobs, view details without connecting wallet
4. **Wallet connect**: Connect → identity persists → role selection works
5. **Escrow timeline**: Visual states update correctly through the lifecycle
6. **AI Tools**: Existing agent task runner still works in the freelancer tools section
7. **Responsive**: Test on mobile viewport (375px), tablet (768px), desktop (1440px)
8. **Performance**: Landing page loads in <3 seconds, dashboard in <2 seconds

### Browser Testing
- Chrome (primary)
- Firefox
- Safari (if available)
- Mobile Chrome

---

## Execution Order

I recommend building in this order for fastest time-to-value:

1. **Phase 1** — Design system + layout (foundation for everything)
2. **Phase 2** — Landing page (communicates new vision immediately)
3. **Phase 3** — Job marketplace + escrow (core product)
4. **Phase 4** — Dashboards (user experience)
5. **Phase 5** — Validation + disputes (trust infrastructure)
6. **Phase 6** — Auto-release + polish (production hardening)

Each phase is independently shippable. After Phase 3, you have a working product.
