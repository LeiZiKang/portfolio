#!/usr/bin/env node
/**
 * Sync Portfolio OG Image (assets/og.jpg, 1200x630) from the Active Top Ad Banner
 *
 * Captures the currently active top banner (from #top-banner-slot data-active,
 * or overridden with --banner=<slug>) via local HTTP + ego-browser CDP and
 * bumps ?v=N on og:image / twitter:image in index.html to bust social caches.
 *
 * Usage:
 *   node scripts/sync-og.mjs
 *   node scripts/sync-og.mjs --banner=saul-max
 */

import { readFileSync, writeFileSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const htmlPath = resolve(root, "index.html");
const ogPath = resolve(root, "assets/og.jpg");

const html = readFileSync(htmlPath, "utf8");
const argBanner = process.argv.find((a) => a.startsWith("--banner="))?.split("=")[1];
const activeBanner =
  argBanner || html.match(/id="top-banner-slot"[^>]*data-active="([^"]+)"/)?.[1] || "saul-max";

const port = 18779;
const server = spawn("python3", ["-m", "http.server", String(port), "--directory", root], {
  stdio: "ignore",
});

const cleanup = () => {
  try {
    server.kill("SIGTERM");
  } catch (_) {}
};
process.on("exit", cleanup);

await new Promise((r) => setTimeout(r, 600));

const script = `
const fs = await import("node:fs/promises");
const task = await taskSpace("sync portfolio og from banner");
try {
  const page = task.page("p1");
  await page.goto("http://127.0.0.1:${port}/?lang=en&season=off&banner=${activeBanner}", { timeout: 15_000 });
  await page.waitForSelector('#top-banner-slot[data-loaded="${activeBanner}"]', { state: "attached", timeout: 10_000 });
  await page.evaluate(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    const slot = document.getElementById("top-banner-slot");
    const styles = [...slot.querySelectorAll("style")].map((s) => s.cloneNode(true));
    const card = slot.querySelector("section, [id$=card]") || slot.firstElementChild;
    document.body.innerHTML = "";
    styles.forEach((s) => document.head.appendChild(s));
    document.body.style.cssText = "margin:0;width:1200px;height:630px;background:#0C0C0B;display:flex;align-items:center;justify-content:center;padding:24px 34px;overflow:hidden;";
    card.style.width = "100%";
    card.style.margin = "0";
    document.body.appendChild(card);
  });
  await page.waitForTimeout(300);
  const res = await page.cdp("Page.captureScreenshot", {
    format: "jpeg",
    quality: 92,
    clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 },
  });
  await fs.writeFile(${JSON.stringify(ogPath)}, Buffer.from(res.data, "base64"));
} finally {
  await task.finish({ keep: [] });
}
`;

try {
  execFileSync("ego-browser", ["nodejs"], { input: script, stdio: ["pipe", "inherit", "inherit"] });
} finally {
  cleanup();
}

// Bump og.jpg?v=N in index.html
let nextVersion = 1;
const updatedHtml = html.replace(/assets\/og\.jpg(?:\?v=(\d+))?/g, (_, v) => {
  nextVersion = v ? Number(v) + 1 : 2;
  return `assets/og.jpg?v=${nextVersion}`;
});
writeFileSync(htmlPath, updatedHtml, "utf8");
console.log(`Synced assets/og.jpg from banners/${activeBanner}.html (cache key: ?v=${nextVersion}).`);
