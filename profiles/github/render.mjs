import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chunk, escapeHtml, ghApi, loadJson } from "../shared/utils.mjs";

const SHORT_APP_SUBS = {
  linger: "Metal HDR desktop lyrics",
  readout: "HRV, RHR & caffeine curve",
  sugarwatt: "Smart charger telemetry",
  moontide: "Cycle & Watch companion",
  voltyn: "Apple Silicon power",
  glasswitch: "Default browser switcher",
  "codex-viewer": "Codex / Claude log GUI",
  mindnotes: "Floating Markdown notes",
  "utc-time-looker": "Instant UTC converter",
};

export const DIVIDER_MD = [
  '<p align="center">',
  "  <picture>",
  '    <source media="(prefers-color-scheme: dark)" srcset="assets/divider-dark.svg">',
  '    <source media="(prefers-color-scheme: light)" srcset="assets/divider-light.svg">',
  '    <img src="assets/divider-dark.svg" width="100%" alt="">',
  "  </picture>",
  "</p>",
].join("\n");

export function loadConfig(rootDir) {
  return loadJson(resolve(rootDir, "profiles/github/config.json"));
}

export function makeDividerSvg(theme) {
  const stroke = theme === "dark" ? "#30363d" : "#d0d7de";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="12" viewBox="0 0 840 12" role="presentation">
  <line x1="0" y1="6" x2="840" y2="6" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="5 5"/>
</svg>\n`;
}

export function makeAppCardSvg(rootDir, app, theme) {
  const isDark = theme === "dark";
  const bg = isDark ? "#161b22" : "#ffffff";
  const bgGradEnd = isDark ? "#131820" : "#f6f8fa";
  const border = isDark ? "#30363d" : "#d0d7de";
  const titleColor = isDark ? "#f0f6fc" : "#1f2328";
  const subColor = isDark ? "#8b949e" : "#656d76";
  const pillBg = isDark ? "#21262d" : "#f3f4f6";
  const pillBorder = isDark ? "#30363d" : "#d8dee4";
  const pillText = isDark ? "#c9d1d9" : "#424a53";
  const accentPillBg = isDark ? "rgba(56,139,253,0.16)" : "rgba(9,105,218,0.09)";
  const accentPillBorder = isDark ? "rgba(88,166,255,0.35)" : "rgba(9,105,218,0.28)";
  const accentPillText = isDark ? "#79c0ff" : "#0969da";

  const iconB64 = readFileSync(resolve(rootDir, app.icon)).toString("base64");
  const shortName = app.name.en
    .replace(" – Quick Capture", "")
    .replace("Codex Session Viewer", "Codex Viewer");
  const isMultiOrIOS = (app.platforms || []).some((p) => p === "iOS" || p === "watchOS");
  const platText = (app.platforms || []).join(" · ");
  const sub = SHORT_APP_SUBS[app.id] || app.profileSummary.slice(0, 26);

  const pillW = Math.min(172, Math.max(58, platText.length * 6.4 + 18));
  const pillX = (200 - pillW) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="172" viewBox="0 0 200 172" role="img" aria-label="${escapeHtml(app.name.en)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${bgGradEnd}"/>
    </linearGradient>
  </defs>
  <rect x="0.75" y="0.75" width="198.5" height="170.5" rx="16" fill="url(#bg)" stroke="${border}" stroke-width="1.2"/>
  <image href="data:image/png;base64,${iconB64}" x="66" y="16" width="68" height="68"/>
  <text x="100" y="106" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14.5" font-weight="650" fill="${titleColor}">${escapeHtml(shortName)}</text>
  <text x="100" y="125" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11" fill="${subColor}">${escapeHtml(sub)}</text>
  <rect x="${pillX.toFixed(1)}" y="138" width="${pillW.toFixed(1)}" height="20" rx="10" fill="${isMultiOrIOS ? accentPillBg : pillBg}" stroke="${isMultiOrIOS ? accentPillBorder : pillBorder}" stroke-width="0.9"/>
  <text x="100" y="151.5" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace" font-size="10" font-weight="500" fill="${isMultiOrIOS ? accentPillText : pillText}">${escapeHtml(platText)}</text>
</svg>\n`;
}

