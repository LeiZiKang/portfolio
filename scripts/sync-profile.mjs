#!/usr/bin/env node
/**
 * Unified Profile & Portfolio Sync
 *
 * Reads ./apps.json (derived from L0 master catalog) and syncs:
 *   1. ./index.html (APPS_DATA & OSS_GRID)
 *   2. github.com/LeiZiKang/LeiZiKang in ONE atomic commit:
 *      - assets/cards/<id>-{dark,light}.svg (self-contained Retina App Icon Bento Cards)
 *      - assets/divider-{dark,light}.svg (clean dashed section dividers)
 *      - README.md (borderless 4x2 Collection View + collapsible preview gallery + clear section dividers)
 *
 * Usage:
 *   node scripts/sync-profile.mjs
 *   node scripts/sync-profile.mjs --push-github-profile
 */

import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const catalogPath = resolve(rootDir, "apps.json");
const htmlPath = resolve(rootDir, "index.html");
const appsDataPath = resolve(rootDir, "scripts/apps-data.js");
const rawPortfolioBase = "https://raw.githubusercontent.com/LeiZiKang/portfolio/main";

const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
const pushGithubProfile = process.argv.includes("--push-github-profile");

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function replaceBlock(content, startMarker, endMarker, replacement) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Markers not found: ${startMarker} .. ${endMarker}`);
  }
  return (
    content.slice(0, startIdx + startMarker.length) +
    "\n" +
    replacement +
    "\n" +
    content.slice(endIdx)
  );
}

// 1. Sync Portfolio index.html
const portfolioApps = catalog.apps.map((app) => ({
  id: app.id,
  num: app.num,
  platforms: app.platforms,
  name: app.name,
  cat: app.cat,
  tag: app.tag,
  year: app.year,
  meta: app.meta,
  icon: app.icon,
  img: app.img,
  alt: app.alt,
  desc: app.desc,
  tech: app.tech,
  notes: app.notes,
  links: app.links,
}));

const ossHtml = catalog.ossTools
  .map((tool) => {
    const pts = tool.points
      .map(
        (p) =>
          `        <li data-en="${escapeHtml(p.en)}" data-fr="${escapeHtml(p.fr || p.en)}" data-zh="${escapeHtml(p.zh)}">${escapeHtml(p.en)}</li>`
      )
      .join("\n");
    return `    <article class="oss-item">
      <div class="oss-head">
        <h3><a href="${escapeHtml(tool.url)}" rel="noopener">${escapeHtml(tool.name)}</a></h3>
        <span class="oss-lang">${escapeHtml(tool.lang)}</span>
      </div>
      <p data-en="${escapeHtml(tool.desc.en)}" data-fr="${escapeHtml(tool.desc.fr || tool.desc.en)}" data-zh="${escapeHtml(tool.desc.zh)}">${escapeHtml(tool.desc.en)}</p>
      <ul class="oss-points">
