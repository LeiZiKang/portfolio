import { resolve } from "node:path";
import { interpolate, loadJson, writeFileEnsureDir } from "../shared/utils.mjs";
import { loadConfig as loadGithubConfig } from "../github/render.mjs";

export function loadConfig(rootDir) {
  return loadJson(resolve(rootDir, "profiles/linkedin/config.json"));
}

export function render(ctx) {
  const { identity, catalog, vars } = ctx;
  const config = loadConfig(ctx.rootDir);
  const ghCfg = loadGithubConfig(ctx.rootDir);

  const headline = interpolate(config.headline, vars);
  const ossNames = (ghCfg.openSource?.featured || []).map((p) => p.name).join(", ");
  const appNames = (catalog.apps || []).map((a) => a.name.en).join(", ");

  const about = [
    identity.tagline,
    "",
    identity.bio.commercialSummary,
    "",
    "Independent Apple & Open-Source Work:",
    `• Shipped ${vars.appCount} native Apple apps across macOS, iOS, and watchOS (${appNames}).`,
    `• Maintaining open-source macOS & AI agent tools including ${ossNames}.`,
    "• Writing engineering postmortems on Swift 6 / Metal / XDR HDR, UIKit modularization, Prisma connection-pool resilience, and preview-driven AI workflows.",
    "",
    "Links:",
    `• Portfolio: ${identity.links.portfolio}`,
    `• GitHub: ${identity.links.github}`,
    `• Blog: ${identity.links.blog}`,
    `• Email: ${identity.contact.email}`,
  ].join("\n");

  const headlineOk = headline.length <= config.maxHeadlineChars;
  const aboutOk = about.length <= config.maxAboutChars;

  const featuredMd = (config.featured || [])
    .map((f, i) => `${i + 1}. **${f.title}** — ${f.url}\n   ${f.note}`)
    .join("\n");

  const expMd = (identity.experience || [])
    .map((e) => {
      const title = e.org ? `${e.role} @ ${e.org}` : e.role;
      return `- **${title}** (${e.period})${e.summary ? `\n  ${e.summary}` : ""}`;
    })
    .join("\n");

  const markdown = [
    `# LinkedIn Profile Pack (${config.handle})`,
    "",
    "> Manual opt-in copy pack. Never auto-posted.",
    "",
    `- **Profile**: ${config.url}`,
    `- **Headline length**: ${headline.length} / ${config.maxHeadlineChars} chars (${headlineOk ? "OK" : "EXCEEDS LIMIT"})`,
    `- **About length**: ${about.length} / ${config.maxAboutChars} chars (${aboutOk ? "OK" : "EXCEEDS LIMIT"})`,
    "",
    "## Headline",
    "",
    "```text",
    headline,
    "```",
    "",
    "## About",
    "",
    "```text",
    about,
    "```",
    "",
    "## Featured Links",
    "",
    featuredMd,
    "",
    "## Experience Summary",
    "",
    expMd,
    "",
  ].join("\n");

  return {
    config,
    headline,
    about,
    headlineLength: headline.length,
    aboutLength: about.length,
    maxHeadline: config.maxHeadlineChars,
    maxAbout: config.maxAboutChars,
    ok: headlineOk && aboutOk,
    markdown,
  };
}

export function sync(ctx) {
  const res = render(ctx);
  if (!res.ok) {
    throw new Error(
      `LinkedIn copy exceeds limits (headline ${res.headlineLength}/${res.maxHeadline}, about ${res.aboutLength}/${res.maxAbout})`
    );
  }
  writeFileEnsureDir(resolve(ctx.rootDir, res.config.outputFile), res.markdown);
  return res;
}
