import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { getUnifiedProjects, loadJson, writeFileEnsureDir } from "../shared/utils.mjs";
import { loadConfig as loadGithubConfig } from "../github/render.mjs";

export function loadConfig(rootDir) {
  return loadJson(resolve(rootDir, "profiles/blog/config.json"));
}

export function renderPayload(ctx) {
  const { identity, taxonomy, catalog } = ctx;
  const ghCfg = loadGithubConfig(ctx.rootDir);
  return {
    schemaVersion: 2,
    generatedFrom: "portfolio/profiles",
    taxonomy: taxonomy.axes,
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
    projects: getUnifiedProjects(ctx),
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
      tier: a.tier,
      kind: a.kind,
      domain: a.domain,
      platforms: a.platforms,
      distribution: a.distribution,
      primaryUrl: a.primaryUrl,
      websiteUrl: a.websiteUrl || null,
      summary: a.profileSummary,
      tag: a.tag,
    })),
    ossTools: (catalog.ossTools || []).map((t) => ({
      name: t.name,
      tier: t.tier,
      kind: t.kind,
      domain: t.domain,
      platforms: t.platforms,
      distribution: t.distribution,
      lang: t.lang,
      url: t.url,
      websiteUrl: t.websiteUrl || null,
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