${pts}
      </ul>
      <div class="oss-link"><a href="${escapeHtml(tool.url)}" rel="noopener">${escapeHtml(tool.displayUrl)}</a></div>
    </article>`;
  })
  .join("\n\n");

let appsDataJs = readFileSync(appsDataPath, "utf8");
appsDataJs = replaceBlock(
  appsDataJs,
  "// APPS_DATA:START",
  "// APPS_DATA:END",
  `var APPS_DATA = ${JSON.stringify(portfolioApps, null, 2)};`
);
writeFileSync(appsDataPath, appsDataJs, "utf8");

let html = readFileSync(htmlPath, "utf8");
html = replaceBlock(html, "<!-- OSS_GRID:START -->", "<!-- OSS_GRID:END -->", ossHtml);
writeFileSync(htmlPath, html, "utf8");
console.log(`Synced scripts/apps-data.js & index.html: ${portfolioApps.length} apps, ${catalog.ossTools.length} OSS tools.`);

// 2. Build self-contained Dark/Light Apple Bento Card SVGs + Dashed Section Dividers
const SHORT_SUBS = {
  linger: "Metal HDR desktop lyrics",
  sugarwatt: "Smart charger telemetry",
  moontide: "Cycle & Watch companion",
  voltyn: "Apple Silicon power",
  glasswitch: "Default browser switcher",
  "codex-viewer": "Codex / Claude log GUI",
  mindnotes: "Floating Markdown notes",
  "utc-time-looker": "Instant UTC converter",
};

function makeCardSvg(app, theme) {
  const isDark = theme === "dark";
  const bg = isDark ? "#161b22" : "#ffffff";
  const bgGradEnd = isDark ? "#131820" : "#f6f8fa";
  const border = isDark ? "#30363d" : "#d0d7de";
  const titleColor = isDark ? "#f0f6fc" : "#1f2328";
  const subColor = isDark ? "#8b949e" : "#656d76";
  const pillBg = isDark ? "#21262d" : "#f3f4f6";
  const pillBorder = isDark ? "#30363d" : "#d8dee4";
  const pillText = isDark ? "#c9d1d9" : "#424a53";
  const accentPillBg = isDark ? "rgba(56,139,253,0.16)" : "rgba(9,105,218,0.09)";
  const accentPillBorder = isDark ? "rgba(88,166,255,0.35)" : "rgba(9,105,218,0.28)";
  const accentPillText = isDark ? "#79c0ff" : "#0969da";

  const iconB64 = readFileSync(resolve(rootDir, app.icon)).toString("base64");
  const shortName = app.name.en
    .replace(" – Quick Capture", "")
    .replace("Codex Session Viewer", "Codex Viewer");
  const isMultiOrIOS = (app.platforms || []).some((p) => p === "iOS" || p === "watchOS");
  const platText = (app.platforms || []).join(" · ");
  const sub = SHORT_SUBS[app.id] || app.profileSummary.slice(0, 26);

  const pillW = Math.min(172, Math.max(58, platText.length * 6.4 + 18));
  const pillX = (200 - pillW) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="172" viewBox="0 0 200 172" role="img" aria-label="${escapeHtml(app.name.en)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${bgGradEnd}"/>
    </linearGradient>
  </defs>
  <rect x="0.75" y="0.75" width="198.5" height="170.5" rx="16" fill="url(#bg)" stroke="${border}" stroke-width="1.2"/>
  <image href="data:image/png;base64,${iconB64}" x="66" y="16" width="68" height="68"/>
  <text x="100" y="106" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14.5" font-weight="650" fill="${titleColor}">${escapeHtml(shortName)}</text>
  <text x="100" y="125" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11" fill="${subColor}">${escapeHtml(sub)}</text>
  <rect x="${pillX.toFixed(1)}" y="138" width="${pillW.toFixed(1)}" height="20" rx="10" fill="${isMultiOrIOS ? accentPillBg : pillBg}" stroke="${isMultiOrIOS ? accentPillBorder : pillBorder}" stroke-width="0.9"/>
  <text x="100" y="151.5" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace" font-size="10" font-weight="500" fill="${isMultiOrIOS ? accentPillText : pillText}">${escapeHtml(platText)}</text>
</svg>\n`;
}

function makeDividerSvg(theme) {
  const stroke = theme === "dark" ? "#30363d" : "#d0d7de";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="12" viewBox="0 0 840 12" role="presentation">
  <line x1="0" y1="6" x2="840" y2="6" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="5 5"/>
</svg>\n`;
}

const DIVIDER_MD = `<p align="center">\n  <picture>\n    <source media="(prefers-color-scheme: dark)" srcset="assets/divider-dark.svg">\n    <source media="(prefers-color-scheme: light)" srcset="assets/divider-light.svg">\n    <img src="assets/divider-dark.svg" width="100%" alt="">\n  </picture>\n</p>`;

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

const cardRowsMd = chunk(catalog.apps, 4)
  .map((row) => {
    const items = row
      .map((app) => {
        const plat = (app.platforms || []).join(" · ");
        const tip = escapeHtml(`${app.name.en} — ${app.profileSummary} (${plat})`);
        return `<a href="${escapeHtml(app.primaryUrl)}" title="${tip}"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/cards/${app.id}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/cards/${app.id}-light.svg"><img src="assets/cards/${app.id}-dark.svg" width="196" alt="${escapeHtml(app.name.en)}"></picture></a>`;
      })
      .join("&nbsp;&nbsp;");
    return `<p align="center">\n${items}\n</p>`;
  })
  .join("\n");

const previewRows = chunk(catalog.apps, 2)
  .map((row) => {
    const cells = row
      .map((app) => {
        const imgUrl = `${rawPortfolioBase}/${app.img}`;
        const plat = (app.platforms || []).join(" · ");
        return `    <td align="center" width="50%" valign="top">
      <a href="${escapeHtml(app.primaryUrl)}">
        <img src="${imgUrl}" width="100%" alt="${escapeHtml(app.alt.en)}"><br>
        <b>${escapeHtml(app.name.en)}</b>
      </a><br>
      <sub>${escapeHtml(plat)} · ${escapeHtml(app.profileSummary)}</sub>
    </td>`;
      })
      .join("\n");
    return `  <tr>\n${cells}\n  </tr>`;
  })
  .join("\n");

const appsCollectionMd = [
  cardRowsMd,
  "",
  "<details>",
  `<summary>🖼️ Website &amp; App Previews — click to expand (or <a href="${catalog.hubUrl}">hover interactively on Portfolio ↗</a>)</summary>`,
  "<br>",
  "<table>",
  previewRows,
  "</table>",
  "</details>",
].join("\n");

const ossMd = catalog.ossTools
  .map((t) => `- [**${t.name}**](${t.url}) — ${t.profileSummary}`)
  .join("\n");