function renderVectorSquircleIcon(kind) {
  if (kind === "agent-memory") {
    return {
      defs: `<linearGradient id="iconGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#133824"/>
      <stop offset="100%" stop-color="#0b1f15"/>
    </linearGradient>`,
      body: `<g transform="translate(20, 20)">
    <rect width="64" height="64" rx="15" fill="url(#iconGrad)" stroke="#2ea043" stroke-opacity="0.55" stroke-width="1.2"/>
    <rect x="14" y="14" width="30" height="36" rx="5" fill="#1b4d31" stroke="#56d364" stroke-opacity="0.5" stroke-width="1"/>
    <rect x="20" y="19" width="30" height="32" rx="5" fill="#0f2b1c" stroke="#56d364" stroke-width="1.2"/>
    <line x1="26" y1="27" x2="44" y2="27" stroke="#7ee787" stroke-width="2" stroke-linecap="round"/>
    <line x1="26" y1="34" x2="40" y2="34" stroke="#56d364" stroke-opacity="0.75" stroke-width="2" stroke-linecap="round"/>
    <line x1="26" y1="41" x2="36" y2="41" stroke="#56d364" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round"/>
    <circle cx="46" cy="45" r="5" fill="#2ea043"/>
    <path d="M43.8 45 L45.3 46.5 L48.3 43.3" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`,
    };
  }
  if (kind === "codex-delegate") {
    return {
      defs: `<linearGradient id="iconGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38250a"/>
      <stop offset="100%" stop-color="#1c1306"/>
    </linearGradient>`,
      body: `<g transform="translate(20, 20)">
    <rect width="64" height="64" rx="15" fill="url(#iconGrad)" stroke="#d29922" stroke-opacity="0.55" stroke-width="1.2"/>
    <circle cx="19" cy="24" r="7" fill="#5c3d0c" stroke="#f0c351" stroke-width="1.4"/>
    <circle cx="45" cy="40" r="7" fill="#5c3d0c" stroke="#e3b341" stroke-width="1.4"/>
    <path d="M27 24 H39 C43 24 45 26 45 30 V31" fill="none" stroke="#f0c351" stroke-width="2" stroke-linecap="round"/>
    <path d="M42.2 28.5 L45 31.5 L47.8 28.5" fill="none" stroke="#f0c351" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M37 40 H25 C21 40 19 38 19 34 V33" fill="none" stroke="#e3b341" stroke-opacity="0.75" stroke-width="2" stroke-linecap="round"/>
    <path d="M16.2 35.5 L19 32.5 L21.8 35.5" fill="none" stroke="#e3b341" stroke-opacity="0.75" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="19" cy="24" r="2.2" fill="#fff0c2"/>
    <circle cx="45" cy="40" r="2.2" fill="#fff0c2"/>
  </g>`,
    };
  }
  if (kind === "clawd-usage-weather") {
    return {
      defs: `<linearGradient id="iconGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#331829"/>
      <stop offset="100%" stop-color="#181224"/>
    </linearGradient>`,
      body: `<g transform="translate(20, 20)">
    <rect width="64" height="64" rx="15" fill="url(#iconGrad)" stroke="#f78166" stroke-opacity="0.55" stroke-width="1.2"/>
    <circle cx="44" cy="20" r="7" fill="#f5a623" fill-opacity="0.9"/>
    <rect x="18" y="21" width="22" height="15" rx="3" fill="#e07a5f"/>
    <rect x="14" y="26" width="4" height="6" rx="1.5" fill="#e07a5f"/>
    <rect x="40" y="26" width="4" height="6" rx="1.5" fill="#e07a5f"/>
    <rect x="23" y="26" width="3" height="3.5" rx="0.8" fill="#1a1220"/>
    <rect x="32" y="26" width="3" height="3.5" rx="0.8" fill="#1a1220"/>
    <rect x="21" y="36" width="3.5" height="5" rx="1" fill="#e07a5f"/>
    <rect x="27" y="36" width="3.5" height="5" rx="1" fill="#e07a5f"/>
    <rect x="33" y="36" width="3.5" height="5" rx="1" fill="#e07a5f"/>
    <path d="M16 49 H48 C51 49 53 46.8 53 44.3 C53 42 51.2 40.2 48.8 40 C48.2 37.3 45.8 35.5 43 35.5 C40.5 35.5 38.4 37 37.6 39.1 C36.9 38.8 36.1 38.6 35.3 38.6 C32.7 38.6 30.6 40.5 30.3 43 H16 C13.8 43 12 44.3 12 46 C12 47.7 13.8 49 16 49 Z" fill="#f0f6fc" fill-opacity="0.88"/>
  </g>`,
    };
  }
  return {
    defs: "",
    body: `<rect x="20" y="20" width="64" height="64" rx="15" fill="#21262d" stroke="#30363d"/>`,
  };
}

