#!/usr/bin/env node
/**
 * Sync themes/registry.json -> scripts/themes-data.js (0-fetch runtime config)
 * and optionally switch activeTheme / inline its associated freestyle banner.
 *
 * Usage:
 *   node scripts/sync-theme.mjs                  # sync themes/registry.json -> scripts/themes-data.js
 *   node scripts/sync-theme.mjs --theme=christmas  # set activeTheme and inline its banner
 *   node scripts/sync-theme.mjs --theme=auto       # use calendar schedule (with defaultTheme fallback)
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const registryPath = resolve(root, "themes/registry.json");
const outPath = resolve(root, "scripts/themes-data.js");

const registry = JSON.parse(readFileSync(registryPath, "utf8"));
const argTheme = process.argv.find((a) => a.startsWith("--theme="))?.split("=")[1];

if (argTheme) {
  const validIds = new Set(["auto", ...(registry.themes || []).map((t) => t.id)]);
  if (!validIds.has(argTheme)) {
    console.error(`Unknown theme "${argTheme}". Valid options: ${[...validIds].join(", ")}`);
    process.exit(1);
  }
  registry.activeTheme = argTheme;
  writeFileSync(registryPath, JSON.stringify(registry, null, 2) + "\n", "utf8");
}

for (const theme of registry.themes || []) {
  const bannerFile = resolve(root, "banners", `${theme.banner}.html`);
  if (!existsSync(bannerFile)) {
    console.error(`Theme "${theme.id}" references missing banner: banners/${theme.banner}.html`);
    process.exit(1);
  }
}

const payload = {
  defaultTheme: registry.defaultTheme || "editorial",
  activeTheme: registry.activeTheme || "auto",
  themes: (registry.themes || []).map((t) => ({
    id: t.id,
    icon: t.icon,
    label: t.label,
    description: t.description,
    banner: t.banner,
    effects: t.effects || "off",
    schedule: t.schedule || null,
    tokens: t.tokens || { light: {}, dark: {} },
  })),
};

const js = `// AUTO-GENERATED from themes/registry.json via \`node scripts/sync-theme.mjs\`. Do not hand-edit.
// THEMES_DATA:START
var THEMES_CONFIG = ${JSON.stringify(payload, null, 2)};
// THEMES_DATA:END
`;

writeFileSync(outPath, js, "utf8");

// If an explicit theme was requested and specifies a banner, inline that banner for 0-request first paint
if (argTheme && argTheme !== "auto") {
  const chosen = payload.themes.find((t) => t.id === argTheme);
  if (chosen?.banner) {
    execFileSync(process.execPath, [resolve(root, "scripts/sync-banner.mjs"), `--banner=${chosen.banner}`], {
      stdio: "inherit",
    });
  }
}

console.log(
  `Synced ${payload.themes.length} themes (activeTheme: ${payload.activeTheme}, default: ${payload.defaultTheme}) -> scripts/themes-data.js.`
);
