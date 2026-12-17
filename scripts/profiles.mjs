#!/usr/bin/env node
/**
 * Unified Multi-Profile Hub CLI
 *
 * Orchestrates per-platform profile folders under ./profiles/:
 *   - profiles/identity.json (shared public identity)
 *   - profiles/github/       (README + Bento SVG cards + Pinned Repos drift check)
 *   - profiles/portfolio/    (index.html OSS_GRID & scripts/apps-data.js)
 *   - profiles/wallet/       (Apple Wallet .pkpass deck & vCard)
 *   - profiles/blog/         (levi-blog.pages.dev JSON payload & optional --blog-dir sync)
 *   - profiles/x/            (@LeviLeiDev opt-in copy pack with 160-char check)
 *   - profiles/linkedin/     (Headline, About, Featured opt-in copy pack with limit check)
 *
 * Usage:
 *   node scripts/profiles.mjs status [--offline]
 *   node scripts/profiles.mjs diff [--target=github]
 *   node scripts/profiles.mjs preview [--target=x,linkedin,blog,github]
 *   node scripts/profiles.mjs sync [--target=all|portfolio|github|wallet|blog|x|linkedin|social] [--push] [--bridge] [--blog-dir=<path>]
 */

import { execFileSync, spawnSync } from "node:child_process";
import { accessSync, constants, mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  arraysEqual,
  getUnifiedProjects,
  loadSharedContext,
  writeFileEnsureDir,
} from "../profiles/shared/utils.mjs";
import * as githubProfile from "../profiles/github/render.mjs";
import * as portfolioProfile from "../profiles/portfolio/render.mjs";
import * as walletProfile from "../profiles/wallet/render.mjs";
import * as blogProfile from "../profiles/blog/render.mjs";
import * as xProfile from "../profiles/x/render.mjs";
import * as linkedinProfile from "../profiles/linkedin/render.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const ALL_TARGETS = ["portfolio", "github", "wallet", "blog", "x", "linkedin"];

function runLinkedInBridge() {
  const bridge = resolve(homedir(), ".agents/bin/linkedin-bridge");
  try {
    accessSync(bridge, constants.X_OK);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    console.warn("[linkedin] bridge not installed, skipping handoff");
    return;
  }
  execFileSync(bridge, ["sync", "--source-dir", rootDir], { stdio: "inherit" });
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const cmd = args.find((a) => !a.startsWith("-")) || "status";
  const flags = {
    bridge: args.includes("--bridge"),
    push: args.includes("--push"),
    offline: args.includes("--offline"),
    help: args.includes("--help") || args.includes("-h"),
    target: null,
    blogDir: process.env.BLOG_REPO_DIR || null,
  };
  for (const a of args) {
    if (a.startsWith("--target=")) flags.target = a.slice("--target=".length);
    else if (a.startsWith("--blog-dir=")) flags.blogDir = a.slice("--blog-dir=".length);
  }
  return { cmd, flags };
}

function expandTargets(raw, fallback = ALL_TARGETS) {
  if (!raw || raw === "all") return [...fallback];
  const out = new Set();
  for (const part of raw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)) {
    if (part === "all") ALL_TARGETS.forEach((t) => out.add(t));
    else if (part === "social") {
      out.add("x");
      out.add("linkedin");
    } else if (ALL_TARGETS.includes(part)) {
      out.add(part);
    } else {
      throw new Error(`Unknown target "${part}". Valid targets: ${ALL_TARGETS.join(", ")}, social, all`);
    }
  }
  return [...out];
}

function printHelp() {
  console.log(`Unified Multi-Profile Hub CLI

Usage:
  node scripts/profiles.mjs status [--offline]
  node scripts/profiles.mjs taxonomy
  node scripts/profiles.mjs diff [--target=github]
  node scripts/profiles.mjs preview [--target=x,linkedin,blog,github]
  node scripts/profiles.mjs sync [--target=all|portfolio|github|wallet|blog|x|linkedin|social] [--push] [--bridge] [--blog-dir=<path>]

Each platform lives in its own folder under profiles/<platform>/ (config.json + render.mjs).
--push publishes GitHub Profile. --bridge runs the optional local LinkedIn handoff and may notify a workspace.`);
}

function runDiffStrings(labelA, textA, labelB, textB) {
  const tmpDir = resolve(rootDir, "tmp/profiles");
  mkdirSync(tmpDir, { recursive: true });
  const aPath = resolve(tmpDir, ".diff-a.tmp");
  const bPath = resolve(tmpDir, ".diff-b.tmp");
  writeFileSync(aPath, textA, "utf8");
  writeFileSync(bPath, textB, "utf8");
  const res = spawnSync("diff", ["-u", "--label", labelA, "--label", labelB, aPath, bPath], {
    encoding: "utf8",
  });
  return res.stdout || "";
}

