#!/usr/bin/env node
/**
 * Sync ./activity.json -> <!-- ACTIVITY_FEED:START --> .. <!-- ACTIVITY_FEED:END --> in index.html
 *
 * Renders a zero-request static 52-week GitHub-style "What I Built" daily heatmap
 * with full EN / FR / ZH attributes, plus Christmas ice-cube + snowbank + snowman
 * decorations activated when <html data-season="christmas"> is set by seasonal.js.
 *
 * Usage:
 *   node scripts/sync-activity.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const activityPath = resolve(root, "activity.json");
const htmlPath = resolve(root, "index.html");

const feed = JSON.parse(readFileSync(activityPath, "utf8"));

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function triAttr(obj, tag = "span", cls = "") {
  const classPart = cls ? ` class="${cls}"` : "";
  return `<${tag}${classPart} data-en="${esc(obj.en)}" data-fr="${esc(obj.fr)}" data-es="${esc(obj.es || obj.en)}" data-zh="${esc(obj.zh)}">${esc(obj.en)}</${tag}>`;
}

function parseYMD(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

function fmtYMD(dt) {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_FR = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];
const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MONTHS_ZH = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];

const DOW_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DOW_FR = ["Dim.", "Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam."];
const DOW_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DOW_ZH = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

function formatDayLabels(dt) {
  const y = dt.getUTCFullYear();
  const mIdx = dt.getUTCMonth();
  const d = dt.getUTCDate();
  const w = dt.getUTCDay();
  return {
    en: `${DOW_EN[w]}, ${MONTHS_EN[mIdx]} ${d}, ${y}`,
    fr: `${DOW_FR[w]} ${d} ${MONTHS_FR[mIdx].toLowerCase()} ${y}`,
    es: `${DOW_ES[w]}, ${d} ${MONTHS_ES[mIdx].toLowerCase()} ${y}`,
    zh: `${y}.${String(mIdx + 1).padStart(2, "0")}.${String(d).padStart(2, "0")} ${DOW_ZH[w]}`,
  };
}

const byDate = new Map();
for (const item of feed.days || []) {
  byDate.set(item.date, item);
}

const startDt = parseYMD(feed.windowStart);
const endDt = parseYMD(feed.windowEnd);

// Ensure startDt is aligned to Sunday (0)
const gridStart = new Date(startDt);
gridStart.setUTCDate(gridStart.getUTCDate() - gridStart.getUTCDay());

// End of endDt's week (Saturday = 6)
const gridEnd = new Date(endDt);
gridEnd.setUTCDate(gridEnd.getUTCDate() + (6 - gridEnd.getUTCDay()));

const weeks = [];
let cursor = new Date(gridStart);
while (cursor <= gridEnd) {
  const weekDays = [];
  for (let dow = 0; dow < 7; dow++) {
    const ymd = fmtYMD(cursor);
    weekDays.push({
      ymd,
      dt: new Date(cursor),
      isFuture: ymd > feed.windowEnd || ymd < feed.windowStart,
      entry: byDate.get(ymd) || null,
    });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  weeks.push(weekDays);
}

// Compute month header markers positioned at their week column (1-based CSS grid column)
const monthMarkers = [];
let lastMonth = -1;
const minColGap = weeks.length >= 40 ? 3 : 2;
weeks.forEach((week, wIdx) => {
  // Prefer the 1st of a month inside this week, else the first week's Sunday month
  const firstOfMonth = week.find((d) => !d.isFuture && d.dt.getUTCDate() <= 7 && d.dt.getUTCMonth() !== lastMonth);
  const candidate = wIdx === 0 ? week[0] : firstOfMonth;
  if (candidate) {
    const m = candidate.dt.getUTCMonth();
    if (m !== lastMonth) {
      // Avoid crowding if the previous marker is too close to the next month boundary
      if (monthMarkers.length > 0 && wIdx + 1 - monthMarkers[monthMarkers.length - 1].col < minColGap) {
        monthMarkers.pop();
      }
      monthMarkers.push({ col: wIdx + 1, m });
      lastMonth = m;
    }
  }
});

const monthsHtml = monthMarkers
  .map(
    ({ col, m }) =>
      `        <span style="grid-column:${col}" data-en="${MONTHS_EN[m]}" data-fr="${MONTHS_FR[m]}" data-es="${MONTHS_ES[m]}" data-zh="${MONTHS_ZH[m]}">${MONTHS_EN[m]}</span>`
  )
  .join("\n");

// Latest active day for default pinned inspector bar
const sortedActive = [...(feed.days || [])].sort((a, b) => b.date.localeCompare(a.date));
const latest = sortedActive[0];
const latestDateLabels = formatDayLabels(parseYMD(latest.date));

const quietTag = { en: "Quiet day", fr: "Journée calme", es: "Día tranquilo", zh: "无公开提交" };
const quietSum = {
  en: "No public commits or essays logged on this day.",
  fr: "Aucun commit public ni article enregistré ce jour-là.",
  es: "Sin commits públicos ni artículos registrados en este día.",
  zh: "当日无公开代码提交或文章发布记录。",
};

const weeksHtml = weeks
  .map((week) => {
    const cells = week
      .map((cell) => {
        if (cell.isFuture) {
          return `          <span class="hm-cell hm-future" aria-hidden="true"></span>`;
        }
        const labels = formatDayLabels(cell.dt);
        const e = cell.entry;
        const level = e ? e.level : 0;
        const tier = e ? e.tier : "quiet";
        const tag = e ? e.tag : quietTag;
        const sum = e ? e.summary : quietSum;
        const isSelected = latest && cell.ymd === latest.date ? " is-selected" : "";
        const crackVariant = level === 4 ? ` data-crack="${((cell.dt.getUTCDate() + cell.dt.getUTCMonth() * 3) % 3) + 1}"` : "";
        const linkAttrs =
          e && e.link
            ? ` data-href="${esc(e.link.href)}" data-link-en="${esc(e.link.label.en)}" data-link-fr="${esc(e.link.label.fr)}" data-link-es="${esc(e.link.label.es || e.link.label.en)}" data-link-zh="${esc(e.link.label.zh)}"`
            : "";

        return `          <button type="button" class="hm-cell hm-l${level}${isSelected}" data-date="${cell.ymd}" data-level="${level}"${crackVariant} data-tier="${esc(tier)}" data-date-en="${esc(labels.en)}" data-date-fr="${esc(labels.fr)}" data-date-es="${esc(labels.es)}" data-date-zh="${esc(labels.zh)}" data-tag-en="${esc(tag.en)}" data-tag-fr="${esc(tag.fr)}" data-tag-es="${esc(tag.es || tag.en)}" data-tag-zh="${esc(tag.zh)}" data-sum-en="${esc(sum.en)}" data-sum-fr="${esc(sum.fr)}" data-sum-es="${esc(sum.es || sum.en)}" data-sum-zh="${esc(sum.zh)}"${linkAttrs} aria-label="${esc(labels.en + ": " + sum.en)}"></button>`;
      })
      .join("\n");
    return `        <div class="heatmap-week">\n${cells}\n        </div>`;
  })
  .join("\n");

const activeCount = sortedActive.length;
const countBadge = {
  en: `${activeCount} active days`,
  fr: `${activeCount} jours actifs`,
  es: `${activeCount} días activos`,
  zh: `${activeCount} 个活跃构建日`,
};

const latestLinkHtml = latest?.link
  ? `<a class="hm-inspector-link" id="hm-inspector-link" href="${esc(latest.link.href)}"${latest.link.href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""} data-en="${esc(latest.link.label.en)}" data-fr="${esc(latest.link.label.fr)}" data-es="${esc(latest.link.label.es || latest.link.label.en)}" data-zh="${esc(latest.link.label.zh)}">${esc(latest.link.label.en)}</a>`
  : `<a class="hm-inspector-link" id="hm-inspector-link" href="#" hidden></a>`;

// Christmas SVG Snow Cap + Cute Little Snowman (shown via CSS when html[data-season="christmas"])
const winterDecorHtml = `    <div class="hm-winter-decor" aria-hidden="true">
      <svg class="hm-snow-cap" viewBox="0 0 1040 44" preserveAspectRatio="none">
        <defs>
          <linearGradient id="hm-snow-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="62%" stop-color="#f1f7fd"/>
            <stop offset="100%" stop-color="#cfe4f7"/>
          </linearGradient>
          <linearGradient id="hm-ice-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#7dd3fc" stop-opacity="0.28"/>
          </linearGradient>
        </defs>
        <!-- Hanging translucent mini-icicles under the eaves -->
        <polygon points="74,20 80,41 86,20" fill="url(#hm-ice-grad)"/>
        <polygon points="88,19 92,33 96,19" fill="url(#hm-ice-grad)"/>
        <polygon points="268,21 273,39 279,21" fill="url(#hm-ice-grad)"/>
        <polygon points="518,20 524,42 530,20" fill="url(#hm-ice-grad)"/>
        <polygon points="533,19 537,32 541,19" fill="url(#hm-ice-grad)"/>
        <polygon points="786,20 792,38 798,20" fill="url(#hm-ice-grad)"/>
        <polygon points="942,21 948,40 954,21" fill="url(#hm-ice-grad)"/>
        <!-- Soft powder underside contact shadow -->
        <path d="M0,18 Q55,6 118,16 T246,15 T384,18 T522,14 T668,18 T812,14 T946,16 Q998,10 1040,18 L1040,26 Q985,31 924,24 T790,26 T646,23 T516,27 T372,22 T232,26 T102,23 Q42,27 0,24 Z" fill="rgba(125, 211, 252, 0.28)"/>
        <!-- Fresh sculpted snowdrift blanket -->
        <path d="M0,16 Q58,3 122,13 T252,12 T390,15 T526,11 T672,15 T816,11 T948,13 Q998,6 1040,15 L1040,22 Q986,28 924,21 T790,23 T646,20 T516,24 T372,19 T232,23 T102,20 Q42,24 0,21 Z" fill="url(#hm-snow-grad)"/>
      </svg>

      <div class="hm-snowman" title=" Frosty co-builder ">
        <svg viewBox="0 0 76 86" width="66" height="75">
          <defs>
            <radialGradient id="sm-ball" cx="36%" cy="30%" r="68%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="62%" stop-color="#eef6fc"/>
              <stop offset="100%" stop-color="#bfd9ee"/>
            </radialGradient>
            <linearGradient id="sm-scarf" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ef4444"/>
              <stop offset="100%" stop-color="#b91c1c"/>
            </linearGradient>
          </defs>
          <!-- Snow mound shadow -->
          <ellipse cx="38" cy="80" rx="22" ry="5" fill="rgba(56, 189, 248, 0.24)"/>
          <!-- Birch twig arms -->
          <path d="M21,49 L7,39 M11,42 L7,45 M13,43 L11,36" stroke="#6b4423" stroke-width="2.2" stroke-linecap="round"/>
          <path class="sm-arm-wave" d="M54,48 L68,36 M63,40 L68,41 M61,42 L63,34" stroke="#6b4423" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Lower snowball -->
          <circle cx="38" cy="62" r="17.5" fill="url(#sm-ball)" stroke="rgba(148,197,233,0.55)" stroke-width="0.8"/>
          <!-- Upper head snowball -->
          <circle cx="38" cy="36" r="13" fill="url(#sm-ball)" stroke="rgba(148,197,233,0.55)" stroke-width="0.8"/>
          <!-- Coal buttons -->
          <circle cx="38" cy="56" r="1.7" fill="#1e293b"/>
          <circle cx="38" cy="64" r="1.7" fill="#1e293b"/>
          <circle cx="38" cy="72" r="1.6" fill="#1e293b"/>
          <!-- Rosy cheeks -->
          <circle cx="30.5" cy="38.5" r="2.1" fill="rgba(248, 113, 113, 0.36)"/>
          <circle cx="44.8" cy="38.5" r="2.1" fill="rgba(248, 113, 113, 0.36)"/>
          <!-- Coal eyes & gentle smile -->
          <circle cx="33.5" cy="34" r="1.55" fill="#0f172a"/>
          <circle cx="42.2" cy="34" r="1.55" fill="#0f172a"/>
          <circle cx="33" cy="33.5" r="0.45" fill="#ffffff"/>
          <circle cx="41.7" cy="33.5" r="0.45" fill="#ffffff"/>
          <path d="M33.8,40.4 Q38,43.2 42,40.3" fill="none" stroke="#1e293b" stroke-width="1.35" stroke-linecap="round"/>
          <!-- Carrot nose -->
          <polygon points="37.5,35.3 47.5,37.2 37.5,38.8" fill="#f97316"/>
          <!-- Knitted red scarf + swaying tail -->
          <path d="M26.5,45.5 Q38,50.5 49.5,45.5 Q48.5,50.8 38,51.8 Q27.5,50.8 26.5,45.5 Z" fill="url(#sm-scarf)"/>
          <path class="sm-scarf-tail" d="M43,48.5 Q49,54 47,63 L52.5,62 Q54,53 47.5,47 Z" fill="url(#sm-scarf)"/>
          <!-- Tilted winter top hat with gold-crimson ribbon -->
          <g transform="rotate(-7 38 23)">
            <ellipse cx="38" cy="24.5" rx="14" ry="2.8" fill="#1e293b"/>
            <rect x="29.5" y="10.5" width="17" height="14" rx="2.2" fill="#1e293b"/>
            <rect x="29.5" y="20.2" width="17" height="3.2" fill="#dc2626"/>
            <rect x="36" y="20.2" width="3.5" height="3.2" fill="#f6c52b"/>
            <!-- Tiny snow puff on hat brim -->
            <path d="M30,11 Q35,8.2 41,10.8 Q44,9.6 46,11.2 L30,11.4 Z" fill="#f8fafc"/>
          </g>
        </svg>
      </div>
    </div>`;

const blockHtml = `  <div class="heatmap-shell" id="activity-heatmap" style="--hm-cols:${weeks.length}">
${winterDecorHtml}

    <div class="heatmap-head">
      <div class="activity-curator-bar">
        <span class="activity-live-dot" aria-hidden="true"></span>
        ${triAttr(feed.statusNote, "span", "activity-curator-text")}
        <span class="activity-dot" aria-hidden="true">·</span>
        ${triAttr(countBadge, "strong", "activity-count-badge")}
      </div>

      <div class="heatmap-legend" aria-hidden="true">
        <span data-en="Less" data-fr="Moins" data-es="Menos" data-zh="少">Less</span>
        <i class="hm-cell hm-l0"></i>
        <i class="hm-cell hm-l1"></i>
        <i class="hm-cell hm-l2"></i>
        <i class="hm-cell hm-l3"></i>
        <i class="hm-cell hm-l4" data-crack="1"></i>
        <span data-en="More" data-fr="Plus" data-es="Más" data-zh="多">More</span>
      </div>
    </div>

    <div class="heatmap-scroll">
      <div class="heatmap-board">
        <div class="heatmap-months" aria-hidden="true">
${monthsHtml}
        </div>

        <div class="heatmap-body">
          <div class="heatmap-weekdays" aria-hidden="true">
            <span></span>
            <span data-en="Mon" data-fr="Lun" data-es="Lun" data-zh="一">Mon</span>
            <span></span>
            <span data-en="Wed" data-fr="Mer" data-es="Mié" data-zh="三">Wed</span>
            <span></span>
            <span data-en="Fri" data-fr="Ven" data-es="Vie" data-zh="五">Fri</span>
            <span></span>
          </div>

          <div class="heatmap-weeks" id="heatmap-weeks">
${weeksHtml}
          </div>
        </div>
      </div>
    </div>

    <div class="hm-tooltip" id="hm-tooltip" role="tooltip" hidden>
      <div class="hm-tooltip-meta">
        <strong id="hm-tt-date"></strong>
        <span class="hm-tt-tag" id="hm-tt-tag"></span>
        <span class="hm-crack-badge" id="hm-tt-crack" hidden></span>
      </div>
      <p class="hm-tt-sum" id="hm-tt-sum"></p>
    </div>

    <div class="hm-inspector" id="hm-inspector" aria-live="polite">
      <div class="hm-inspector-top">
        <span class="hm-pin-badge" data-en="Selected day" data-fr="Jour sélectionné" data-es="Día seleccionado" data-zh="当日记录">Selected day</span>
        <time id="hm-ins-date" datetime="${esc(latest.date)}" data-en="${esc(latestDateLabels.en)}" data-fr="${esc(latestDateLabels.fr)}" data-es="${esc(latestDateLabels.es)}" data-zh="${esc(latestDateLabels.zh)}">${esc(latestDateLabels.en)}</time>
        <span class="activity-dot" aria-hidden="true">·</span>
        ${triAttr(latest.tag, "span", "hm-ins-tag")}
        <span class="hm-crack-badge" id="hm-ins-crack" data-en="🧊 Cracked ice · heavy push day" data-fr="🧊 Glace fissurée · gros push" data-es="🧊 Hielo agrietado · día de muchos commits" data-zh="🧊 冰块裂开 · 当日推送爆表"${latest.level === 4 ? "" : " hidden"}>🧊 Cracked ice · heavy push day</span>
        <span class="hm-ins-hint" data-en="Hover any day · click to pin" data-fr="Survoler un jour · cliquer pour fixer" data-es="Pasa el cursor · clic para fijar" data-zh="悬停看每日摘要 · 点击格子可固定链接">Hover any day · click to pin</span>
      </div>
      <div class="hm-inspector-main">
        ${triAttr(latest.summary, "p", "hm-ins-sum")}
        ${latestLinkHtml}
      </div>
    </div>
  </div>`;

let html = readFileSync(htmlPath, "utf8");
const startMarker = "<!-- ACTIVITY_FEED:START -->";
const endMarker = "<!-- ACTIVITY_FEED:END -->";
const sIdx = html.indexOf(startMarker);
const eIdx = html.indexOf(endMarker);
if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) {
  console.error(`Markers not found in index.html: ${startMarker} .. ${endMarker}`);
  process.exit(1);
}

html = html.slice(0, sIdx + startMarker.length) + "\n" + blockHtml + "\n  " + html.slice(eIdx);
writeFileSync(htmlPath, html, "utf8");
console.log(
  `Synced ${feed.windowWeeks || 52}-week heatmap (${weeks.length} week columns, ${activeCount} active days, ${feed.windowStart} -> ${feed.windowEnd}) into index.html.`
);
