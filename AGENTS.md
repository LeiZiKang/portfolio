# Portfolio — AGENTS.md

Zero-build static personal portfolio hosted on GitHub Pages (`https://leizikang.github.io/portfolio/`).

## Structure

- `index.html` — Semantic page skeleton (EN / FR / ZH via `data-en` / `data-fr` / `data-zh`).
- `styles/main.css` — Design tokens (warm paper light mode + warm obsidian dark mode) and layout styles.
- `profiles/identity.json` — Shared public identity (name, role, availability, contact, social handles, links, experience, writing, stack) driving all platforms.
- `profiles/taxonomy.json` — Canonical 3-axis orthogonal project taxonomy (`tier` × `kind` × `distribution`, plus `domain`), enforced across `apps.json` by `scripts/check.mjs`.
- `profiles/<platform>/` — Per-platform profile folders (`github/`, `portfolio/`, `wallet/`, `blog/`, `x/`, `linkedin/`), each owning its own `config.json`, `render.mjs`, and platform-specific `assets/`.
- `scripts/profiles.mjs` — Unified Multi-Profile Hub CLI (`status`, `diff`, `preview`, `sync --target=... [--push] [--bridge]`).
- `scripts/apps-data.js` — Auto-generated from `apps.json` via `node scripts/profiles.mjs sync --target=portfolio` (or `node scripts/sync-profile.mjs`). Do not hand-edit.
- `scripts/app.js` — Theme toggle, `EN / FR / 中` switcher, interactive app preview stage, and pluggable top banner loader.
- `themes/registry.json` — Owner & 24/7 Agent-controlled theme registry pairing a freestyle top billboard block (`banners/<slug>.html`) with subtle, layout-preserving site tokens and optional seasonal effects. Visitors always see `activeTheme` (no visitor theme picker, no browser-date auto-switching); switch via `node scripts/sync-theme.mjs --theme=<id>` (dev preview via `?theme=<id>`).
- `scripts/seasonal.js` — Seasonal / holiday atmosphere effects driven strictly by `themes/registry.json`'s `activeTheme` (`christmas`: procedural WebGL winter storm, neon sign, refractive ice, velvet/shearling hat, botanical fir tree, circular snow shovel & physically split cracked ice-cube heatmap; `newyear`: gold confetti/fireworks + year badge; dev preview via `?theme=christmas|newyear|editorial` or `?season=off`).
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
# 1. Check cross-platform profile health & live GitHub README / Pinned Repos drift
node scripts/profiles.mjs status

# 1b. Inspect full 3-axis project taxonomy (tier × kind × distribution)
node scripts/profiles.mjs taxonomy

# 2. Diff desired profiles/github layout against live github.com/LeiZiKang
node scripts/profiles.mjs diff

# 3. Preview opt-in social copy packs (X / LinkedIn) & Blog JSON payload (written to tmp/profiles/)
node scripts/profiles.mjs preview --target=x,linkedin,blog

# 4. Sync local targets (Portfolio + local GitHub preview + Wallet + Blog export + X/LinkedIn copy packs)
node scripts/profiles.mjs sync --target=all
node scripts/profiles.mjs sync --target=linkedin
# Optional local handoff after rendering. May notify a connected workspace.
node scripts/profiles.mjs sync --target=linkedin --bridge

# 5. Push GitHub Profile (README + Bento SVG cards + dashed dividers) atomically
node scripts/profiles.mjs sync --target=github --push

# 6. Inspect or switch the owner/agent-controlled active site theme (stamps index.html + themes-data.js + inlines banner)
node scripts/sync-theme.mjs --list [--json]
node scripts/sync-theme.mjs --theme=christmas   # or editorial | newyear | <future-theme>
node scripts/sync-banner.mjs                    # or --banner=<slug>

# 7. Whenever the active top banner changes, re-render assets/og.jpg & bump ?v=N
node scripts/sync-og.mjs

# 8. Sync activity.json -> <!-- ACTIVITY_FEED:START/END --> in index.html
node scripts/sync-activity.mjs

# 9. Verify structure, JS syntax, all 6 platform profiles, char limits, activity schema, privacy firewall & 100% EN/FR/ZH coverage
node scripts/check.mjs
```

## Public Repo Boundary

- This repository is **public**. Never commit `.agent-memory/`, `.agents/`, personal planning notes, local paths, or private credentials.
