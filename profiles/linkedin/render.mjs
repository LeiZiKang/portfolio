import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { interpolate, loadJson, writeFileEnsureDir } from "../shared/utils.mjs";
import { loadConfig as loadGithubConfig } from "../github/render.mjs";

export function loadConfig(rootDir) {
  return loadJson(resolve(rootDir, "profiles/linkedin/config.json"));
}

export function render(ctx) {
  const { rootDir, identity, catalog } = ctx;
  const config = loadConfig(rootDir);
  const ghCfg = loadGithubConfig(rootDir);
  const approved = new Set(config.approvedProjects);
  for (const name of config.excludedOssNames) approved.delete(name);

  const apps = catalog.apps.filter(a => approved.has(a.name.en) && ["commercial", "hybrid"].includes(a.tier));
  const oss = catalog.ossTools.filter(p => approved.has(p.name));
  const ossNames = new Set([...oss, ...ghCfg.openSource.featured].map(p => p.name).filter(n => approved.has(n)));
  const shippedApps = [...apps.map(a => a.name.en), ...oss.filter(p => p.kind === "app").map(p => p.name)];
  const counts = {
    pitchableAppCount: shippedApps.length,
    appStoreCount: apps.filter(a => a.distribution.includes("app_store")).length,
  };
  const vars = { ...ctx.vars, ...counts };
  const headline = interpolate(config.headline, vars);
  const customLink = { ...config.customLink, title: interpolate(config.customLink.title, vars) };
  const { presentExperience: role, featured, spokenLanguages, pinnedSkills, openToWork } = config;
  const about = [
    identity.bio.commercialSummary,
    "",
    "I built modular UIKit features in Swift and Objective-C, helped a push service recover from a 49× traffic spike and built a drag-and-drop form editor with React.",
    "",
    `I’ve shipped ${counts.pitchableAppCount} apps across iOS, macOS and watchOS, including ${counts.appStoreCount} on the App Store.`,
    `My open-source projects include ${[...ossNames].join(", ")}.`,
    "",
    `Portfolio: ${identity.links.portfolio}`,
    `GitHub: ${identity.links.github}`,
    `Blog: ${identity.links.blog}`,
    `Email: ${identity.contact.email}`,
  ].join("\n");

  const banner = readFileSync(resolve(rootDir, config.coverBanner));
  if (banner.toString("ascii", 1, 4) !== "PNG" || banner.readUInt32BE(16) !== 3168 || banner.readUInt32BE(20) !== 792) {
    throw new Error("Expected a 3168×792 PNG cover master");
  }
  const state = {
    schemaVersion: 1, updatedAt: new Date().toISOString(), url: config.url, handle: config.handle,
    counts, shippedApps, headline, about, presentExperience: role, featured, pinnedSkills,
    spokenLanguages, primaryLanguage: config.primaryLanguage, openToWork, customLink,
    coverBanner: config.coverBanner,
    coverBannerSha256: createHash("sha256").update(banner).digest("hex"),
  };
  const markdown = [
    `# LinkedIn Profile Pack (${state.handle})`,
    "> Manual copy only. Sync never edits LinkedIn.",
    `[Profile](${state.url}) · Headline ${headline.length}/${config.maxHeadlineChars} · About ${about.length}/${config.maxAboutChars}`,
    "## Headline", headline,
    "## About", about,
    "## Present Experience",
    `**${role.title}** @ ${role.company} (${role.period})`,
    role.bullets.map(b => `- ${b}`).join("\n"),
    "## Previous Experience",
    identity.experience.filter(e => e.summary).map(e =>
      `- **${e.role}**${e.org ? " @ " + e.org : ""} (${e.period})\n  ${e.summary}`
    ).join("\n"),
    "## Featured",
    featured.map((f, i) => `${i + 1}. [${f.title}](${f.url})\n   ${f.note}`).join("\n"),
    "## Pinned Skills", pinnedSkills.join(" · "),
    "## Languages", `Profile language: ${state.primaryLanguage}`,
    spokenLanguages.map(l => `- ${l.name} — ${l.proficiency}`).join("\n"),
    "## Open to Work",
    [openToWork.titles, openToWork.workplaces, openToWork.locations].map(items => items.join(" · ")).join("\n\n"),
    "## Custom Link", `[${customLink.title}](${customLink.url})`,
    "## Cover Banner", `[Approved 2× master](../../${state.coverBanner})`,
    ...(process.platform === "darwin" ? ["[1584×396 upload](linkedin-cover-1584x396.png)"] : []),
  ].join("\n\n") + "\n";

  const output = (markdown + JSON.stringify(state)).toLowerCase();
  if (config.excludedOssNames.some(name => output.includes(name.toLowerCase()))) {
    throw new Error("Excluded project found in LinkedIn copy");
  }
  return {
    config, state, headline, about, markdown,
    headlineLength: headline.length, aboutLength: about.length,
    maxHeadline: config.maxHeadlineChars, maxAbout: config.maxAboutChars,
    ok: headline.length <= config.maxHeadlineChars && about.length <= config.maxAboutChars,
  };
}

export function sync(ctx) {
  const res = render(ctx);
  if (!res.ok) {
    throw new Error(
      `LinkedIn copy exceeds limits (headline ${res.headlineLength}/${res.maxHeadline}, about ${res.aboutLength}/${res.maxAbout})`
    );
  }
  const output = resolve(ctx.rootDir, res.config.outputFile);
  if (process.platform === "darwin") {
    mkdirSync(dirname(output), { recursive: true });
    execFileSync("/usr/bin/sips", [
      "-z", "396", "1584", resolve(ctx.rootDir, res.state.coverBanner),
      "--out", resolve(dirname(output), "linkedin-cover-1584x396.png"),
    ]);
  }
  writeFileEnsureDir(output, res.markdown);
  writeFileEnsureDir(resolve(ctx.rootDir, res.config.stateOutputFile), JSON.stringify(res.state, null, 2) + "\n");
  return res;
}
