# BTCAppHub

> Discover, verify, and register Bitcoin & Stacks ecosystem apps — on-chain and off.

BTCAppHub is an open-source app discovery platform for the Bitcoin/Stacks ecosystem. Builders submit apps for community review, earn verified badges, and optionally anchor their app's identity permanently on the Stacks blockchain via a Clarity smart contract.

---

## Features

- **App Discovery** — Browse and filter Bitcoin/Stacks ecosystem apps by category
- **Verified Badges** — Moderator-approved verification system
- **Trust Score** — Community-driven scoring based on audit status, risk level, and on-chain data
- **Community Reviews** — Users rate and review apps
- **Builder Profiles** — Public profiles for ecosystem builders
- **On-chain Registry** — Register app ownership via the `btcapphub-registry` Clarity contract on Stacks
- **Wallet Connect** — Leather & Xverse wallet support via `@stacks/connect`
- **Admin Panel** — Submission review, verification, and featured app management
- **Favorites** — Save apps locally
- **Click Tracking** — Anonymous engagement analytics

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite 5 |
| Styling | Tailwind CSS v4 |
| Routing | React Router v6 |
| Backend / DB | Supabase (PostgreSQL + RLS) |
| Wallet | @stacks/connect v8 |
| Smart Contract | Clarity v2 (Stacks blockchain) |
| Contract Dev | Clarinet 2.x |
| Package Manager | pnpm (monorepo) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 9+
- A Supabase project
- (Optional) Clarinet CLI for contract development

### Install

```bash
git clone https://github.com/YOUR_USERNAME/btcapphub.git
cd btcapphub
pnpm install
```

### Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/public key |
| `VITE_REGISTRY_CONTRACT_ADDRESS` | Deployer STX address for the registry contract |
| `VITE_REGISTRY_CONTRACT_NAME` | Contract name (default: `btcapphub-registry`) |
| `VITE_STACKS_NETWORK` | `testnet` or `mainnet` (default: `testnet`) |

### Run

```bash
pnpm dev
```

### Build

```bash
pnpm build
```

---

## Smart Contract

The `btcapphub-registry` Clarity contract lives in `btcapphub-contracts/`.

### Contract Functions

| Function | Access | Description |
|---|---|---|
| `register-app` | Public | Register a new app on-chain |
| `update-app` | Builder only | Update app metadata |
| `verify-app` | Contract owner | Mark an app as verified |
| `set-featured` | Contract owner | Toggle featured status |
| `get-app` | Read-only | Fetch app data by slug |
| `is-verified` | Read-only | Check verification status |

### Deployed Contract (Testnet)

```
ST2Z06N05H0TXDFW9WMZTQBSVAW42YKFGVZWAK3NT.btcapphub-registry
```

[View on Hiro Explorer →](https://explorer.hiro.so/address/ST2Z06N05H0TXDFW9WMZTQBSVAW42YKFGVZWAK3NT?chain=testnet)

### Local Contract Development

```bash
cd btcapphub-contracts
clarinet check          # Validate contract syntax
clarinet test           # Run Vitest unit tests
clarinet console        # Interactive Clarity REPL
```

### Deploy to Testnet

```bash
cd btcapphub-contracts
# 1. Add your mnemonic to settings/Testnet.toml (gitignored)
clarinet deployments generate --testnet --low-cost
clarinet deployments apply --testnet
```

---

## Project Structure

```
btcapphub/
├── src/
│   ├── components/        # Shared UI components
│   ├── context/           # WalletContext (Stacks wallet state)
│   ├── lib/               # supabase, stacksConfig, stacksContract, helpers
│   └── pages/             # Home, SingleApp, Submit, Admin, BuilderProfile, …
├── btcapphub-contracts/
│   ├── contracts/         # btcapphub-registry.clar
│   ├── tests/             # Clarinet/Vitest contract tests
│   └── settings/          # Network config (Testnet.toml gitignored)
├── public/                # Static assets
├── .env.example           # Environment variable template
└── vite.config.ts
```

---

## Submit Flow

1. **Submit for Review** — Fill out the form; submission goes to Supabase with `status: "pending"` for moderator approval.
2. **Register On-chain** *(optional)* — Connect a Stacks wallet (Leather or Xverse) and call `register-app` on the deployed Clarity contract. The transaction ID is saved to your submission record.

---

## Contributing

Pull requests are welcome. For major changes, open an issue first.

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push and open a PR

---

## License

MIT
