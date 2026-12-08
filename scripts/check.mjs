#!/usr/bin/env node
/**
 * Static Portfolio Integrity & i18n Check
 *
 * Usage:
 *   node scripts/check.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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
  "scripts/app.js",
  "apps.json",
  "assets/og.jpg",
];
for (const rel of requiredFiles) {
  assert(existsSync(resolve(root, rel)), `Missing required file: ${rel}`);
}

// 2. JS syntax checks
for (const jsFile of ["scripts/apps-data.js", "scripts/app.js", "scripts/seasonal.js", "scripts/sync-profile.mjs", "scripts/sync-banner.mjs", "scripts/sync-og.mjs"]) {
  try {
    execFileSync(process.execPath, ["--check", resolve(root, jsFile)], { stdio: "pipe" });
  } catch (err) {
    errors.push(`Syntax error in ${jsFile}: ${err.stderr?.toString() || err.message}`);
  }
}

// 3. index.html i18n coverage (EN / FR / ZH) & active banner check
const html = readFileSync(resolve(root, "index.html"), "utf8");

const missingFr = [...html.matchAll(/data-en="([^"]*)"(?![^>]*data-fr=")/g)].map((m) => m[1]);
const missingZh = [...html.matchAll(/data-en="([^"]*)"(?![^>]*data-zh=")/g)].map((m) => m[1]);
const missingAriaFr = [...html.matchAll(/data-aria-label-en="([^"]*)"(?![^>]*data-aria-label-fr=")/g)].map((m) => m[1]);
const missingAriaZh = [...html.matchAll(/data-aria-label-en="([^"]*)"(?![^>]*data-aria-label-zh=")/g)].map((m) => m[1]);

assert(missingFr.length === 0, `Missing data-fr on ${missingFr.length} elements in index.html: ${missingFr.slice(0, 3).join(", ")}`);
assert(missingZh.length === 0, `Missing data-zh on ${missingZh.length} elements in index.html: ${missingZh.slice(0, 3).join(", ")}`);
assert(missingAriaFr.length === 0, `Missing data-aria-label-fr on ${missingAriaFr.length} elements`);
assert(missingAriaZh.length === 0, `Missing data-aria-label-zh on ${missingAriaZh.length} elements`);

const bannerMatch = html.match(/id="top-banner-slot"[^>]*data-active="([^"]+)"/);
assert(Boolean(bannerMatch), 'Missing #top-banner-slot with data-active="..." in index.html');
if (bannerMatch) {
  const activeSlug = bannerMatch[1];
  const bannerPath = resolve(root, "banners", `${activeSlug}.html`);
  assert(existsSync(bannerPath), `Active banner file missing: banners/${activeSlug}.html`);
}

// 4. apps.json i18n coverage
const catalog = JSON.parse(readFileSync(resolve(root, "apps.json"), "utf8"));
for (const app of catalog.apps || []) {
  for (const field of ["name", "cat", "tag", "meta", "alt", "desc", "notes"]) {
    for (const lang of ["en", "fr", "zh"]) {
      assert(Boolean(app[field]?.[lang]), `apps.json: app "${app.id}" missing ${field}.${lang}`);
    }
  }
}

if (errors.length) {
  console.error("Portfolio check FAILED:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  `Portfolio check PASSED (${catalog.apps.length} apps, ${catalog.ossTools.length} OSS tools, active banner: ${bannerMatch[1]}, EN/FR/ZH 100%).`
);
