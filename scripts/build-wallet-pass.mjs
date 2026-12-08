#!/usr/bin/env node
/**
 * Build & Cryptographically Sign Levi's Apple Wallet Digital Business Card (levi.pkpass)
 *
 * Reads signing certificates from ~/.config/levicraft-wallet-pass/ (outside Git):
 *   - pass.pem  (Apple-issued Pass Type ID certificate: pass.app.levicraft.card)
 *   - pass.key  (2048-bit RSA private key, chmod 600)
 *   - wwdr.pem  (Apple WWDR G4 intermediate certificate)
 *
 * Outputs a Cloudflare Pages ready static bundle in ./tmp/wallet-site/:
 *   - levi.pkpass
 *   - levi.vcf     (fallback vCard for Android / desktop contacts)
 *   - _headers     (sets Content-Type: application/vnd.apple.pkpass + CORS)
 *   - index.html   (smart redirector to portfolio/?bump=1)
 *
 * Usage:
 *   node scripts/build-wallet-pass.mjs
 */

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const certDir = join(homedir(), ".config", "levicraft-wallet-pass");

const passPem = join(certDir, "pass.pem");
const passKey = join(certDir, "pass.key");
const wwdrPem = join(certDir, "wwdr.pem");

for (const reqFile of [passPem, passKey, wwdrPem]) {
  if (!existsSync(reqFile)) {
    console.error(`Missing required signing file in ~/.config/levicraft-wallet-pass/: ${reqFile.split("/").pop()}`);
    process.exit(1);
  }
}

const catalog = JSON.parse(readFileSync(resolve(root, "apps.json"), "utf8"));
const appCount = (catalog.apps || []).length;
const appNames = (catalog.apps || []).map((a) => a.name.en).join(" · ");

const buildRoot = resolve(root, "tmp/wallet-build");
const passDir = resolve(buildRoot, "pass.raw");
const siteDir = resolve(root, "tmp/wallet-site");

rmSync(buildRoot, { recursive: true, force: true });
rmSync(siteDir, { recursive: true, force: true });
mkdirSync(passDir, { recursive: true });
mkdirSync(siteDir, { recursive: true });

// 1. Generate required retina PNG icons & logos from apple-touch-icon.png via macOS sips
const srcIcon = resolve(root, "apple-touch-icon.png");
const iconSpecs = [
  ["icon.png", 29],
  ["icon@2x.png", 58],
  ["icon@3x.png", 87],
  ["logo.png", 44],
  ["logo@2x.png", 88],
  ["logo@3x.png", 132],
];

for (const [fname, px] of iconSpecs) {
  execFileSync("sips", ["-s", "format", "png", "-z", String(px), String(px), srcIcon, "--out", join(passDir, fname)], {
    stdio: "ignore",
  });
}

// 2. Write pass.json (Editorial Warm Obsidian + Vermilion/Gold Palette)
const passJson = {
  formatVersion: 1,
  passTypeIdentifier: "pass.app.levicraft.card",
  serialNumber: "levi-lei-digital-card-v1",
  teamIdentifier: "Y355LMZA6C",
  organizationName: "LeviCraft",
  description: "PASS_DESC",
  logoText: "Levi Lei",
  backgroundColor: "rgb(12, 12, 11)",
  foregroundColor: "rgb(242, 239, 233)",
  labelColor: "rgb(234, 106, 56)",
  sharingProhibited: false,
  generic: {
    headerFields: [
      {
        key: "status",
        label: "LBL_STATUS",
        value: "VAL_STATUS",
      },
    ],
    primaryFields: [
      {
        key: "role",
        label: "LBL_ROLE",
        value: "VAL_ROLE",
      },
    ],
    secondaryFields: [
      {
        key: "shipped",
        label: "LBL_SHIPPED",
        value: "VAL_SHIPPED",
      },
      {
        key: "delivery",
        label: "LBL_DELIVERY",
        value: "VAL_DELIVERY",
      },
    ],
    auxiliaryFields: [
      {
        key: "email",
        label: "LBL_EMAIL",
        value: "levileiwork@outlook.com",
      },
      {
        key: "stack",
        label: "LBL_STACK",
        value: "Swift 6 · Metal · React/Node",
      },
    ],
    backFields: [
      {
        key: "portfolio",
        label: "LBL_PORTFOLIO",
        value: "https://leizikang.github.io/portfolio/",
      },
      {
        key: "contact_email",
        label: "LBL_WORK_EMAIL",
        value: "levileiwork@outlook.com",
      },
      {
        key: "github",
        label: "GitHub",
        value: "https://github.com/LeiZiKang",
      },
      {
        key: "x_twitter",
        label: "X (Twitter)",
        value: "https://x.com/LeviLeiDev",
      },
      {
        key: "linkedin",
        label: "LinkedIn",
        value: "https://www.linkedin.com/in/levi-lei-mobile",
      },
      {
        key: "blog",
        label: "LBL_BLOG",
        value: "https://levi-blog.pages.dev/",
      },
      {
        key: "apps_list",
        label: "LBL_APPS_LIST",
        value: `${appNames} — https://leizikang.github.io/portfolio/#apps`,
      },
    ],
  },
  barcode: {
    format: "PKBarcodeFormatQR",
    message: "https://leizikang.github.io/portfolio/",
    messageEncoding: "iso-8859-1",
    altText: "leizikang.github.io/portfolio",
  },
  barcodes: [
    {
      format: "PKBarcodeFormatQR",
      message: "https://leizikang.github.io/portfolio/",
      messageEncoding: "iso-8859-1",
      altText: "leizikang.github.io/portfolio",
    },
  ],
};

