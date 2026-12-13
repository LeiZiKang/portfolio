import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { escapeHtml, loadJson, replaceBlock } from "../shared/utils.mjs";
import { loadConfig as loadGithubConfig } from "../github/render.mjs";

const OSS_ICON_META = {
  BuildBeacon: { src: "assets/icons/oss/buildbeacon.png", scale: "" },
  MacPresentationKit: { src: "assets/icons/oss/mac-presentation-kit.svg", scale: "" },
  "iphone-mirror-use": { src: "assets/icons/oss/iphone-mirror-use.png", scale: " oss-icon--scale-lg" },
  "fuck-anthropic-guard": { src: "assets/icons/oss/fuck-anthropic-guard.png", scale: " oss-icon--scale-md" },
  "agent-memory": { src: "assets/icons/oss/agent-memory.svg", scale: "" },
  "codex-delegate": { src: "assets/icons/oss/codex-delegate.svg", scale: "" },
  "clawd-usage-weather": { src: "assets/icons/oss/clawd-usage-weather.svg", scale: "" },
};

const KIND_LABELS = {
  app: { en: "macOS App", fr: "App macOS", es: "App macOS", zh: "macOS 应用" },
  library: { en: "Swift Package", fr: "Package Swift", es: "Paquete Swift", zh: "Swift 包" },
  agent_tool: { en: "Agent Tool", fr: "Outil Agent", es: "Herramienta Agent", zh: "Agent 工具" },
  web: { en: "Web", fr: "Web", es: "Web", zh: "Web" },
};

const LANG_COLORS = {
  Swift: "#F05138",
  Shell: "#3FB950",
  TypeScript: "#3178C6",
  JavaScript: "#D4A72C",
};

function renderOssIcon(rootDir, tool) {
  const meta = OSS_ICON_META[tool.name];
  if (meta && existsSync(resolve(rootDir, meta.src))) {
    return `<div class="oss-icon-wrap" aria-hidden="true"><img class="oss-icon${meta.scale}" src="${escapeHtml(meta.src)}" alt="" width="48" height="48"></div>`;
  }
  const slug = tool.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  for (const ext of ["png", "svg"]) {
    const candidate = `assets/icons/oss/${slug}.${ext}`;
    if (existsSync(resolve(rootDir, candidate))) {
      return `<div class="oss-icon-wrap" aria-hidden="true"><img class="oss-icon" src="${escapeHtml(candidate)}" alt="" width="48" height="48"></div>`;
    }
  }
  const initials = tool.name
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[\s-_]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");
  return `<div class="oss-icon-wrap oss-icon-fallback" aria-hidden="true"><span>${escapeHtml(initials || "OS")}</span></div>`;
}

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
      const iconHtml = renderOssIcon(rootDir, tool);
      const kindMeta = KIND_LABELS[tool.kind] || KIND_LABELS.agent_tool;
      const langColor = LANG_COLORS[tool.lang] || "#847F77";
      const pts = tool.points
        .map(
          (p) =>
            `        <li data-en="${escapeHtml(p.en)}" data-fr="${escapeHtml(p.fr || p.en)}" data-es="${escapeHtml(p.es || p.en)}" data-zh="${escapeHtml(p.zh)}">${escapeHtml(p.en)}</li>`
        )
        .join("\n");
      const rawWeb = tool.websiteUrl || demoByName.get(tool.name) || null;
      const webUrl = rawWeb && rawWeb.replace(/\/$/, "") !== tool.url.replace(/\/$/, "") ? rawWeb : null;
      const linksHtml = webUrl
        ? `<a class="oss-btn oss-btn-primary" href="${escapeHtml(webUrl)}" rel="noopener" data-en="Website ↗" data-fr="Site web ↗" data-es="Sitio web ↗" data-zh="项目官网 ↗">Website ↗</a><a class="oss-btn" href="${escapeHtml(tool.url)}" rel="noopener">GitHub ↗</a>`
        : `<a class="oss-btn oss-btn-primary" href="${escapeHtml(tool.url)}" rel="noopener">GitHub ↗</a>`;

      return `    <article class="oss-item" data-kind="${escapeHtml(tool.kind)}">
      <div class="oss-top">
        ${iconHtml}
        <div class="oss-head-info">
          <div class="oss-head">
            <h3><a href="${escapeHtml(tool.url)}" rel="noopener">${escapeHtml(tool.name)}</a></h3>
          </div>
          <div class="oss-badges">
            <span class="oss-kind" data-en="${escapeHtml(kindMeta.en)}" data-fr="${escapeHtml(kindMeta.fr)}" data-es="${escapeHtml(kindMeta.es)}" data-zh="${escapeHtml(kindMeta.zh)}">${escapeHtml(kindMeta.en)}</span>
            <span class="oss-lang"><i class="oss-lang-dot" style="--lang-dot:${langColor}" aria-hidden="true"></i>${escapeHtml(tool.lang)}</span>
          </div>
        </div>
      </div>
      <p class="oss-desc" data-en="${escapeHtml(tool.desc.en)}" data-fr="${escapeHtml(tool.desc.fr || tool.desc.en)}" data-es="${escapeHtml(tool.desc.es || tool.desc.en)}" data-zh="${escapeHtml(tool.desc.zh)}">${escapeHtml(tool.desc.en)}</p>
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
