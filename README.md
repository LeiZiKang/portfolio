<div align="center">

# Levi Lei — Portfolio & Multi-Profile Hub

**Zero-build, trilingual (`EN / FR / 中`) static personal portfolio, theme engine, and cross-platform profile hub hosted on GitHub Pages.**

**English** · [简体中文](README.zh-CN.md)

[![Live Site](https://img.shields.io/badge/Live_Site-leizikang.github.io%2Fportfolio-C2410C?style=flat-square)](https://leizikang.github.io/portfolio/)
[![Languages](https://img.shields.io/badge/i18n-EN_%2F_FR_%2F_%E4%B8%AD-151413?style=flat-square)](https://leizikang.github.io/portfolio/)
[![Zero Build](https://img.shields.io/badge/Stack-Zero--Build_HTML%2FCSS%2FJS-15803D?style=flat-square)](#architecture)

<br>

<a href="https://leizikang.github.io/portfolio/">
  <img src="assets/og.jpg" alt="Levi Lei Portfolio Billboard Preview" width="760">
</a>

</div>

---

## Highlights

- **Warm Editorial Static Site** — Sunlit warm-paper light mode (`#F6F4EF`) and warm-obsidian dark mode (`#0C0C0B`), full `EN / FR / 中` localization, zero bundlers, zero runtime frameworks.
- **Interactive Apple Apps Stage (`01 · Shipped Software`)** — Platform filter (`All` / `macOS` / `iOS & watchOS`) and sticky live preview for 8 shipped Apple apps, driven from `apps.json`.
- **52-Week Daily Build Heatmap (`02 · Daily Activity`)** — Standard 52-week GitHub-style grid (`53 × 7`, `activity.json`) with hover tooltips, pinned day inspector, and winter cracked-ice cubes on heavy push days.
- **Scannable Editorial Cards (`03`–`05`)** — Structured cards for commercial iOS / full-stack delivery, earlier iOS roles, engineering write-ups, and open-source / AI developer tools with dedicated app & vector squircle icons (`assets/icons/oss/`).
- **Owner-Controlled Theme System (`themes/registry.json`)** — Separates the freestyle top billboard (`banners/<slug>.html`) from the stable editorial page (subtle light/dark tokens + optional WebGL seasonal atmosphere in `scripts/seasonal.js`). Visitors always see the published `activeTheme`; switch atomically via CLI (`scripts/sync-theme.mjs`).
- **Unified Multi-Profile Hub (`profiles/`)** — Shared `profiles/identity.json` and 3-axis project taxonomy (`profiles/taxonomy.json`) syncing `portfolio`, `github` (Bento SVG cards + README), `wallet` (`.pkpass` business card deck), `blog` JSON payload, `x`, and `linkedin`.

## Architecture

```text
├── index.html                  # Semantic trilingual skeleton (0-request inlined banner & heatmap)
├── styles/main.css             # Warm paper / obsidian design tokens, cards & responsive layout
├── themes/registry.json        # Owner/agent-controlled activeTheme, banners & token overrides
├── banners/<slug>.html         # Freestyle swappable top billboard blocks
├── apps.json                   # Public catalog of shipped apps & open-source tools
├── activity.json               # 52-week trilingual daily build log
├── assets/                     # Screenshots, app icons, OSS icons, cracked-ice SVGs, OG image
├── profiles/
│   ├── identity.json           # Shared public bio, links, contact & stack
│   ├── taxonomy.json           # 3-axis project taxonomy (tier × kind × distribution + domain)
│   └── {github,portfolio,wallet,blog,x,linkedin}/
└── scripts/                    # Zero-dependency Node.js sync & verification scripts
```

## Common Commands

```bash
# Inspect or switch the active site theme (stamps index.html, themes-data.js & inlines banner)
node scripts/sync-theme.mjs --list
node scripts/sync-theme.mjs --theme=christmas   # or editorial | newyear

# Sync 52-week daily build heatmap (activity.json -> index.html)
node scripts/sync-activity.mjs

# Re-render 1200×630 Open Graph preview from the active top billboard
node scripts/sync-og.mjs

# Multi-platform profile hub (status, diff, local sync, GitHub profile push)
node scripts/profiles.mjs status
node scripts/profiles.mjs taxonomy
node scripts/profiles.mjs sync --target=all
node scripts/profiles.mjs sync --target=linkedin
# Optional local handoff. May notify a workspace. Never edits LinkedIn.
node scripts/profiles.mjs sync --target=linkedin --bridge
node scripts/profiles.mjs sync --target=github --push

# Full integrity, JS syntax, 100% EN/FR/ZH i18n, theme & privacy firewall check
node scripts/check.mjs
```

### Local Preview

```bash
python3 -m http.server 8080
# Open http://127.0.0.1:8080/
# Dev preview params: ?theme=editorial|christmas|newyear  ?banner=<slug>  ?lang=en|fr|zh
```
