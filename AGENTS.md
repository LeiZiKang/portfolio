# Portfolio — AGENTS.md

Zero-build static personal portfolio hosted on GitHub Pages (`https://leizikang.github.io/portfolio/`).

## Structure

- `index.html` — Semantic page skeleton (EN / FR / ZH via `data-en` / `data-fr` / `data-zh`).
- `styles/main.css` — Design tokens (warm paper light mode + warm obsidian dark mode) and layout styles.
- `scripts/apps-data.js` — Auto-generated from `apps.json` via `node scripts/sync-profile.mjs`. Do not hand-edit.
- `scripts/app.js` — Theme toggle, `EN / FR / 中` switcher, interactive app preview stage, and pluggable top banner loader.
- `scripts/seasonal.js` — Auto date-triggered holiday effects (`christmas`: Dec 1–28 procedural WebGL winter storm, neon sign, refractive ice, velvet/shearling hat, botanical fir tree & circular snow shovel; `newyear`: Dec 29–Jan 5 gold confetti/fireworks + year badge; preview via `?season=christmas|newyear|off`).
- `activity.json` — Structured trilingual (`EN / FR / ZH`) 26-week daily build heatmap log, synced inline into `#activity` via `node scripts/sync-activity.mjs`.
- `banners/<slug>.html` — Swappable top ad banners. Active banner is controlled by `#top-banner-slot[data-active]` in `index.html` and previewable via `?banner=<slug>`.
- `apps.json` — Derived public catalog of shipped apps & open-source tools.
- `assets/og.jpg` — 1200×630 Open Graph preview image, mirrored from the active top ad banner.

## Editorial & Localization Conventions

- **Languages**: Full `EN / FR / 中` support across the page and `apps.json`.
- **Keep English-only where stylistic**:
  - The main editorial serif tagline (`Building quiet, reliable software for Apple platforms and the web.`) stays in English across all languages.
  - Top ad banner stylistic/poster copy (billboard headlines, stamps, badges, slogans, fine print) stays in English; only functional/factual elements (subtitle, proof bullets, `Copy`, `Blog`) follow the active language.
- **Availability**: Global remote & on-site (`UTC+8`).
- **NDA boundary**: Client work is described without client names, proprietary code, designs, or screenshots.

## Standard Commands

```bash
# 1. Sync apps.json -> scripts/apps-data.js & OSS_GRID in index.html
node scripts/sync-profile.mjs

# 2. Switch or sync the active top ad banner inline (0-request first paint)
node scripts/sync-banner.mjs            # or --banner=<slug>

# 3. Whenever the active top banner changes, re-render assets/og.jpg & bump ?v=N
node scripts/sync-og.mjs

# 4. Sync activity.json -> <!-- ACTIVITY_FEED:START/END --> in index.html
node scripts/sync-activity.mjs

# 5. Rebuild & sign Apple Wallet business card (levi.pkpass + levi.vcf -> tmp/wallet-site/)
node scripts/build-wallet-pass.mjs

# 6. Verify structure, JS syntax, active banner, activity schema, privacy firewall & 100% EN/FR/ZH coverage
node scripts/check.mjs
```

## Public Repo Boundary

- This repository is **public**. Never commit `.agent-memory/`, `.agents/`, personal planning notes, local paths, or private credentials.
