#!/usr/bin/env node
/**
 * Backwards-Compatible Portfolio & GitHub Profile Sync Entrypoint
 *
 * Delegates to the per-platform renderers under ./profiles/:
 *   - profiles/portfolio/render.mjs
 *   - profiles/github/render.mjs
 *
 * Usage:
 *   node scripts/sync-profile.mjs
 *   node scripts/sync-profile.mjs --push-github-profile
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadSharedContext } from "../profiles/shared/utils.mjs";
import * as portfolioProfile from "../profiles/portfolio/render.mjs";
import * as githubProfile from "../profiles/github/render.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const pushGithubProfile = process.argv.includes("--push-github-profile");

const ctx = loadSharedContext(rootDir);
const res = portfolioProfile.sync(ctx);
console.log(`Synced scripts/apps-data.js & index.html: ${res.appCount} apps, ${res.ossCount} OSS tools.`);

if (pushGithubProfile) {
  const live = githubProfile.fetchLiveState(ctx);
  const artifacts = githubProfile.buildArtifacts(ctx, live.remoteReadme);
  const pushed = githubProfile.pushArtifacts(ctx, artifacts);
  console.log(
    `Atomically synced GitHub Profile (${pushed.fileCount} files) -> commit ${pushed.sha.slice(0, 8)}`
  );
}