function ghApi(endpoint, method = "GET", bodyObj = null) {
  const args = ["api"];
  if (method !== "GET") args.push("-X", method);
  args.push(endpoint);
  if (bodyObj !== null) {
    args.push("--input", "-");
    return JSON.parse(
      execFileSync("gh", args, { input: JSON.stringify(bodyObj), encoding: "utf8" })
    );
  }
  return JSON.parse(execFileSync("gh", args, { encoding: "utf8" }));
}

if (pushGithubProfile) {
  const repo = "LeiZiKang/LeiZiKang";
  const remoteReadme = ghApi(`repos/${repo}/contents/README.md`);
  let readme = Buffer.from(remoteReadme.content, "base64").toString("utf8");

  // Preserve hero header (top) and writing + stack sections cleanly, insert dashed section dividers
  const headerMatch = readme.match(/^[\s\S]*?<\/div>/);
  const writingMatch = readme.match(/(### ✍️ Engineering write-ups[\s\S]*?)(?=\r?\n(?:<p align="center">[\s\S]*?divider|\r?\n)?### 🛠️ Open-source developer tools)/);
  const stackMatch = readme.match(/(### 🧰 Stack[\s\S]*)$/);

  if (!headerMatch || !writingMatch || !stackMatch) {
    throw new Error("Unexpected GitHub Profile README structure; aborting safe sync.");
  }

  const expSection = [
    "### 💼 Experience",
    "",
    "**Indie Developer** — macOS, iOS & watchOS · `2026.06 – now`",
    "",
    "**ESD Services Limited (Hong Kong)** — Mobile & Full-Stack Developer · `2024.12 – 2026.06`<br>",
    "<sub>Delivered banking & retail iOS apps (UIKit / Swift / OC interop), a pnpm/Turborepo e-commerce backend + Clean-Architecture push microservice (49× spike recovery), a React/dnd-kit drag-and-drop CMS form builder, and Next.js enterprise platforms.</sub>",
    "",
    "**Early iOS Roles, Shenzhen** · `2023.07 – 2024.10`<br>",
    "<sub>Health app client UI, wearable-device iOS SDK delivery, and a social video feed app.</sub>",
  ].join("\n");

  const nextReadme = [
    headerMatch[0].trim(),
    "",
    DIVIDER_MD,
    "",
    "### 🚀 Shipped Apps",
    "",
    "<!-- APPS:START -->",
    appsCollectionMd,
    "<!-- APPS:END -->",
    "",
    DIVIDER_MD,
    "",
    expSection,
    "",
    DIVIDER_MD,
    "",
    writingMatch[1].trim(),
    "",
    DIVIDER_MD,
    "",
    "### 🛠️ Open-source developer tools",
    "",
    "<!-- OSS:START -->",
    ossMd,
    "<!-- OSS:END -->",
    "",
    DIVIDER_MD,
    "",
    stackMatch[1].trim(),
    "",
  ].join("\n");

  // Atomic Git Data API commit (1 commit for README + all 16 SVG cards + 2 dashed dividers)
  const ref = ghApi(`repos/${repo}/git/ref/heads/main`);
  const parentSha = ref.object.sha;
  const parentCommit = ghApi(`repos/${repo}/git/commits/${parentSha}`);
  const baseTreeSha = parentCommit.tree.sha;

  const filesToCommit = [
    { path: "README.md", content: nextReadme },
    { path: "assets/divider-dark.svg", content: makeDividerSvg("dark") },
    { path: "assets/divider-light.svg", content: makeDividerSvg("light") },
  ];
  for (const app of catalog.apps) {
    filesToCommit.push({
      path: `assets/cards/${app.id}-dark.svg`,
      content: makeCardSvg(app, "dark"),
    });
    filesToCommit.push({
      path: `assets/cards/${app.id}-light.svg`,
      content: makeCardSvg(app, "light"),
    });
  }

  const treeEntries = filesToCommit.map((f) => {
    const blob = ghApi(`repos/${repo}/git/blobs`, "POST", {
      content: Buffer.from(f.content, "utf8").toString("base64"),
      encoding: "base64",
    });
    return { path: f.path, mode: "100644", type: "blob", sha: blob.sha };
  });

  const newTree = ghApi(`repos/${repo}/git/trees`, "POST", {
    base_tree: baseTreeSha,
    tree: treeEntries,
  });

  const newCommit = ghApi(`repos/${repo}/git/commits`, "POST", {
    message: `feat: redesign profile with 4x2 Bento App Cards and dashed section dividers`,
    tree: newTree.sha,
    parents: [parentSha],
  });

  ghApi(`repos/${repo}/git/refs/heads/main`, "PATCH", {
    sha: newCommit.sha,
    force: false,
  });

  console.log(
    `Atomically synced GitHub Profile (${filesToCommit.length} files) -> commit ${newCommit.sha.slice(0, 8)}`
  );
}