export function makeOssCardSvg(rootDir, proj, theme) {
  const isDark = theme === "dark";
  const bg = isDark ? "#161b22" : "#ffffff";
  const bgGradEnd = isDark ? "#131820" : "#f6f8fa";
  const border = isDark ? "#30363d" : "#d0d7de";
  const titleColor = isDark ? "#f0f6fc" : "#1f2328";
  const subColor = isDark ? "#8b949e" : "#57606a";
  const pillBg = isDark ? "#21262d" : "#f3f4f6";
  const pillBorder = isDark ? "#30363d" : "#d8dee4";
  const pillText = isDark ? "#c9d1d9" : "#424a53";
  const acc = proj.accent[theme];

  let extraDefs = "";
  let iconElement = "";
  if (proj.icon) {
    const iconB64 = readFileSync(resolve(rootDir, proj.icon)).toString("base64");
    const { x: ix, y: iy, size: isize } = proj.iconBox || { x: 20, y: 20, size: 64 };
    iconElement = `  <image href="data:image/png;base64,${iconB64}" x="${ix}" y="${iy}" width="${isize}" height="${isize}"/>`;
  } else {
    const vec = renderVectorSquircleIcon(proj.vectorIcon);
    extraDefs = vec.defs ? `\n    ${vec.defs}` : "";
    iconElement = `  ${vec.body}`;
  }

  let px = 20;
  const pillEls = (proj.pills || [])
    .map((label, idx) => {
      const w = Math.round(label.length * 6.3 + 18);
      const fill = idx === 0 ? acc.bg : pillBg;
      const stroke = idx === 0 ? acc.border : pillBorder;
      const textFill = idx === 0 ? acc.text : pillText;
      const el = `  <rect x="${px}" y="106" width="${w}" height="22" rx="11" fill="${fill}" stroke="${stroke}" stroke-width="0.9"/>
  <text x="${(px + w / 2).toFixed(1)}" y="120.5" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace" font-size="10" font-weight="500" fill="${textFill}">${escapeHtml(label)}</text>`;
      px += w + 8;
      return el;
    })
    .join("\n");

  const badgeW = Math.round(proj.badge.length * 6.0 + 16);
  const badgeX = 402 - 20 - badgeW;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="402" height="146" viewBox="0 0 402 146" role="img" aria-label="${escapeHtml(proj.name)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${bgGradEnd}"/>
    </linearGradient>
    <linearGradient id="topAccent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${acc.glow}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${acc.glow}" stop-opacity="${isDark ? "0.45" : "0.28"}"/>
      <stop offset="100%" stop-color="${acc.glow}" stop-opacity="0"/>
    </linearGradient>${extraDefs}
  </defs>
  <rect x="0.75" y="0.75" width="400.5" height="144.5" rx="16" fill="url(#bg)" stroke="${border}" stroke-width="1.2"/>
  <rect x="28" y="1" width="346" height="1.5" rx="0.75" fill="url(#topAccent)"/>
${iconElement}
  <text x="100" y="39" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif" font-size="16" font-weight="650" fill="${titleColor}">${escapeHtml(proj.name)}</text>
  <rect x="${badgeX}" y="23" width="${badgeW}" height="20" rx="10" fill="${acc.bg}" stroke="${acc.border}" stroke-width="0.9"/>
  <text x="${(badgeX + badgeW / 2).toFixed(1)}" y="36.2" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace" font-size="9.5" font-weight="600" fill="${acc.text}">${escapeHtml(proj.badge)}</text>
  <text x="100" y="61" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12" fill="${subColor}">${escapeHtml(proj.line1)}</text>
  <text x="100" y="79" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12" fill="${subColor}">${escapeHtml(proj.line2)}</text>
${pillEls}
</svg>\n`;
}

function buildDefaultHeader(identity) {
  const email = encodeURIComponent(identity.contact.email);
  const xHandle = encodeURIComponent(identity.handles.x);
  return [
    '<div align="center">',
    "",
    `<img src="assets/header.svg" width="100%" alt="${escapeHtml(identity.name)} — ${escapeHtml(identity.role.en)}">`,
    "",
    "<br>",
    "",
    `<a href="mailto:${escapeHtml(identity.contact.email)}"><img src="https://img.shields.io/badge/Open_to_new_roles-Shanghai_%2F_Remote-2ea043?style=flat-square" alt="Open to new roles"></a> <a href="${escapeHtml(identity.links.portfolio)}"><img src="https://img.shields.io/badge/Portfolio-leizikang.github.io-7cc4ff?style=flat-square" alt="Portfolio"></a> <a href="${escapeHtml(identity.links.blog)}"><img src="https://img.shields.io/badge/Blog-levi--blog-b48cff?style=flat-square" alt="Blog"></a> <a href="${escapeHtml(identity.links.linkedin)}"><img src="https://img.shields.io/badge/LinkedIn-${escapeHtml(identity.handles.linkedin.replace(/-/g, "--"))}-0A66C2?style=flat-square" alt="LinkedIn"></a> <a href="${escapeHtml(identity.links.x)}"><img src="https://img.shields.io/badge/X-${xHandle}-000000?style=flat-square&logo=x&logoColor=white" alt="X"></a> <a href="mailto:${escapeHtml(identity.contact.email)}"><img src="https://img.shields.io/badge/Email-${email}-ff8ab8?style=flat-square" alt="Email"></a>`,
    "",
    "</div>",
  ].join("\n");
}

function renderOpenSourceSection(ctx, config) {
  const ghOss = config.openSource || {};
  const featured = ghOss.featured || [];
  const featuredNames = new Set(featured.map((f) => f.name));
  const extraTools = (ctx.catalog.ossTools || []).filter((t) => !featuredNames.has(t.name));

  const rowBlocks = chunk(featured, 2).map((row) => {
    const anchors = row
      .map(
        (p) =>
          `<a href="${escapeHtml(p.repoUrl)}" title="${escapeHtml(p.titleTooltip)}"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/cards/oss-${p.slug}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/cards/oss-${p.slug}-light.svg"><img src="assets/cards/oss-${p.slug}-dark.svg" width="402" alt="${escapeHtml(p.name)}"></picture></a>`
      )
      .join("&nbsp;&nbsp;");

    const subLinks = row
      .map((p) => {
        const repoPart = `<a href="${escapeHtml(p.repoUrl)}">${escapeHtml(p.name)} Repo</a>`;
        return p.demoUrl
          ? `${repoPart} · <a href="${escapeHtml(p.demoUrl)}">${escapeHtml(p.demoLabel || "Website ↗")}</a>`
          : repoPart;
      })
      .join(" &nbsp;|&nbsp; ");

    return `<p align="center">\n${anchors}\n</p>\n<p align="center">\n<sub>${subLinks}</sub>\n</p>`;
  });

  const lines = [
    ghOss.title || "### 🧩 Open Source Projects",
    "",
    "<!-- OSS:START -->",
    rowBlocks.join("\n"),
  ];

  if (extraTools.length > 0) {
    const names = extraTools.map((t) => t.name).join(", ");
    const bullets = extraTools
      .map((t) => `- [**${t.name}**](${t.url}) — ${t.profileSummary}`)
      .join("\n");
    lines.push(
      "",
      "<details>",
      `<summary>${ghOss.moreSummary || "🛠️ More open-source developer tools"} — ${escapeHtml(names)}</summary>`,
      "<br>",
      "",
      bullets,
      "",
      "</details>"
    );
  }

  lines.push("<!-- OSS:END -->");
  return lines.join("\n");
}

