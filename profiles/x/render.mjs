import { resolve } from "node:path";
import { interpolate, loadJson, writeFileEnsureDir } from "../shared/utils.mjs";

export function loadConfig(rootDir) {
  return loadJson(resolve(rootDir, "profiles/x/config.json"));
}

export function render(ctx) {
  const config = loadConfig(ctx.rootDir);
  const bio = interpolate(config.bio, ctx.vars);
  const ok = bio.length <= config.maxBioChars;
  const markdown = [
    `# X Profile Pack (${config.handle})`,
    "",
    `> Manual opt-in copy pack. Never auto-posted.`,
    "",
    `- **Handle**: \`${config.handle}\` (${config.url})`,
    `- **Location**: \`${config.location}\``,
    `- **Website**: ${config.website}`,
    `- **Bio length**: ${bio.length} / ${config.maxBioChars} chars (${ok ? "OK" : "EXCEEDS LIMIT"})`,
    "",
    "## Bio",
    "",
    "```text",
    bio,
    "```",
    "",
  ].join("\n");
  return { config, bio, length: bio.length, max: config.maxBioChars, ok, markdown };
}

export function sync(ctx) {
  const res = render(ctx);
  if (!res.ok) throw new Error(`X bio exceeds ${res.max} chars (${res.length})`);
  writeFileEnsureDir(resolve(ctx.rootDir, res.config.outputFile), res.markdown);
  return res;
}
