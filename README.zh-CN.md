<div align="center">

# Levi Lei — 个人电子名片与多平台 Profile 中台

**零构建、三语（`EN / FR / 中`）静态个人作品集、可切换主题引擎与跨平台 Profile 同步中台，托管于 GitHub Pages。**

[English](README.md) · **简体中文**

[![线上访问](https://img.shields.io/badge/Live_Site-leizikang.github.io%2Fportfolio-C2410C?style=flat-square)](https://leizikang.github.io/portfolio/)
[![三语支持](https://img.shields.io/badge/i18n-EN_%2F_FR_%2F_%E4%B8%AD-151413?style=flat-square)](https://leizikang.github.io/portfolio/)
[![零构建](https://img.shields.io/badge/Stack-Zero--Build_HTML%2FCSS%2FJS-15803D?style=flat-square)](#目录结构)

<br>

<a href="https://leizikang.github.io/portfolio/">
  <img src="assets/og.jpg" alt="Levi Lei Portfolio 广告牌预览" width="760">
</a>

</div>

---

## 核心特性

- **暖纸 / 暖曜石编辑美学**：浅色暖纸（`#F6F4EF`）与深色暖曜石（`#0C0C0B`），完整支持 `EN / FR / 中` 三语切换，零打包工具、零前端框架依赖。
- **独立作品交互预览台（`01 · 独立作品`）**：按平台筛选（全平台 / macOS / iOS & watchOS）与右侧粘性实景预览，数据源统一来自 `apps.json`。
- **52 周每日构建热力图（`02 · 每日动态`）**：标准 52 周 GitHub 比例热力图（`53 × 7`，数据源 `activity.json`），支持悬浮摘要、点击固定详情，以及冬夜圣诞模式下的「高活跃推送日物理裂冰」效果。
- **清晰可读的编辑卡片体系（`03`–`05`）**：商业项目交付、早期 iOS 经历、工程实践文章与开源 / AI 开发者工具全部卡片化，开源项目全员配齐真实 App 图标或定制矢量 Squircle 图标（`assets/icons/oss/`）。
- **站长 / Agent 独占主题系统（`themes/registry.json`）**：将「自由大变的顶部广告牌块（`banners/<slug>.html`）」与「结构稳定的正文页（克制明暗 Token + 可选 WebGL 氛围特效 `scripts/seasonal.js`）」解耦；访客始终看到当前发布的 `activeTheme`，通过 CLI 一键切换。
- **多平台 Profile 统一中台（`profiles/`）**：基于共享的 `profiles/identity.json` 与三轴项目分类规范（`profiles/taxonomy.json`），联动同步 `portfolio`、`github`（Bento SVG 卡片与 README）、`wallet`（Apple 钱包 `.pkpass` 名片组）、`blog` 数据导出、`x` 与 `linkedin`。

## 目录结构

```text
├── index.html                  # 三语语义骨架（首屏零请求内联广告牌与热力图）
├── styles/main.css             # 暖纸 / 暖曜石设计 Token、卡片与响应式排版
├── themes/registry.json        # 站长 / 自治 Agent 控制的 activeTheme、广告牌与配色 Token
├── banners/<slug>.html         # 可自由替换的顶部广告牌模块
├── apps.json                   # 公开独立应用与开源工具目录
├── activity.json               # 52 周三语每日构建记录
├── assets/                     # 应用截图、图标、开源工具图标、物理裂冰 SVG 与 OG 分享图
├── profiles/
│   ├── identity.json           # 跨平台共享公开资料、链接与技术栈
│   ├── taxonomy.json           # 三轴项目类型规范（tier × kind × distribution + domain）
│   └── {github,portfolio,wallet,blog,x,linkedin}/
└── scripts/                    # 零依赖 Node.js 同步与校验脚本
```

## 常用命令

```bash
# 查看或切换当前线上主题（自动写入 index.html、themes-data.js 并内联对应广告牌）
node scripts/sync-theme.mjs --list
node scripts/sync-theme.mjs --theme=christmas   # 或 editorial | newyear

# 同步 52 周每日构建热力图（activity.json -> index.html）
node scripts/sync-activity.mjs

# 从当前启用的顶部广告牌重新渲染 1200×630 OG 分享图
node scripts/sync-og.mjs

# 多平台 Profile 统一管理（健康检查、差异对比、本地同步与推送 GitHub Profile）
node scripts/profiles.mjs status
node scripts/profiles.mjs taxonomy
node scripts/profiles.mjs sync --target=all
node scripts/profiles.mjs sync --target=linkedin
# 可选的本地同步，可能通知已连接的工作区。不会修改 LinkedIn 线上资料。
node scripts/profiles.mjs sync --target=linkedin --bridge
node scripts/profiles.mjs sync --target=github --push

# 全量完整性、JS 语法、100% EN/FR/ZH 三语、主题与隐私防火墙校验
node scripts/check.mjs
```

### 本地预览

```bash
python3 -m http.server 8080
# 打开 http://127.0.0.1:8080/
# 开发预览参数：?theme=editorial|christmas|newyear  ?banner=<slug>  ?lang=en|fr|zh
```