function renderShippedAppsSection(ctx, config) {
  const { catalog } = ctx;
  const cfg = config.shippedApps || {};

  const cardRowsMd = chunk(catalog.apps, 4)
    .map((row) => {
      const items = row
        .map((app) => {
          const plat = (app.platforms || []).join(" · ");
          const tip = escapeHtml(`${app.name.en} — ${app.profileSummary} (${plat})`);
          return `<a href="${escapeHtml(app.primaryUrl)}" title="${tip}"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/cards/${app.id}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/cards/${app.id}-light.svg"><img src="assets/cards/${app.id}-dark.svg" width="196" alt="${escapeHtml(app.name.en)}"></picture></a>`;
        })
        .join("&nbsp;&nbsp;");
      return `<p align="center">\n${items}\n</p>`;
    })
    .join("\n");

  const platformOrder = ["macOS", "iOS", "watchOS"];
  const presentPlatforms = platformOrder.filter((p) =>
    catalog.apps.some((app) => (app.platforms || []).includes(p))
  );
  const platformLabel =
    presentPlatforms.length > 1
      ? `${presentPlatforms.slice(0, -1).join(", ")} &amp; ${presentPlatforms.at(-1)}`
      : presentPlatforms[0] || "Apple platforms";

  const innerParts =
    cfg.collapsible !== false
      ? [
          cfg.defaultOpen ? "<details open>" : "<details>",
          `<summary>${catalog.apps.length} shipped apps across ${platformLabel} — click to expand (or <a href="${catalog.hubUrl}">browse on Portfolio ↗</a>)</summary>`,
          "<br>",
          cardRowsMd,
          "</details>",
        ]
      : [cardRowsMd];

  return [
    "### 🚀 Shipped Apps",
    "",
    "<!-- APPS:START -->",
    ...innerParts,
    "<!-- APPS:END -->",
  ].join("\n");
}

