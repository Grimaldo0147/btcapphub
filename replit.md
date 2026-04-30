# BTCAppHub

## Overview

React + Vite Bitcoin app directory. Standalone single-package project at the root.

Pages:
- **Homepage** (`/`) — Hero, features section, and latest apps grid
- **Apps page** (`/apps`) — Searchable/filterable directory of all BTC apps
- **Submit page** (`/submit`) — Form to submit new apps

## Stack

- **Node.js**: 24
- **Package manager**: pnpm
- **Framework**: React 19 + Vite 7
- **Routing**: wouter (and react-router-dom available)
- **Styling**: Tailwind CSS v4
- **UI primitives**: Radix UI + shadcn-style components
- **Data**: Supabase (`@supabase/supabase-js`)
- **TypeScript**: 5.x

## Structure

```text
.
├── index.html              # Vite entry HTML
├── public/                 # Static assets (incl. opengraph.jpg)
├── src/
│   ├── main.tsx            # React entry
│   ├── App.tsx             # Root component / routes
│   ├── pages/              # Page components (Home, Apps, SingleApp, Submit, Admin)
│   ├── components/         # Shared UI + feature components (incl. ui/ shadcn)
│   ├── hooks/              # React hooks
│   ├── lib/                # Utilities (incl. supabase client)
│   ├── data/               # Static data sources
│   ├── utils/              # Misc helpers
│   ├── types.ts            # Shared types
│   └── index.css           # Tailwind entry
├── components.json         # shadcn-ui config
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Scripts

- `pnpm install` — install dependencies
- `pnpm dev` — start Vite dev server (uses `PORT` env if set, defaults to 5173)
- `pnpm build` — production build to `dist/public/`
- `pnpm serve` — preview the production build
- `pnpm typecheck` — `tsc --noEmit`

## Environment variables

- `PORT` (optional) — port for `dev` / `serve` (default `5173`)
- `BASE_PATH` (optional) — Vite `base` (default `/`)