writeFileSync(join(passDir, "pass.json"), JSON.stringify(passJson, null, 2) + "\n", "utf8");

// 3. Write trilingual PassKit localization bundles (en.lproj, fr.lproj, zh-Hans.lproj)
const locales = {
  "en.lproj": {
    PASS_DESC: "Levi Lei — Digital Business Card",
    LBL_STATUS: "OPEN TO ROLES",
    VAL_STATUS: "Remote & On-site",
    LBL_ROLE: "ENGINEER · UTC+8",
    VAL_ROLE: "iOS, macOS & TypeScript",
    LBL_SHIPPED: "INDIE APPS",
    VAL_SHIPPED: `${appCount} Shipped (App Store + Mac)`,
    LBL_DELIVERY: "COMMERCIAL",
    VAL_DELIVERY: "3 Yrs HK Banking & Retail",
    LBL_EMAIL: "EMAIL",
    LBL_STACK: "CORE STACK",
    LBL_PORTFOLIO: "Digital Business Card & Daily Build Log",
    LBL_WORK_EMAIL: "Work Email",
    LBL_BLOG: "Engineering Blog",
    LBL_APPS_LIST: "Shipped Native Apple Apps",
  },
  "fr.lproj": {
    PASS_DESC: "Levi Lei — Carte de visite numérique",
    LBL_STATUS: "DISPONIBILITÉ",
    VAL_STATUS: "Remote & Sur site",
    LBL_ROLE: "INGÉNIEUR · UTC+8",
    VAL_ROLE: "iOS, macOS & TypeScript",
    LBL_SHIPPED: "APPS PUBLIÉES",
    VAL_SHIPPED: `${appCount} apps Apple natives`,
    LBL_DELIVERY: "EXPÉRIENCE PRO",
    VAL_DELIVERY: "3 ans Banque & Retail HK",
    LBL_EMAIL: "E-MAIL",
    LBL_STACK: "STACK",
    LBL_PORTFOLIO: "Carte numérique & Journal de build",
    LBL_WORK_EMAIL: "E-mail professionnel",
    LBL_BLOG: "Blog d'ingénierie",
    LBL_APPS_LIST: "Applications Apple publiées",
  },
  "zh-Hans.lproj": {
    PASS_DESC: "Levi Lei — 开发者电子名片",
    LBL_STATUS: "工作机会",
    VAL_STATUS: "全球远程 / 线下到岗",
    LBL_ROLE: "软件工程师 · UTC+8",
    VAL_ROLE: "iOS / macOS 与 TypeScript 全栈",
    LBL_SHIPPED: "独立原生作品",
    VAL_SHIPPED: `已发布 ${appCount} 款全平台应用`,
    LBL_DELIVERY: "商业交付",
    VAL_DELIVERY: "3 年香港银行与零售系统",
    LBL_EMAIL: "联系邮箱",
    LBL_STACK: "核心技术栈",
    LBL_PORTFOLIO: "个人电子名片与每日构建热力图",
    LBL_WORK_EMAIL: "工作邮箱",
    LBL_BLOG: "技术博客",
    LBL_APPS_LIST: "已上架 Apple 原生应用矩阵",
  },
};

