#!/usr/bin/env node
/**
 * Inline Active Top Ad Banner into index.html for Zero-Latency First Paint
 *
 * Reads banners/<slug>.html and injects it between <!-- TOP_BANNER:START -->
 * and <!-- TOP_BANNER:END --> inside #top-banner-slot in index.html.
 *
 * Usage:
 *   node scripts/sync-banner.mjs                  # syncs current data-active banner
 *   node scripts/sync-banner.mjs --banner=saul-classic  # switches data-active and syncs
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const htmlPath = resolve(root, "index.html");

let html = readFileSync(htmlPath, "utf8");
const argBanner = process.argv.find((a) => a.startsWith("--banner="))?.split("=")[1];
const currentActive = html.match(/id="top-banner-slot"[^>]*data-active="([^"]+)"/)?.[1] || "saul-max";
const slug = argBanner || currentActive;

const bannerPath = resolve(root, "banners", `${slug}.html`);
if (!existsSync(bannerPath)) {
  console.error(`Banner file not found: banners/${slug}.html`);
  process.exit(1);
}

const markup = readFileSync(bannerPath, "utf8").trim();

// Update data-active & data-loaded on #top-banner-slot
html = html.replace(
  /(<div id="top-banner-slot")[^>]*>/,
  `$1 data-active="${slug}" data-loaded="${slug}">`
);

const startMarker = "<!-- TOP_BANNER:START -->";
const endMarker = "<!-- TOP_BANNER:END -->";
const startIdx = html.indexOf(startMarker);
const endIdx = html.indexOf(endMarker);
if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
  console.error(`Markers not found in index.html: ${startMarker} .. ${endMarker}`);
  process.exit(1);
}

html =
  html.slice(0, startIdx + startMarker.length) +
  "\n" +
  markup +
  "\n  " +
  html.slice(endIdx);

writeFileSync(htmlPath, html, "utf8");
console.log(`Inlined banners/${slug}.html into index.html (0-request first paint).`);
