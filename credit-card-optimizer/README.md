# Credit Card Optimizer

A personal finance tool for tracking credit card rewards, optimizing spend across categories, and getting AI-powered travel hacking advice. Built with Next.js 16 and Claude AI.

## Features

- **Dashboard** — Portfolio overview: total points value, annual fees, transfer partner count, top spending categories with best card suggestions
- **Card Finder** — Tune monthly spending sliders and preferences to see every card ranked by net annual value, with reward breakdowns and welcome bonus info
- **My Wallet** — Add your cards, track live points balances, see estimated dollar value at current CPP rates
- **Benefits Tracker** — Mark annual credits and perks as used/unused with a running progress bar showing unclaimed value
- **Optimize** — See exactly which card to use for each spending category, per-card performance breakdown, and gap analysis highlighting cards that would improve your portfolio
- **Travel Hacks AI** — Streaming Claude chat that knows your wallet and spending profile; covers sweet spots, transfer partner strategies, booking tips, and redemption rates

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- [React 19](https://react.dev)
- [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) (base-ui components)
- [Zustand v5](https://zustand-demo.pmnd.rs) with localStorage persistence
- [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-python) (`@anthropic-ai/sdk`) for streaming AI responses
- [Lucide React](https://lucide.dev) for icons

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Create a `.env.local` file in the project root:

```bash
ANTHROPIC_API_KEY=your_api_key_here
```

The Travel Hacks AI feature requires this key. All other features (Card Finder, Wallet, Benefits, Optimize) work without it.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
credit-card-optimizer/
├── app/
│   ├── page.tsx                    # Dashboard
│   ├── card-finder/page.tsx        # Card recommendations
│   ├── my-wallet/page.tsx          # Wallet management
│   ├── benefits/page.tsx           # Benefits tracker
│   ├── optimize/page.tsx           # Spend optimization
│   ├── travel-hacks/page.tsx       # AI chat
│   └── api/travel-hacks/route.ts   # Claude streaming endpoint
├── components/ui/                  # shadcn/ui components
├── data/
│   ├── cards.json                  # 15 credit cards with full reward rates
│   ├── redemption-values.json      # CPP ranges per points currency
│   └── transfer-partners.json      # Transfer partner sweet spots
└── lib/
    ├── store.ts                    # Zustand wallet store (persisted)
    ├── types.ts                    # TypeScript interfaces
    ├── recommendation-engine.ts    # Card scoring and ranking
    ├── point-calculator.ts         # CPP math and formatting
    └── claude.ts                   # Claude AI streaming helper
```

## Cards Included

15 cards across 5 issuers covering the major rewards programs:

| Issuer | Cards |
|--------|-------|
| Chase | Sapphire Reserve, Sapphire Preferred, Freedom Unlimited, Freedom Flex, Ink Business Preferred |
| Amex | Platinum, Gold, Blue Cash Preferred, Blue Cash Everyday |
| Citi | Double Cash, Strata Premier |
| Capital One | Venture X, Venture, SavorOne |
| Discover | it Cash Back |

## How Scoring Works

Each card is scored against your monthly spending profile using the formula:

```
annual_rewards_value = Σ (monthly_spend[category] × reward_rate × 12 × point_value_cpp / 100)
net_value = annual_rewards_value - annual_fee
```

Point values (`point_value_cpp`) reflect typical transfer partner redemptions, not cash back rates — so Chase UR is valued at 1.5¢, Amex MR at 2.0¢, etc.

## Deploying

The easiest way to deploy is [Vercel](https://vercel.com). Add `ANTHROPIC_API_KEY` as an environment variable in your project settings.

```bash
vercel deploy
```
