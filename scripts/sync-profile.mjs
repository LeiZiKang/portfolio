#!/usr/bin/env node
/**
 * Unified Profile & Portfolio Sync
 *
 * Reads ./apps.json (derived from L0 master catalog) and syncs:
 *   1. ./index.html (APPS_DATA & OSS_GRID)
 *   2. github.com/LeiZiKang/LeiZiKang/README.md (4x2 App Icon Collection View + preview gallery + OSS tools)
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
const siteBase = "https://leizikang.github.io/portfolio";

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
          `        <li data-en="${escapeHtml(p.en)}" data-zh="${escapeHtml(p.zh)}">${escapeHtml(p.en)}</li>`
      )
      .join("\n");
    return `    <article class="oss-item">
      <div class="oss-head">
        <h3><a href="${escapeHtml(tool.url)}" rel="noopener">${escapeHtml(tool.name)}</a></h3>
        <span class="oss-lang">${escapeHtml(tool.lang)}</span>
      </div>
      <p data-en="${escapeHtml(tool.desc.en)}" data-zh="${escapeHtml(tool.desc.zh)}">${escapeHtml(tool.desc.en)}</p>
      <ul class="oss-points">
${pts}
      </ul>
      <div class="oss-link"><a href="${escapeHtml(tool.url)}" rel="noopener">${escapeHtml(tool.displayUrl)}</a></div>
    </article>`;
  })
  .join("\n\n");

let html = readFileSync(htmlPath, "utf8");
html = replaceBlock(
  html,
  "// APPS_DATA:START",
  "// APPS_DATA:END",
  `var APPS_DATA = ${JSON.stringify(portfolioApps, null, 2)};`
);
html = replaceBlock(html, "<!-- OSS_GRID:START -->", "<!-- OSS_GRID:END -->", ossHtml);
writeFileSync(htmlPath, html, "utf8");
console.log(`Synced index.html: ${portfolioApps.length} apps, ${catalog.ossTools.length} OSS tools.`);

// 2. Build GitHub Profile 4x2 Collection View + collapsible website preview gallery
function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

const iconRows = chunk(catalog.apps, 4)
  .map((row) => {
    const cells = row
      .map((app) => {
        const iconUrl = `${siteBase}/${app.icon}`;
        const plat = (app.platforms || []).join(" · ");
        const shortName = app.name.en.replace(" – Quick Capture", "");
        const tip = escapeHtml(`${app.name.en} — ${app.profileSummary} (${plat})`);
        return `    <td align="center" width="25%" valign="top">
      <a href="${escapeHtml(app.primaryUrl)}" title="${tip}">
        <img src="${iconUrl}" width="64" height="64" alt="${escapeHtml(app.name.en)}"><br>
        <b>${escapeHtml(shortName)}</b>
      </a><br>
      <sub>${escapeHtml(plat)}</sub>
    </td>`;
      })
      .join("\n");
    return `  <tr>\n${cells}\n  </tr>`;
  })
  .join("\n");

const previewRows = chunk(catalog.apps, 2)
  .map((row) => {
    const cells = row
      .map((app) => {
        const imgUrl = `${siteBase}/${app.img}`;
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
  "<table>",
  iconRows,
  "</table>",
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

if (pushGithubProfile) {
  const remoteJson = JSON.parse(
    execFileSync("gh", ["api", "repos/LeiZiKang/LeiZiKang/contents/README.md"], {
      encoding: "utf8",
    })
  );
  let readme = Buffer.from(remoteJson.content, "base64").toString("utf8");

  const shippedSection = `### 🚀 Shipped Apps\n\n<!-- APPS:START -->\n${appsCollectionMd}\n<!-- APPS:END -->`;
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

  // Upgrade old 2-column Experience/Apps table into full-width Shipped Apps Collection View + Experience
  if (/<table>[\s\S]*?### 💼 Experience[\s\S]*?### 🚀 Shipped[\s\S]*?<\/table>/.test(readme)) {
    readme = readme.replace(
      /<table>[\s\S]*?### 💼 Experience[\s\S]*?### 🚀 Shipped[\s\S]*?<\/table>/,
      `${shippedSection}\n\n${expSection}`
    );
  } else if (readme.includes("<!-- APPS:START -->")) {
    readme = readme.replace(/### 🚀 Shipped Native Apps/, "### 🚀 Shipped Apps");
    readme = replaceBlock(readme, "<!-- APPS:START -->", "<!-- APPS:END -->", appsCollectionMd);
  }

  if (readme.includes("<!-- OSS:START -->")) {
    readme = replaceBlock(readme, "<!-- OSS:START -->", "<!-- OSS:END -->", ossMd);
  }

  const payload = JSON.stringify({
    message: `feat: redesign Shipped Apps as 4x2 App Icon Collection View (${catalog.apps.length} apps)`,
    content: Buffer.from(readme, "utf8").toString("base64"),
    sha: remoteJson.sha,
  });

  const resp = JSON.parse(
    execFileSync(
      "gh",
      ["api", "-X", "PUT", "repos/LeiZiKang/LeiZiKang/contents/README.md", "--input", "-"],
      { input: payload, encoding: "utf8" }
    )
  );
  console.log(`Synced GitHub Profile README.md -> commit ${resp.commit?.sha?.slice(0, 8)}`);
}