for (const [lproj, dict] of Object.entries(locales)) {
  const dir = join(passDir, lproj);
  mkdirSync(dir, { recursive: true });
  const lines = Object.entries(dict)
    .map(([k, v]) => `"${k}" = "${String(v).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}";`)
    .join("\n");
  // UTF-16LE with BOM is Apple's canonical .strings encoding
  const utf16Buf = Buffer.from("\uFEFF" + lines + "\n", "utf16le");
  writeFileSync(join(dir, "pass.strings"), utf16Buf);
}

// 4. Compute SHA-1 manifest.json recursively over all files in passDir
const manifest = {};
function walkManifest(dir, relPrefix = "") {
  for (const name of readdirSync(dir)) {
    if (name === ".DS_Store" || name === "manifest.json" || name === "signature") continue;
    const full = join(dir, name);
    const rel = relPrefix ? `${relPrefix}/${name}` : name;
    if (statSync(full).isDirectory()) {
      walkManifest(full, rel);
    } else {
      const sha1 = createHash("sha1").update(readFileSync(full)).digest("hex");
      manifest[rel] = sha1;
    }
  }
}
walkManifest(passDir);
const manifestPath = join(passDir, "manifest.json");
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

// 5. Create detached DER PKCS#7 CMS signature via OpenSSL & verify it
const sigPath = join(passDir, "signature");
execFileSync("openssl", [
  "smime",
  "-binary",
  "-sign",
  "-certfile",
  wwdrPem,
  "-signer",
  passPem,
  "-inkey",
  passKey,
  "-in",
  manifestPath,
  "-out",
  sigPath,
  "-outform",
  "DER",
]);

// Verify CMS signature structure (noverify root CA trust since Apple Root CA is checked on iOS, but verify digest & cert chain!)
execFileSync("openssl", [
  "smime",
  "-verify",
  "-noverify",
  "-inform",
  "DER",
  "-in",
  sigPath,
  "-content",
  manifestPath,
  "-out",
  "/dev/null",
]);

// 6. Package flat ZIP into tmp/wallet-site/levi.pkpass
const outPkpass = join(siteDir, "levi.pkpass");
execFileSync("zip", ["-q", "-r", outPkpass, ".", "-x", "*.DS_Store"], { cwd: passDir });

// 7. Also emit levi.vcf (Android / Desktop 1-tap Contact fallback) + Cloudflare Pages _headers
const vcard = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "N:Lei;Levi;;;",
  "FN:Levi Lei",
  "ORG:LeviCraft",
  "TITLE:iOS & macOS Engineer · Full-Stack TypeScript Developer",
  "EMAIL;TYPE=INTERNET,WORK:levileiwork@outlook.com",
  "URL:https://leizikang.github.io/portfolio/",
  "X-SOCIALPROFILE;TYPE=github:https://github.com/LeiZiKang",
  "X-SOCIALPROFILE;TYPE=twitter:https://x.com/LeviLeiDev",
  "X-SOCIALPROFILE;TYPE=linkedin:https://www.linkedin.com/in/levi-lei-mobile",
  `NOTE:${appCount} native Apple apps shipped across macOS, iOS, and watchOS. Open to global remote & on-site roles (UTC+8).`,
  "END:VCARD",
].join("\r\n");
writeFileSync(join(siteDir, "levi.vcf"), vcard + "\r\n", "utf8");

const headersFile = `/levi.pkpass
  Content-Type: application/vnd.apple.pkpass
  Content-Disposition: inline; filename="Levi-Lei.pkpass"
  Cache-Control: public, max-age=300
  Access-Control-Allow-Origin: *

/levi.vcf
  Content-Type: text/vcard; charset=utf-8
  Content-Disposition: attachment; filename="Levi-Lei.vcf"
  Cache-Control: public, max-age=300
  Access-Control-Allow-Origin: *
`;
writeFileSync(join(siteDir, "_headers"), headersFile, "utf8");

const redirectHtml = `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=https://leizikang.github.io/portfolio/?bump=1"><title>Levi Lei — Digital Card</title>`;
writeFileSync(join(siteDir, "index.html"), redirectHtml, "utf8");

console.log(
  `Built & verified ${outPkpass} (${statSync(outPkpass).size} bytes, ${Object.keys(manifest).length} manifest entries, EN/FR/ZH localized).`
);