function renderExperienceSection(ctx) {
  const blocks = (ctx.identity.experience || []).map((item) => {
    const heading = item.org
      ? item.role === "Indie Developer"
        ? `**${item.role}** — ${item.org} · \`${item.period}\``
        : `**${item.org}** — ${item.role} · \`${item.period}\``
      : `**${item.role}** · \`${item.period}\``;
    return item.summary ? `${heading}<br>\n<sub>${item.summary}</sub>` : heading;
  });
  return ["### 💼 Experience", "", blocks.join("\n\n")].join("\n");
}

function renderWritingSection(ctx) {
  const groups = (ctx.identity.writing || []).map((g) => {
    const items = g.posts.map((p) => `- [${p.title}](${p.url}) — ${p.summary}`).join("\n");
    return `**${g.group}**\n${items}`;
  });
  return [
    "### ✍️ Engineering write-ups",
    "",
    "Production problems from commercial work, and how I fixed them.",
    "",
    groups.join("\n\n"),
    "",
    `<sub>[All posts on the blog →](${ctx.identity.links.blog})</sub>`,
  ].join("\n");
}

function renderStackSection(ctx) {
  const badges = (ctx.identity.stack || [])
    .map((s) => {
      const label = encodeURIComponent(s.name.replace(/ /g, "_"));
      return `<img src="https://img.shields.io/badge/${label}-${s.color}?style=flat-square&logo=${s.logo}&logoColor=${s.logoColor}" alt="${escapeHtml(s.name)}">`;
    })
    .join("\n");
  return ["### 🧰 Stack", "", "<p>", badges, "</p>"].join("\n");
}

