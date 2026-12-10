import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadJson, writeFileEnsureDir } from "../shared/utils.mjs";
import { loadConfig as loadGithubConfig } from "../github/render.mjs";

export function loadConfig(rootDir) {
  return loadJson(resolve(rootDir, "profiles/blog/config.json"));
}

export function renderPayload(ctx) {
  const { identity, catalog } = ctx;
  const ghCfg = loadGithubConfig(ctx.rootDir);
  return {
    schemaVersion: 1,
    generatedFrom: "portfolio/profiles",
    identity: {
      name: identity.name,
      shortName: identity.shortName,
      role: identity.role,
      tagline: identity.tagline,
      availability: identity.availability,
      contact: identity.contact,
      handles: identity.handles,
      links: identity.links,
      bio: identity.bio,
    },
    featuredOpenSource: (ghCfg.openSource?.featured || []).map((p) => ({
      name: p.name,
      slug: p.slug,
      repoUrl: p.repoUrl,
      demoUrl: p.demoUrl || null,
      summary: p.titleTooltip,
      tags: p.pills,
    })),
    pinnedRepos: ghCfg.pinnedRepos || [],
    appsCount: (catalog.apps || []).length,
    apps: (catalog.apps || []).map((a) => ({
      id: a.id,
      name: a.name,
      platforms: a.platforms,
      primaryUrl: a.primaryUrl,
      summary: a.profileSummary,
      tag: a.tag,
    })),
    ossTools: (catalog.ossTools || []).map((t) => ({
      name: t.name,
      lang: t.lang,
      url: t.url,
      summary: t.profileSummary,
      desc: t.desc,
    })),
    stack: (identity.stack || []).map((s) => s.name),
  };
}

export function sync(ctx, { blogDir = null } = {}) {
  const config = loadConfig(ctx.rootDir);
  const payload = JSON.stringify(renderPayload(ctx), null, 2) + "\n";
  const exportPath = resolve(ctx.rootDir, config.exportFile);
  writeFileEnsureDir(exportPath, payload);

  let syncedPath = null;
  if (blogDir) {
    if (!existsSync(blogDir)) throw new Error(`--blog-dir does not exist: ${blogDir}`);
    syncedPath = resolve(blogDir, config.repoRelativeDataPath);
    writeFileEnsureDir(syncedPath, payload);
  }
  return { config, exportPath, syncedPath, payload };
}
