# MoneyTrack – Expense Tracker

A polished, local-first personal finance dashboard for tracking income, expenses, budgets, and spending trends. Everything is stored in the browser with `localStorage` — no accounts, servers, or uploads.

![MoneyTrack dashboard](https://img.shields.io/badge/MoneyTrack-Personal%20Finance-10b981)

## Features

- **Dashboard** — all-time balance, monthly income and expenses, remaining budget, six-month cash-flow chart, category donut, recent transactions, and month-at-a-glance stats.
- **Transactions** — add, edit, and delete income or expenses with a title, amount, category, date, and notes. Search by title, filter by type, category, and date range, sort by newest/oldest/highest/lowest, and page through results.
- **Budgets** — set an overall monthly limit plus per-category limits for any month. Progress bars show spending against limits, with near-limit and over-budget warnings and daily remaining spend.
- **Reports** — switch between monthly and yearly reports, navigate periods, review income vs. expenses (with a net-savings line for yearly views), inspect category analysis, and drill into any month from the summary table.
- **Categories** — separate expense and income categories. Defaults are always available; custom categories can be created with a name, color, and icon, and deleted only when unused.
- **Settings** — light/dark theme, currency selection (PHP by default, with 12 supported currencies), load or clear sample data, and a guarded "clear all data" action.
- **Responsive design** — a fixed sidebar on desktop, a slide-out navigation drawer on mobile, and layouts tailored for tablet and phone screens.
- **Persistence** — theme, currency, transactions, budgets, and categories survive reloads in the same browser.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 8](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/) (CSS-first theme, semantic light/dark tokens)
- [React Router 7](https://reactrouter.com/)
- [Recharts 3](https://recharts.org/)
- [Lucide React](https://lucide.dev/) icons
- [Oxlint](https://oxc.rs/docs/guide/usage/linter) for linting

## Getting started

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

The first visit seeds a realistic set of sample transactions and a demo budget for the current month. Sample records are flagged as demo data and can be removed from **Settings → Data & privacy** without touching your own records.

### Scripts

| Command             | Description                                |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Start the Vite development server          |
| `npm run build`     | Type-check and build for production        |
| `npm run preview`   | Preview the production build locally       |
| `npm run typecheck` | Run the TypeScript compiler                |
| `npm run lint`      | Lint the project with Oxlint               |

## Data & privacy

MoneyTrack has no backend. All finance data is serialized under the `moneytrack.data.v1` key in `localStorage`, and the theme is applied before React renders to prevent a flash of the wrong theme. Clearing browser storage removes all records. Default categories and your currency/theme preferences are preserved when using the app's "Clear all data" action.

## Project structure

```
src/
├─ components/       # Reusable UI, charts, layout, and feature components
├─ constants/        # Currency, category, icon, and app metadata
├─ context/          # Finance, toast, and UI providers
├─ data/             # Default categories and deterministic demo data
├─ hooks/            # useFinance, useToast, useUI, useChartTheme
├─ lib/              # Date, finance math, formatting, storage helpers
├─ pages/            # Dashboard, Transactions, Budgets, Reports, Categories, Settings
├─ types/            # Shared TypeScript domain types
├─ App.tsx           # Providers, router, and lazy-loaded routes
└─ index.css         # Tailwind theme tokens and component styles
```

## Notes

- Currency changes affect formatting only; existing amounts are not converted.
- Default categories cannot be deleted. Custom categories are blocked from deletion while any transaction still references them.
- Demo data is generated deterministically relative to the current date, covering the last six months.