const { cmd, flags } = parseArgs(process.argv);
if (flags.help || cmd === "help") {
  printHelp();
  process.exit(0);
}

const ctx = loadSharedContext(rootDir);

if (cmd === "taxonomy") {
  const projects = getUnifiedProjects(ctx);
  const byTier = {};
  const byKind = {};
  for (const p of projects) {
    byTier[p.tier] = (byTier[p.tier] || 0) + 1;
    byKind[p.kind] = (byKind[p.kind] || 0) + 1;
  }
  console.log(`Project Taxonomy (${projects.length} cataloged projects)`);
  console.log(
    `  tier : ${Object.entries(byTier).map(([k, v]) => `${k}=${v}`).join(" · ")}`
  );
  console.log(
    `  kind : ${Object.entries(byKind).map(([k, v]) => `${k}=${v}`).join(" · ")}`
  );
  console.log("─".repeat(92));
  console.log(`${"PROJECT".padEnd(24)} ${"TIER".padEnd(13)} ${"KIND".padEnd(12)} ${"DOMAIN".padEnd(13)} DISTRIBUTION`);
  console.log("─".repeat(92));
  for (const p of projects) {
    console.log(
      `${p.name.padEnd(24)} ${p.tier.padEnd(13)} ${p.kind.padEnd(12)} ${p.domain.padEnd(13)} ${p.distribution.join(", ")}`
    );
  }
  process.exit(0);
}

if (cmd === "status") {
  const pCfg = portfolioProfile.loadConfig(rootDir);
  const ghCfg = githubProfile.loadConfig(rootDir);
  const wStatus = walletProfile.getStatus(ctx);
  const bCfg = blogProfile.loadConfig(rootDir);
  const x = xProfile.render(ctx);
  const li = linkedinProfile.render(ctx);

  const missingWebOss = (ghCfg.openSource?.featured || [])
    .filter((p) => !p.demoUrl)
    .map((p) => p.name);

  console.log(`Multi-Profile Hub — ${ctx.identity.name} (${ctx.vars.appCount} apps · ${ghCfg.openSource.featured.length} featured OSS cards)`);
  console.log("─".repeat(78));
  console.log(`• portfolio : ${pCfg.url} (${pCfg.languages.join("/")} · banner: ${pCfg.activeBanner})`);

  if (flags.offline) {
    console.log(`• github    : ${ghCfg.repo} (offline — skipped live check; ${ghCfg.pinnedRepos.length} pinned repos)`);
  } else {
    try {
      const live = githubProfile.fetchLiveState(ctx);
      const desired = githubProfile.buildArtifacts(ctx, live.remoteReadme);
      const readmeInSync = live.remoteReadme.trim() === desired.readme.trim();
      const pinsInSync = arraysEqual(live.pinnedLive, ghCfg.pinnedRepos || []);
      console.log(
        `• github    : ${live.repo} · README ${readmeInSync ? "in sync ✓" : "DRIFT (run diff / sync --push)"} · Pinned ${pinsInSync ? "in sync ✓" : "DRIFT"}`
      );
      if (!pinsInSync) {
        console.log(`              live pins    : ${live.pinnedLive.join(", ")}`);
        console.log(`              desired pins : ${ghCfg.pinnedRepos.join(", ")}`);
      }
    } catch (err) {
      console.log(`• github    : ${ghCfg.repo} (live check unavailable: ${err.message.split("\n")[0]})`);
    }
  }
  if (missingWebOss.length) {
    console.log(`              OSS cards without web yet: ${missingWebOss.join(", ")}`);
  }

  console.log(
    `• wallet    : ${wStatus.config.url} (editions: ${wStatus.config.editions.join("/")} · default ${wStatus.config.defaultEdition} · certs: ${wStatus.certsReady ? "ready ✓" : "missing"})`
  );
  console.log(`• blog      : ${bCfg.url} (export: ${bCfg.exportFile})`);
  console.log(`• x         : ${x.config.handle} · bio ${x.length}/${x.max} chars (${x.ok ? "OK ✓" : "OVER LIMIT ✗"}) · manual copy pack`);
  console.log(
    `• linkedin  : /in/${li.config.handle} · headline ${li.headlineLength}/${li.maxHeadline} (${li.headlineLength <= li.maxHeadline ? "OK ✓" : "OVER ✗"}) · about ${li.aboutLength}/${li.maxAbout} (${li.aboutLength <= li.maxAbout ? "OK ✓" : "OVER ✗"}) · manual copy pack`
  );
  process.exit(0);
}

