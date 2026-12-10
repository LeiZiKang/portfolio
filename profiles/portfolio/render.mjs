import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { escapeHtml, loadJson, replaceBlock } from "../shared/utils.mjs";
import { loadConfig as loadGithubConfig } from "../github/render.mjs";

export function loadConfig(rootDir) {
  return loadJson(resolve(rootDir, "profiles/portfolio/config.json"));
}

export function sync(ctx) {
  const { rootDir, catalog } = ctx;
  const htmlPath = resolve(rootDir, "index.html");
  const appsDataPath = resolve(rootDir, "scripts/apps-data.js");
  const ghCfg = loadGithubConfig(rootDir);
  const demoByName = new Map(
    (ghCfg.openSource?.featured || [])
      .filter((p) => p.demoUrl)
      .map((p) => [p.name, p.demoUrl])
  );

  const portfolioApps = catalog.apps.map((app) => ({
    id: app.id,
    num: app.num,
    tier: app.tier,
    kind: app.kind,
    domain: app.domain,
    platforms: app.platforms,
    distribution: app.distribution,
    name: app.name,
    cat: app.cat,
    tag: app.tag,
    year: app.year,
    meta: app.meta,
    icon: app.icon,
    img: app.img,
    alt: app.alt,
    desc: app.desc,
    tech: app.tech,
    notes: app.notes,
    links: app.links,
  }));

  const ossHtml = catalog.ossTools
    .map((tool) => {
      const pts = tool.points
        .map(
          (p) =>
            `        <li data-en="${escapeHtml(p.en)}" data-fr="${escapeHtml(p.fr || p.en)}" data-zh="${escapeHtml(p.zh)}">${escapeHtml(p.en)}</li>`
        )
        .join("\n");
      const webUrl = tool.websiteUrl || demoByName.get(tool.name) || null;
      const linksHtml = webUrl
        ? `<a href="${escapeHtml(webUrl)}" rel="noopener">${escapeHtml(webUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""))} ↗</a> · <a href="${escapeHtml(tool.url)}" rel="noopener">GitHub ↗</a>`
        : `<a href="${escapeHtml(tool.url)}" rel="noopener">${escapeHtml(tool.displayUrl)}</a>`;
      return `    <article class="oss-item">
      <div class="oss-head">
        <h3><a href="${escapeHtml(tool.url)}" rel="noopener">${escapeHtml(tool.name)}</a></h3>
        <span class="oss-lang">${escapeHtml(tool.lang)}</span>
      </div>
      <p data-en="${escapeHtml(tool.desc.en)}" data-fr="${escapeHtml(tool.desc.fr || tool.desc.en)}" data-zh="${escapeHtml(tool.desc.zh)}">${escapeHtml(tool.desc.en)}</p>
      <ul class="oss-points">
${pts}
      </ul>
      <div class="oss-link">${linksHtml}</div>
    </article>`;
    })
    .join("\n\n");

  let appsDataJs = readFileSync(appsDataPath, "utf8");
  appsDataJs = replaceBlock(
    appsDataJs,
    "// APPS_DATA:START",
    "// APPS_DATA:END",
    `var APPS_DATA = ${JSON.stringify(portfolioApps, null, 2)};`
  );
  writeFileSync(appsDataPath, appsDataJs, "utf8");

  let html = readFileSync(htmlPath, "utf8");
  html = replaceBlock(html, "<!-- OSS_GRID:START -->", "<!-- OSS_GRID:END -->", ossHtml);
  writeFileSync(htmlPath, html, "utf8");

  return { appCount: portfolioApps.length, ossCount: catalog.ossTools.length };
}
