#!/usr/bin/env node
/**
 * Owner / 24h-Agent Theme Control CLI
 *
 * Atomically switches or syncs the site's active theme from themes/registry.json:
 *   1. Updates `activeTheme` in themes/registry.json (when --theme=<id> is passed)
 *   2. Stamps `<html lang="en" data-site-theme="<id>">` in index.html (0-FOUC first paint)
 *   3. Regenerates scripts/themes-data.js (0-fetch runtime config)
 *   4. Inlines the active theme's freestyle billboard block (banners/<banner>.html)
 *
 * Usage:
 *   node scripts/sync-theme.mjs --list [--json]    # inspect active & available themes
 *   node scripts/sync-theme.mjs --theme=christmas  # switch active theme & sync everything
 *   node scripts/sync-theme.mjs                    # re-sync current activeTheme
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const registryPath = resolve(root, "themes/registry.json");
const outPath = resolve(root, "scripts/themes-data.js");
const htmlPath = resolve(root, "index.html");

const registry = JSON.parse(readFileSync(registryPath, "utf8"));
const args = process.argv.slice(2);
const wantList = args.includes("--list");
const wantJson = args.includes("--json");
const argTheme = args.find((a) => a.startsWith("--theme="))?.split("=")[1];

const themes = registry.themes || [];
const validIds = new Set(themes.map((t) => t.id));

if (wantList) {
  if (wantJson) {
    console.log(
      JSON.stringify(
        {
          activeTheme: registry.activeTheme,
          themes: themes.map((t) => ({
            id: t.id,
            banner: t.banner,
            effects: t.effects || "off",
            suggestedWindow: t.suggestedWindow || null,
            label: t.label,
          })),
        },
        null,
        2
      )
    );
  } else {
    console.log(`Active theme: ${registry.activeTheme}`);
    for (const t of themes) {
      const mark = t.id === registry.activeTheme ? "*" : " ";
      console.log(` ${mark} ${t.id.padEnd(12)} banner=${t.banner}  effects=${t.effects || "off"}  (${t.suggestedWindow || "anytime"})`);
    }
  }
  process.exit(0);
}

if (argTheme) {
  if (!validIds.has(argTheme)) {
    console.error(`Unknown theme "${argTheme}". Valid options: ${[...validIds].join(", ")}`);
    process.exit(1);
  }
  registry.activeTheme = argTheme;
  writeFileSync(registryPath, JSON.stringify(registry, null, 2) + "\n", "utf8");
}

if (!validIds.has(registry.activeTheme)) {
  console.error(`Invalid activeTheme "${registry.activeTheme}" in themes/registry.json. Must be one of: ${[...validIds].join(", ")}`);
  process.exit(1);
}

for (const theme of themes) {
  const bannerFile = resolve(root, "banners", `${theme.banner}.html`);
  if (!existsSync(bannerFile)) {
    console.error(`Theme "${theme.id}" references missing banner: banners/${theme.banner}.html`);
    process.exit(1);
  }
}

const activeObj = themes.find((t) => t.id === registry.activeTheme);
const payload = {
  activeTheme: activeObj.id,
  themes: themes.map((t) => ({
    id: t.id,
    banner: t.banner,
    effects: t.effects || "off",
    tokens: t.tokens || { light: {}, dark: {} },
  })),
};

const js = `// AUTO-GENERATED from themes/registry.json via \`node scripts/sync-theme.mjs\`. Do not hand-edit.
// THEMES_DATA:START
var THEMES_CONFIG = ${JSON.stringify(payload, null, 2)};
// THEMES_DATA:END
`;
writeFileSync(outPath, js, "utf8");

// Stamp data-site-theme="<activeTheme>" directly onto <html> in index.html for 0-FOUC first paint
let html = readFileSync(htmlPath, "utf8");
html = html.replace(/<html\s+lang="([^"]+)"(?:\s+data-site-theme="[^"]*")?>/, `<html lang="$1" data-site-theme="${activeObj.id}">`);
writeFileSync(htmlPath, html, "utf8");

// Inline the active theme's freestyle billboard block for 0-request first paint
execFileSync(process.execPath, [resolve(root, "scripts/sync-banner.mjs"), `--banner=${activeObj.banner}`], {
  stdio: "inherit",
});

console.log(
  `Synced active site theme "${activeObj.id}" (banner: ${activeObj.banner}, effects: ${activeObj.effects || "off"}) -> index.html & scripts/themes-data.js.`
);