if (cmd === "diff") {
  const live = githubProfile.fetchLiveState(ctx);
  const desired = githubProfile.buildArtifacts(ctx, live.remoteReadme);
  const diffOut = runDiffStrings("live:LeiZiKang/README.md", live.remoteReadme, "desired:profiles/github", desired.readme);
  if (!diffOut) console.log("GitHub Profile README: in sync ✓ (0 diffs)");
  else console.log(diffOut);

  const desiredPins = live.config.pinnedRepos || [];
  if (arraysEqual(live.pinnedLive, desiredPins)) {
    console.log(`GitHub Pinned Repos: in sync ✓ (${desiredPins.join(" · ")})`);
  } else {
    console.log("GitHub Pinned Repos DRIFT:");
    console.log(`  live   : ${live.pinnedLive.join(" · ")}`);
    console.log(`  desired: ${desiredPins.join(" · ")}`);
  }
  process.exit(0);
}

if (cmd === "preview") {
  const chosen = expandTargets(flags.target, ["x", "linkedin", "blog"]);
  for (const t of chosen) {
    if (t === "x") {
      const res = xProfile.sync(ctx);
      console.log(res.markdown);
    } else if (t === "linkedin") {
      const res = linkedinProfile.sync(ctx);
      console.log(res.markdown);
    } else if (t === "blog") {
      const res = blogProfile.sync(ctx);
      console.log(`# Blog Profile Payload (${res.config.exportFile})\n\n${res.payload}`);
    } else if (t === "github") {
      const liveReadme = flags.offline ? null : githubProfile.fetchLiveState(ctx).remoteReadme;
      const art = githubProfile.buildArtifacts(ctx, liveReadme);
      writeFileEnsureDir(resolve(rootDir, "tmp/profiles/github-readme.md"), art.readme);
      for (const f of art.files) {
        if (f.path.endsWith(".svg")) {
          writeFileEnsureDir(resolve(rootDir, "tmp/profiles/github-assets", f.path), f.content);
        }
      }
      console.log(`Wrote GitHub preview to tmp/profiles/github-readme.md + ${art.files.length - 1} SVGs in tmp/profiles/github-assets/`);
    }
  }
  process.exit(0);
}

if (cmd === "sync") {
  const chosen = expandTargets(flags.target, ALL_TARGETS);
  for (const t of chosen) {
    if (t === "portfolio") {
      const res = portfolioProfile.sync(ctx);
      console.log(`[portfolio] synced scripts/apps-data.js & index.html (${res.appCount} apps, ${res.ossCount} OSS tools)`);
    } else if (t === "github") {
      const live = flags.offline && !flags.push ? null : githubProfile.fetchLiveState(ctx);
      const art = githubProfile.buildArtifacts(ctx, live?.remoteReadme || null);
      writeFileEnsureDir(resolve(rootDir, "tmp/profiles/github-readme.md"), art.readme);
      if (flags.push) {
        const pushed = githubProfile.pushArtifacts(ctx, art);
        console.log(`[github] pushed ${pushed.fileCount} files to ${art.config.repo} -> commit ${pushed.sha.slice(0, 8)}`);
      } else {
        const inSync = live ? live.remoteReadme.trim() === art.readme.trim() : false;
        console.log(
          `[github] rendered local preview -> tmp/profiles/github-readme.md (${art.files.length} files, ${live ? (inSync ? "matches live ✓" : "differs from live — pass --push to publish") : "offline"})`
        );
      }
      if (live) {
        const desiredPins = art.config.pinnedRepos || [];
        if (!arraysEqual(live.pinnedLive, desiredPins)) {
          console.log(`[github] NOTE: Pinned repos drift (live: ${live.pinnedLive.join(", ")} | desired: ${desiredPins.join(", ")})`);
        }
      }
    } else if (t === "wallet") {
      const res = walletProfile.sync(ctx);
      if (res.skipped) console.log(`[wallet] skipped: ${res.reason}`);
    } else if (t === "blog") {
      const res = blogProfile.sync(ctx, { blogDir: flags.blogDir });
      console.log(`[blog] exported payload -> ${res.config.exportFile}`);
      if (res.syncedPath) console.log(`[blog] synced -> ${res.syncedPath}`);
    } else if (t === "x") {
      const res = xProfile.sync(ctx);
      console.log(`[x] generated manual copy pack -> ${res.config.outputFile} (${res.length}/${res.max} chars)`);
    } else if (t === "linkedin") {
      const res = linkedinProfile.sync(ctx);
      console.log(`[linkedin] generated manual copy pack -> ${res.config.outputFile} + ${res.config.stateOutputFile} (headline ${res.headlineLength}/${res.maxHeadline}, about ${res.aboutLength}/${res.maxAbout})`);
      if (flags.bridge) runLinkedInBridge();
    }
  }
  process.exit(0);
}

console.error(`Unknown command "${cmd}". Run with --help for usage.`);
process.exit(1);
