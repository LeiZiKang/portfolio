#!/usr/bin/env node
/**
 * Unified Profile & Portfolio Sync
 *
 * Single source of truth: ./apps.json (also served at https://leizikang.github.io/portfolio/apps.json)
 *
 * Usage:
 *   node scripts/sync-profile.mjs                      # sync index.html from apps.json
 *   node scripts/sync-profile.mjs --push-github-profile # also update github.com/LeiZiKang README.md
 */

import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const catalogPath = resolve(rootDir, "apps.json");
const htmlPath = resolve(rootDir, "index.html");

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

// 2. Build GitHub Profile markdown blocks
const appsMd = [
  ...catalog.apps.map(
    (app) =>
      `- [**${app.name.en}**](${app.primaryUrl}) — ${app.profileSummary} <sub>(${app.profileSub})</sub>`
  ),
  "",
  `<sub>[All ${catalog.apps.length} apps across macOS, iOS & watchOS →](${catalog.hubUrl})</sub>`,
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

  // Update experience subtitle to reflect all Apple platforms
  readme = readme.replace(
    "**Indie Developer** — macOS & Apple Ecosystem · `2026.06 – now`",
    "**Indie Developer** — macOS, iOS & watchOS · `2026.06 – now`"
  );

  // Ensure markers exist on first run, otherwise replace between markers
  if (!readme.includes("<!-- APPS:START -->")) {
    readme = readme.replace(
      /### 🚀 Shipped Native Apps\r?\n[\s\S]*?(?=\r?\n<\/td>)/,
      `### 🚀 Shipped Native Apps\n\n<!-- APPS:START -->\n${appsMd}\n<!-- APPS:END -->\n`
    );
  } else {
    readme = replaceBlock(readme, "<!-- APPS:START -->", "<!-- APPS:END -->", appsMd);
  }

  if (!readme.includes("<!-- OSS:START -->")) {
    readme = readme.replace(
      /### 🛠️ Open-source developer tools\r?\n[\s\S]*?(?=\r?\n### 🧰 Stack)/,
      `### 🛠️ Open-source developer tools\n\n<!-- OSS:START -->\n${ossMd}\n<!-- OSS:END -->\n`
    );
  } else {
    readme = replaceBlock(readme, "<!-- OSS:START -->", "<!-- OSS:END -->", ossMd);
  }

  const payload = JSON.stringify({
    message: `chore: sync all-platform apps (${catalog.apps.length}) & tools from portfolio/apps.json`,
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
