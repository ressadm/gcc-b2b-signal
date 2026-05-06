# GCC B2B Signal

**Executive decision intelligence for the GCC B2B digital infrastructure & AI market.**
Coverage: telecom / ICT, AI compute & data centers, hyperscalers, sovereign cloud, cyber, systems integrators, managed services, BPO/GBS, AI startups, regulation, geopolitics, M&A / JV, demand signals, and value migration across the five-layer stack.

This is a **static React + Vite + Tailwind + shadcn-style + Recharts** dashboard, designed for direct deployment to **GitHub Pages** (and S3 preview). All data is shipped as versioned JSON under `/data/current.json` with weekly snapshots in `/data/archive/<weekOf>.json`.

---

## Stack

| Layer       | Choice                                                                          |
| ----------- | ------------------------------------------------------------------------------- |
| Framework   | React 18 + Vite 5 (static SPA)                                                  |
| Routing     | Wouter with `useHashLocation` (works under any GitHub Pages subpath)            |
| Styling     | Tailwind CSS 3 + custom design tokens (deep navy + amber accent)                |
| UI          | shadcn-style primitives, lucide-react icons, custom inline SVG mark             |
| Data viz    | Recharts (Area / Bar / etc.) and a hand-rolled SVG partnership graph            |
| Validation  | Zod schemas in `shared/schema.ts`                                               |
| Persistence | Static JSON in `client/public/data/` — no server runtime required               |

---

## Pages

| Route               | Page              | Purpose                                                              |
| ------------------- | ----------------- | -------------------------------------------------------------------- |
| `#/`                | Executive Brief   | Headline, KPIs, top signals, risks/opportunities, demand pulse strip |
| `#/pipeline`        | Signal Pipeline   | Filterable signal list with detail panel and full scoring breakdown  |
| `#/demand`          | Demand Pulse      | Trailing index, by-layer and by-country breakdowns, themes           |
| `#/value-stack`     | Value Stack       | Five-layer share + value-migration flow narrative                    |
| `#/deals`           | M&A / JV Watch    | Transaction log with type, status, value, rationale                  |
| `#/partnerships`    | Partnership Graph | Interactive (deterministic) graph + edge table, layer-filterable     |
| `#/watchlist`       | Player Watchlist  | Tier S–C strategic players ranked by momentum                        |
| `#/rejected`        | Rejected Log      | Discipline log of rejected candidates and their rejection reason     |
| `#/agent-os`        | Agent OS          | Methodology: lens, value stack, scoring, rejection, escalation, cadence |
| `#/settings`        | Settings & Refresh | Snapshot version, source quality, calibration, reload, download     |

---

## Data model

All companion objects are typed in [`shared/schema.ts`](shared/schema.ts) and validated via Zod. The top-level snapshot is `SignalSnapshot`, and contains:

- `topSignals[]` · published, scored signals (the unit of intelligence)
- `rejectedSignals[]` · discipline log
- `demandPulse` · composite demand temperature index
- `deals[]` · M&A, JV, investment, partnership transactions
- `partnership` · `{ nodes[], edges[] }` for the partnership mesh
- `watchlist[]` · tiered strategic players (S/A/B/C)
- `valueMigration` · per-layer share + flow narrative
- `sourceQuality` · what the OS reads, by tier
- `calibration` · ingest / publish / rejection / hit-rate metrics
- `executiveBrief` · headline + bullets + risks + opportunities

The schema is versioned via `schemaVersion`. Bump the integer when shape changes.

---

## Local development

```bash
npm install
npm run dev          # Vite dev server, hot reload
npm run build        # Static bundle into dist/public
npm run preview      # Preview the built bundle locally
npm run refresh:weekly  # Run the weekly refresh stub (see below)
```

The dev server serves the snapshot from `client/public/data/current.json` directly.

---

## Weekly refresh

Run by `scripts/refresh-weekly.mjs`. The current implementation is a **stub** that:

1. Reads the existing `client/public/data/current.json`.
2. Sanity-checks structural integrity (required keys, schema version, non-empty signals).
3. Snapshots the current file to `client/public/data/archive/<weekOf>.json`.
4. Stamps `generatedAt` to "now" and `weekOf` to "this Monday (UTC)".
5. Writes the new `current.json`.

```bash
node scripts/refresh-weekly.mjs           # write
node scripts/refresh-weekly.mjs --dry-run # log intended actions
```

### What the scheduled task will do later

The OS is designed for the parent agent to plug a research pipeline into the same script, replacing the seed data with live findings. The replacement step will:

1. Fetch fresh GCC B2B intelligence (Tier-1 press, regulator publications, Tadawul / ADX / DFM filings, earnings calls, conference proceedings, primary research).
2. Dedupe, score per the methodology in `#/agent-os`, and apply the rejection rules.
3. Recompute `demandPulse`, `valueMigration`, `sourceQuality`, `calibration`.
4. Regenerate `executiveBrief` (5 bullets, risks, opportunities) deterministically from the published signal set.
5. Run `scripts/refresh-weekly.mjs` to archive + stamp + write.

---

## GitHub Pages deployment

The Vite config uses `base: "./"` so the same bundle works at any subpath (root, `/gcc-b2b-signal/`, etc.).

### Option A · GitHub Actions (recommended)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy GCC B2B Signal
on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist/public }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

In the repo, **Settings → Pages → Source = "GitHub Actions"**.

### Option B · `gh-pages` branch

```bash
npm run build
npx gh-pages -d dist/public
```

Then in GitHub: **Settings → Pages → Source = `gh-pages` branch / root**.

Hash-based routing (`#/`) means deep links survive page refresh on GitHub Pages without any server-side rewriting.

---

## S3 preview

`vite.config.ts` is configured for static output at `dist/public`. The bundle ships with relative asset URLs, so it can be uploaded straight to S3 / a Pplx preview.

---

## Visual identity

- Deep navy / slate base with **amber** (`hsl(38 92% 56%)`) as the single accent — strategic, sober, intelligence-grade.
- Source Serif 4 for select editorial moments, Inter as the workhorse, JetBrains Mono for tabular data.
- Five-stratum logo mark = the value stack; an amber signal beam pierces the layers and terminates in an escalation arrow.
- Dense, table-first executive layout. No gradients, no glass-morphism, no AI-aesthetic clichés.

---

## License

Internal / proprietary.
