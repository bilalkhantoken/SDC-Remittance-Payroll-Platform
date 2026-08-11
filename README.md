# PayArc

PayArc is a stablecoin-powered cross-border payments demo that lets users send money from the UAE (AED) to recipients across Pakistan, India, the Philippines, Egypt, Nigeria, and Bangladesh — settling in seconds on the Arc blockchain via Circle's stablecoin infrastructure instead of the 3–5 day correspondent banking delay.

## Circle Products Used

- **USDC** — The regulated, dollar-backed stablecoin used as the settlement currency for every transfer.
- **Circle Wallets** — Custodial wallets that hold user balances and manage AED deposits and USDC minting.
- **CCTP (Cross-Chain Transfer Protocol) with Bridge Kit** — Burns USDC on the source chain and mints it on the destination chain natively, with no wrapped assets or liquidity fragmentation.
- **Circle Gateway** — Off-ramp infrastructure that converts USDC to local fiat and routes payouts to recipient banks and wallets globally.

## Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling and dev server
- **Tailwind CSS** for styling
- **React Router** (HashRouter) for client-side routing
- **Lucide React** for icons
- **Framer Motion** (via CSS animations) for micro-interactions

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build
```

The app runs entirely in the browser with mock data — no backend or API keys required. Start at the landing page, complete the onboarding flow (name, email, KYC, wallet creation), then try sending money or running payroll from the dashboard.