export function buildArtifacts(ctx, existingRemoteReadme = null) {
  const config = loadConfig(ctx.rootDir);
  let headerBlock = null;
  if (existingRemoteReadme) {
    const m = existingRemoteReadme.match(/^[\s\S]*?<\/div>/);
    if (m) headerBlock = m[0].trim();
  }
  if (!headerBlock) headerBlock = buildDefaultHeader(ctx.identity);

  const renderers = {
    openSource: () => renderOpenSourceSection(ctx, config),
    shippedApps: () => renderShippedAppsSection(ctx, config),
    experience: () => renderExperienceSection(ctx),
    writing: () => renderWritingSection(ctx),
    stack: () => renderStackSection(ctx),
  };

  const order = config.sectionsOrder || [
    "openSource",
    "shippedApps",
    "experience",
    "writing",
    "stack",
  ];

  const parts = [headerBlock];
  for (const key of order) {
    const fn = renderers[key];
    if (!fn) throw new Error(`Unknown GitHub section key: ${key}`);
    parts.push("", DIVIDER_MD, "", fn());
  }
  parts.push("");

  const readme = parts.join("\n").replace(/\r\n/g, "\n");
  const files = [
    { path: "README.md", content: readme },
    { path: "assets/divider-dark.svg", content: makeDividerSvg("dark") },
    { path: "assets/divider-light.svg", content: makeDividerSvg("light") },
  ];

  for (const app of ctx.catalog.apps || []) {
    files.push({ path: `assets/cards/${app.id}-dark.svg`, content: makeAppCardSvg(ctx.rootDir, app, "dark") });
    files.push({ path: `assets/cards/${app.id}-light.svg`, content: makeAppCardSvg(ctx.rootDir, app, "light") });
  }

  for (const proj of config.openSource?.featured || []) {
    files.push({
      path: `assets/cards/oss-${proj.slug}-dark.svg`,
      content: makeOssCardSvg(ctx.rootDir, proj, "dark"),
    });
    files.push({
      path: `assets/cards/oss-${proj.slug}-light.svg`,
      content: makeOssCardSvg(ctx.rootDir, proj, "light"),
    });
  }

  return { config, readme, files };
}

export function fetchLiveState(ctx) {
  const config = loadConfig(ctx.rootDir);
  const handle = ctx.identity.handles.github;
  const remoteReadmeObj = ghApi(`repos/${config.repo}/contents/README.md`);
  const remoteReadme = Buffer.from(remoteReadmeObj.content, "base64")
    .toString("utf8")
    .replace(/\r\n/g, "\n");

  const gql = execFileSync(
    "gh",
    [
      "api",
      "graphql",
      "-f",
      `query={ user(login: "${handle}") { pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository { name } } } } }`,
    ],
    { encoding: "utf8" }
  );
  const pinnedLive = (JSON.parse(gql).data?.user?.pinnedItems?.nodes || []).map((n) => n.name);
  return { config, repo: config.repo, remoteReadme, pinnedLive };
}

export function pushArtifacts(ctx, artifacts) {
  const repo = artifacts.config.repo;
  const ref = ghApi(`repos/${repo}/git/ref/heads/main`);
  const parentSha = ref.object.sha;
  const parentCommit = ghApi(`repos/${repo}/git/commits/${parentSha}`);
  const baseTreeSha = parentCommit.tree.sha;

  const treeEntries = artifacts.files.map((f) => {
    const blob = ghApi(`repos/${repo}/git/blobs`, "POST", {
      content: Buffer.from(f.content, "utf8").toString("base64"),
      encoding: "base64",
    });
    return { path: f.path, mode: "100644", type: "blob", sha: blob.sha };
  });

  const newTree = ghApi(`repos/${repo}/git/trees`, "POST", {
    base_tree: baseTreeSha,
    tree: treeEntries,
  });

  const newCommit = ghApi(`repos/${repo}/git/commits`, "POST", {
    message: "chore: sync GitHub Profile from profiles/github",
    tree: newTree.sha,
    parents: [parentSha],
  });

  ghApi(`repos/${repo}/git/refs/heads/main`, "PATCH", {
    sha: newCommit.sha,
    force: false,
  });

  return { sha: newCommit.sha, fileCount: artifacts.files.length };
}
