import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function interpolate(template, vars) {
  return String(template).replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) =>
    key in vars ? String(vars[key]) : `{${key}}`
  );
}

export function replaceBlock(content, startMarker, endMarker, replacement) {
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

export function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export function loadJson(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

export function loadTaxonomy(rootDir) {
  return loadJson(resolve(rootDir, "profiles/taxonomy.json"));
}

export function loadSharedContext(rootDir) {
  const identity = loadJson(resolve(rootDir, "profiles/identity.json"));
  const taxonomy = loadTaxonomy(rootDir);
  const catalog = loadJson(resolve(rootDir, "apps.json"));
  const appCount = (catalog.apps || []).length;
  const ossCount = (catalog.ossTools || []).length;
  return {
    rootDir,
    identity,
    taxonomy,
    catalog,
    vars: {
      appCount,
      ossCount,
      name: identity.name,
      shortName: identity.shortName,
      email: identity.contact.email,
      portfolioUrl: identity.links.portfolio,
      blogUrl: identity.links.blog,
      timezone: identity.availability.timezone,
    },
  };
}

export function getUnifiedProjects(ctx) {
  const { catalog } = ctx;
  const appItems = (catalog.apps || []).map((a) => ({
    id: a.id,
    name: a.name.en,
    tier: a.tier,
    kind: a.kind,
    domain: a.domain,
    platforms: a.platforms || [],
    distribution: a.distribution || [],
    url: a.websiteUrl || a.primaryUrl,
    source: "apps",
  }));
  const ossItems = (catalog.ossTools || []).map((t) => ({
    id: t.name.toLowerCase(),
    name: t.name,
    tier: t.tier,
    kind: t.kind,
    domain: t.domain,
    platforms: t.platforms || [],
    distribution: t.distribution || [],
    url: t.websiteUrl || t.url,
    source: "ossTools",
  }));
  return [...appItems, ...ossItems];
}

export function writeFileEnsureDir(filePath, content) {
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
}

export function arraysEqual(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export function ghApi(endpoint, method = "GET", bodyObj = null) {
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

export function hasLocalWalletCerts(homedirPath) {
  const certDir = resolve(homedirPath, ".config/levicraft-wallet-pass");
  return (
    existsSync(resolve(certDir, "pass.pem")) &&
    existsSync(resolve(certDir, "pass.key")) &&
    existsSync(resolve(certDir, "wwdr.pem"))
  );
}
