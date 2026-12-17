#!/usr/bin/env node
/**
 * Static Portfolio Integrity, i18n & Privacy Firewall Check
 *
 * Usage:
 *   node scripts/check.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadSharedContext } from "../profiles/shared/utils.mjs";
import { render as renderLinkedIn } from "../profiles/linkedin/render.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const errors = [];
const assert = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// 1. Required files
const requiredFiles = [
  "index.html",
  "styles/main.css",
  "scripts/apps-data.js",
  "scripts/themes-data.js",
  "scripts/app.js",
  "scripts/seasonal.js",
  "scripts/sync-activity.mjs",
  "scripts/sync-theme.mjs",
  "scripts/profiles.mjs",
  "themes/registry.json",
  "profiles/identity.json",
  "profiles/taxonomy.json",
  "profiles/shared/utils.mjs",
  "profiles/github/config.json",
  "profiles/github/render.mjs",
  "profiles/portfolio/config.json",
  "profiles/portfolio/render.mjs",
  "profiles/wallet/config.json",
  "profiles/wallet/render.mjs",
  "profiles/blog/config.json",
  "profiles/blog/render.mjs",
  "profiles/x/config.json",
  "profiles/x/render.mjs",
  "profiles/linkedin/config.json",
  "profiles/linkedin/render.mjs",
  "apps.json",
  "activity.json",
  "assets/og.jpg",
];
for (const rel of requiredFiles) {
  assert(existsSync(resolve(root, rel)), `Missing required file: ${rel}`);
}

// 2. JS syntax checks
const jsTargets = [
  "scripts/apps-data.js",
  "scripts/themes-data.js",
  "scripts/app.js",
  "scripts/seasonal.js",
  "scripts/sync-profile.mjs",
  "scripts/profiles.mjs",
  "profiles/shared/utils.mjs",
  "profiles/github/render.mjs",
  "profiles/portfolio/render.mjs",
  "profiles/wallet/render.mjs",
  "profiles/blog/render.mjs",
  "profiles/x/render.mjs",
  "profiles/linkedin/render.mjs",
  "scripts/sync-banner.mjs",
  "scripts/sync-theme.mjs",
  "scripts/sync-og.mjs",
  "scripts/sync-activity.mjs",
  "scripts/build-wallet-pass.mjs",
];
const localCollector = ".agents/skills/curate-activity/scripts/collect-signals.mjs";
if (existsSync(resolve(root, localCollector))) {
  jsTargets.push(localCollector);
}

for (const jsFile of jsTargets) {
  try {
    execFileSync(process.execPath, ["--check", resolve(root, jsFile)], { stdio: "pipe" });
  } catch (err) {
    errors.push(`Syntax error in ${jsFile}: ${err.stderr?.toString() || err.message}`);
  }
}

// 3. index.html i18n coverage (EN / FR / ES / ZH), active banner & inline activity feed check
const html = readFileSync(resolve(root, "index.html"), "utf8");

const missingFr = [...html.matchAll(/data-en="([^"]*)"(?![^>]*data-fr=")/g)].map((m) => m[1]);
const missingEs = [...html.matchAll(/data-en="([^"]*)"(?![^>]*data-es=")/g)].map((m) => m[1]);
const missingZh = [...html.matchAll(/data-en="([^"]*)"(?![^>]*data-zh=")/g)].map((m) => m[1]);
const missingAriaFr = [...html.matchAll(/data-aria-label-en="([^"]*)"(?![^>]*data-aria-label-fr=")/g)].map((m) => m[1]);
const missingAriaEs = [...html.matchAll(/data-aria-label-en="([^"]*)"(?![^>]*data-aria-label-es=")/g)].map((m) => m[1]);
const missingAriaZh = [...html.matchAll(/data-aria-label-en="([^"]*)"(?![^>]*data-aria-label-zh=")/g)].map((m) => m[1]);

assert(missingFr.length === 0, `Missing data-fr on ${missingFr.length} elements in index.html: ${missingFr.slice(0, 3).join(", ")}`);
assert(missingEs.length === 0, `Missing data-es on ${missingEs.length} elements in index.html: ${missingEs.slice(0, 3).join(", ")}`);
assert(missingZh.length === 0, `Missing data-zh on ${missingZh.length} elements in index.html: ${missingZh.slice(0, 3).join(", ")}`);
assert(missingAriaFr.length === 0, `Missing data-aria-label-fr on ${missingAriaFr.length} elements`);
assert(missingAriaEs.length === 0, `Missing data-aria-label-es on ${missingAriaEs.length} elements`);
assert(missingAriaZh.length === 0, `Missing data-aria-label-zh on ${missingAriaZh.length} elements`);

const bannerMatch = html.match(/id="top-banner-slot"[^>]*data-active="([^"]+)"/);
assert(Boolean(bannerMatch), 'Missing #top-banner-slot with data-active="..." in index.html');
if (bannerMatch) {
  const activeSlug = bannerMatch[1];
  const bannerPath = resolve(root, "banners", `${activeSlug}.html`);
  assert(existsSync(bannerPath), `Active banner file missing: banners/${activeSlug}.html`);
}

const actStart = html.indexOf("<!-- ACTIVITY_FEED:START -->");
const actEnd = html.indexOf("<!-- ACTIVITY_FEED:END -->");
assert(actStart !== -1 && actEnd > actStart, "Missing <!-- ACTIVITY_FEED:START/END --> markers in index.html");
if (actStart !== -1 && actEnd > actStart) {
  const actInner = html.slice(actStart, actEnd);
  assert(actInner.includes("heatmap-shell") && actInner.includes("hm-cell"), "Activity heatmap block in index.html is empty — run `node scripts/sync-activity.mjs`");
}

// 4. apps.json i18n coverage
const appsRaw = readFileSync(resolve(root, "apps.json"), "utf8");
const catalog = JSON.parse(appsRaw);
for (const app of catalog.apps || []) {
  for (const field of ["name", "cat", "tag", "meta", "alt", "desc", "notes"]) {
    for (const lang of ["en", "fr", "es", "zh"]) {
      assert(Boolean(app[field]?.[lang]), `apps.json: app "${app.id}" missing ${field}.${lang}`);
    }
  }
}

// 5. activity.json 26-week heatmap schema & trilingual coverage
const activityRaw = readFileSync(resolve(root, "activity.json"), "utf8");
const activity = JSON.parse(activityRaw);
assert(activity.schemaVersion === 2, "activity.json: expected schemaVersion === 2");
assert(/^\d{4}-\d{2}-\d{2}$/.test(activity.windowStart || ""), "activity.json: invalid windowStart YYYY-MM-DD");
assert(/^\d{4}-\d{2}-\d{2}$/.test(activity.windowEnd || ""), "activity.json: invalid windowEnd YYYY-MM-DD");
for (const lang of ["en", "fr", "es", "zh"]) {
  assert(Boolean(activity.statusNote?.[lang]), `activity.json: missing statusNote.${lang}`);
  assert(!activity.statusNote?.[lang]?.includes("`"), `activity.json: raw backtick in statusNote.${lang}`);
}
assert(Array.isArray(activity.days) && activity.days.length > 0, "activity.json: days must be a non-empty array");
const seenDates = new Set();
const validTiers = new Set(["public", "tech_redacted", "stealth"]);
for (const day of activity.days || []) {
  assert(/^\d{4}-\d{2}-\d{2}$/.test(day.date || ""), `activity.json: invalid date "${day.date}"`);
  assert(!seenDates.has(day.date), `activity.json: duplicate date "${day.date}"`);
  seenDates.add(day.date);
  assert(Number.isInteger(day.level) && day.level >= 1 && day.level <= 4, `activity.json: day "${day.date}" level must be 1..4`);
  assert(validTiers.has(day.tier), `activity.json: day "${day.date}" invalid tier "${day.tier}"`);
  for (const field of ["tag", "summary"]) {
    for (const lang of ["en", "fr", "es", "zh"]) {
      const val = day[field]?.[lang];
      assert(Boolean(val), `activity.json: day "${day.date}" missing ${field}.${lang}`);
      assert(!String(val || "").includes("`"), `activity.json: day "${day.date}" ${field}.${lang} contains raw Markdown backticks`);
    }
  }
  if (day.link) {
    assert(Boolean(day.link.href), `activity.json: day "${day.date}" link missing href`);
    for (const lang of ["en", "fr", "es", "zh"]) {
      assert(Boolean(day.link.label?.[lang]), `activity.json: day "${day.date}" missing link.label.${lang}`);
    }
  }
}

// 6. Multi-profile & 3-axis taxonomy validation (char limits, icons, pinned repos, tier/kind/distribution/domain)
const profileJsonFiles = [
  "profiles/identity.json",
  "profiles/taxonomy.json",
  "profiles/github/config.json",
  "profiles/portfolio/config.json",
  "profiles/wallet/config.json",
  "profiles/blog/config.json",
  "profiles/x/config.json",
  "profiles/linkedin/config.json",
];
const profileRawPairs = profileJsonFiles.map((rel) => [rel, readFileSync(resolve(root, rel), "utf8")]);
const identity = JSON.parse(profileRawPairs[0][1]);
const taxonomy = JSON.parse(profileRawPairs[1][1]);
const ghCfg = JSON.parse(profileRawPairs[2][1]);
const xCfg = JSON.parse(profileRawPairs[6][1]);
const linkedin = renderLinkedIn(loadSharedContext(root));

const validProjectTiers = new Set(Object.keys(taxonomy.axes?.tier?.values || {}));
const validKinds = new Set(Object.keys(taxonomy.axes?.kind?.values || {}));
const validDists = new Set(taxonomy.axes?.distribution?.values || []);
const validDomains = new Set(taxonomy.axes?.domain?.values || []);

for (const item of [...(catalog.apps || []), ...(catalog.ossTools || [])]) {
  const label = item.id || item.name;
  assert(validProjectTiers.has(item.tier), `apps.json: "${label}" has invalid tier "${item.tier}"`);
  assert(validKinds.has(item.kind), `apps.json: "${label}" has invalid kind "${item.kind}"`);
  assert(validDomains.has(item.domain), `apps.json: "${label}" has invalid domain "${item.domain}"`);
  assert(
    Array.isArray(item.distribution) && item.distribution.length > 0 && item.distribution.every((d) => validDists.has(d)),
    `apps.json: "${label}" has invalid distribution ${JSON.stringify(item.distribution)}`
  );
}

assert(Boolean(identity.name && identity.contact?.email), "profiles/identity.json: missing name or contact.email");
assert(Array.isArray(ghCfg.pinnedRepos) && ghCfg.pinnedRepos.length <= 6, "profiles/github/config.json: pinnedRepos must have at most 6 entries");
assert(new Set(ghCfg.pinnedRepos || []).size === (ghCfg.pinnedRepos || []).length, "profiles/github/config.json: duplicate entries in pinnedRepos");
for (const proj of ghCfg.openSource?.featured || []) {
  if (proj.icon) {
    assert(existsSync(resolve(root, proj.icon)), `profiles/github/config.json: missing icon "${proj.icon}" for ${proj.name}`);
  } else {
    assert(Boolean(proj.vectorIcon), `profiles/github/config.json: featured OSS "${proj.name}" must specify icon or vectorIcon`);
  }
}
const renderedXBio = String(xCfg.bio || "").replace(/\{appCount\}/g, String((catalog.apps || []).length));
assert(renderedXBio.length <= xCfg.maxBioChars, `profiles/x/config.json: bio length ${renderedXBio.length} exceeds ${xCfg.maxBioChars}`);
assert(linkedin.ok, "LinkedIn headline or About exceeds its limit");
assert(!/\{\w+\}/.test(linkedin.markdown), "LinkedIn copy contains unresolved placeholders");

// 6b. Owner/Agent-controlled theme registry validation
const themesRaw = readFileSync(resolve(root, "themes/registry.json"), "utf8");
const themesReg = JSON.parse(themesRaw);
assert(Array.isArray(themesReg.themes) && themesReg.themes.length >= 2, "themes/registry.json: expected at least 2 themes");
const themeIds = new Set();
for (const th of themesReg.themes || []) {
  assert(Boolean(th.id) && !themeIds.has(th.id), `themes/registry.json: duplicate or empty theme id "${th.id}"`);
  themeIds.add(th.id);
  for (const lang of ["en", "fr", "es", "zh"]) {
    assert(Boolean(th.label?.[lang]), `themes/registry.json: theme "${th.id}" missing label.${lang}`);
  }
  assert(existsSync(resolve(root, "banners", `${th.banner}.html`)), `themes/registry.json: theme "${th.id}" missing banner banners/${th.banner}.html`);
}
assert(themeIds.has(themesReg.activeTheme), `themes/registry.json: activeTheme "${themesReg.activeTheme}" must be an explicit theme id in themes[]`);
const htmlThemeMatch = html.match(/<html[^>]*data-site-theme="([^"]+)"/);
assert(
  Boolean(htmlThemeMatch && htmlThemeMatch[1] === themesReg.activeTheme),
  `index.html <html data-site-theme> (${htmlThemeMatch?.[1] || "missing"}) does not match themes/registry.json activeTheme "${themesReg.activeTheme}" — run \`node scripts/sync-theme.mjs\``
);

// 7. Deterministic Privacy & Secret Firewall (public patterns + optional local gitignored denylist)
const publicTargets = [
  ["index.html", html],
  ["activity.json", activityRaw],
  ["apps.json", appsRaw],
  ["themes/registry.json", themesRaw],
  ...profileRawPairs,
  ["LinkedIn copy", linkedin.markdown],
  ["LinkedIn state", JSON.stringify(linkedin.state)],
];
const genericPrivacyRules = [
  { label: "local /Users/ path", re: /\/Users\/[A-Za-z0-9._-]+/ },
  { label: "local ~/Desktop path", re: /~\/Desktop\b/ },
  { label: "internal .agent-memory reference", re: /\.agent-memory\b/ },
  { label: "internal .gemini path", re: /\.gemini\b/ },
  { label: "private personal email", re: /[A-Za-z0-9._%+-]+@(icloud|qq|gmail)\.com\b/i },
  { label: "API / secret token prefix", re: /\b(sk-[A-Za-z0-9_-]{12,}|ghp_[A-Za-z0-9]{12,}|AKIA[0-9A-Z]{12,}|whsec_[A-Za-z0-9]{12,}|rk_live_[A-Za-z0-9]{12,})\b/ },
];

for (const [fileLabel, content] of publicTargets) {
  for (const rule of genericPrivacyRules) {
    assert(!rule.re.test(content), `Privacy firewall blocked ${fileLabel}: matched ${rule.label}`);
  }
}

const localDenylistPath = resolve(root, ".agents/skills/curate-activity/private-denylist.json");
if (existsSync(localDenylistPath)) {
  const deny = JSON.parse(readFileSync(localDenylistPath, "utf8"));
  for (const term of deny.globalForbidden || []) {
    for (const [fileLabel, content] of publicTargets) {
      assert(!content.toLowerCase().includes(String(term).toLowerCase()), `Privacy firewall (local denylist) blocked ${fileLabel}: contains forbidden private term`);
    }
  }
  for (const term of deny.activityForbidden || []) {
    assert(!activityRaw.toLowerCase().includes(String(term).toLowerCase()), "Privacy firewall (local denylist) blocked activity.json: contains stealth/confidential activity term");
  }
}

if (errors.length) {
  console.error("Portfolio check FAILED:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  `Portfolio check PASSED (${catalog.apps.length} apps, ${catalog.ossTools.length} OSS tools, ${ghCfg.openSource.featured.length} GitHub OSS cards, 6 platform profiles, ${themesReg.themes.length} site themes, ${activity.days.length} active heatmap days, active banner: ${bannerMatch[1]}, EN/FR/ES/ZH 100%, privacy firewall clean).`
);
