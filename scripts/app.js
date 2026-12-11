(function () {
  var state = { lang: "en", platform: "all", activeId: APPS_DATA[0].id };

  // ---------- 0. Modular Site Theme System (Freestyle Banner + Subtle Site Tokens + Effects) ----------
  var themeRegistry = (typeof THEMES_CONFIG !== "undefined" && THEMES_CONFIG) ? THEMES_CONFIG : {
    defaultTheme: "editorial",
    activeTheme: "auto",
    themes: [{ id: "editorial", icon: "◐", label: { en: "Editorial", fr: "Éditorial", zh: "经典暖纸" }, banner: "saul-max", effects: "off", tokens: { light: {}, dark: {} } }]
  };
  var themesList = themeRegistry.themes || [];
  var appliedTokenKeys = [];
  var urlParams = new URLSearchParams(location.search);

  function findThemeById(id) {
    for (var i = 0; i < themesList.length; i++) {
      if (themesList[i].id === id) return themesList[i];
    }
    return null;
  }

  function inScheduleWindow(sched, now) {
    if (!sched || !sched.start || !sched.end) return false;
    var mm = String(now.getMonth() + 1).padStart(2, "0");
    var dd = String(now.getDate()).padStart(2, "0");
    var cur = mm + "-" + dd;
    if (sched.start <= sched.end) return cur >= sched.start && cur <= sched.end;
    return cur >= sched.start || cur <= sched.end;
  }

  function resolveInitialSiteTheme() {
    var qTheme = urlParams.get("theme");
    if (qTheme && findThemeById(qTheme)) return qTheme;
    var qSeason = urlParams.get("season");
    if (qSeason === "off") return themeRegistry.defaultTheme || "editorial";
    if (qSeason && findThemeById(qSeason)) return qSeason;

    var stored = null;
    try { stored = localStorage.getItem("portfolio-site-theme"); } catch (_) {}
    if (stored && stored !== "auto" && findThemeById(stored)) return stored;

    if (themeRegistry.activeTheme && themeRegistry.activeTheme !== "auto" && findThemeById(themeRegistry.activeTheme)) {
      return themeRegistry.activeTheme;
    }
    var now = new Date();
    for (var i = 0; i < themesList.length; i++) {
      if (inScheduleWindow(themesList[i].schedule, now)) return themesList[i].id;
    }
    return themeRegistry.defaultTheme || "editorial";
  }

  state.siteTheme = resolveInitialSiteTheme();
  var activeSiteThemeObj = findThemeById(state.siteTheme) || themesList[0];
  window.__PORTFOLIO_THEME_EFFECTS__ = activeSiteThemeObj ? (activeSiteThemeObj.effects || "off") : "off";
  document.documentElement.setAttribute("data-site-theme", activeSiteThemeObj ? activeSiteThemeObj.id : "editorial");

  function applySiteThemeTokens() {
    var rootEl = document.documentElement;
    for (var i = 0; i < appliedTokenKeys.length; i++) {
      rootEl.style.removeProperty(appliedTokenKeys[i]);
    }
    appliedTokenKeys = [];
    var obj = findThemeById(state.siteTheme);
    if (!obj || !obj.tokens) return;
    var palette = obj.tokens[currentTheme()] || {};
    Object.keys(palette).forEach(function (k) {
      rootEl.style.setProperty(k, palette[k]);
      appliedTokenKeys.push(k);
    });
  }

  // ---------- 1. Theme (Follows system by default; manual click overrides cleanly) ----------
  var themeBtn = document.getElementById("theme-toggle");
  var themeSvg = themeBtn.querySelector("svg");
  var mqDark = window.matchMedia("(prefers-color-scheme: dark)");
  var savedTheme = null;
  try { savedTheme = localStorage.getItem("portfolio-theme"); } catch (_) {}
  var sunIcon = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
  var moonIcon = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';

  function currentTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    return mqDark.matches ? "dark" : "light";
  }

  function renderTheme(mode) {
    if (mode === "light" || mode === "dark") {
      document.documentElement.setAttribute("data-theme", mode);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    var effective = currentTheme();
    themeSvg.innerHTML = effective === "dark" ? sunIcon : moonIcon;
    themeBtn.title = effective === "dark"
      ? (state.lang === "zh" ? "切换浅色模式" : state.lang === "fr" ? "Passer en mode clair" : "Switch to light mode")
      : (state.lang === "zh" ? "切换深色模式" : state.lang === "fr" ? "Passer en mode sombre" : "Switch to dark mode");
    themeBtn.setAttribute("aria-label", themeBtn.title);
    applySiteThemeTokens();
  }

  renderTheme(/^(light|dark)$/.test(savedTheme) ? savedTheme : null);
  mqDark.addEventListener("change", function () {
    if (!document.documentElement.getAttribute("data-theme")) renderTheme(null);
  });
  themeBtn.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    renderTheme(next);
    try { localStorage.setItem("portfolio-theme", next); } catch (_) {}
  });

  // ---------- 2. Interactive Apps Index + Platform Filter + Preview Stage ----------
  var indexEl = document.getElementById("app-index");
  var filterEl = document.getElementById("platform-filters");

  function matchesPlatform(app, plat) {
    if (plat === "all") return true;
    var ps = (app.platforms || []).map(function (p) { return p.toLowerCase(); });
    if (plat === "macos") return ps.indexOf("macos") !== -1;
    if (plat === "ios") return ps.indexOf("ios") !== -1 || ps.indexOf("watchos") !== -1;
    return true;
  }

  function updateFilterLabels() {
    if (!filterEl) return;
    var allN = APPS_DATA.length;
    var macN = APPS_DATA.filter(function (a) { return matchesPlatform(a, "macos"); }).length;
    var iosN = APPS_DATA.filter(function (a) { return matchesPlatform(a, "ios"); }).length;
    var labels = {
      all: { en: "All platforms (" + allN + ")", fr: "Toutes les plateformes (" + allN + ")", zh: "全平台 (" + allN + ")" },
      macos: { en: "macOS (" + macN + ")", fr: "macOS (" + macN + ")", zh: "macOS (" + macN + ")" },
      ios: { en: "iOS & watchOS (" + iosN + ")", fr: "iOS & watchOS (" + iosN + ")", zh: "iOS & watchOS (" + iosN + ")" }
    };
    filterEl.querySelectorAll(".platform-pill").forEach(function (btn) {
      var p = btn.getAttribute("data-platform");
      btn.setAttribute("data-en", labels[p].en);
      btn.setAttribute("data-fr", labels[p].fr);
      btn.setAttribute("data-zh", labels[p].zh);
      btn.textContent = labels[p][state.lang] || labels[p].en;
      btn.classList.toggle("active", p === state.platform);
    });
  }

  if (filterEl) {
    filterEl.querySelectorAll(".platform-pill").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = btn.getAttribute("data-platform");
        if (next === state.platform) return;
        state.platform = next;
        updateFilterLabels();
        renderAppList();
      });
    });
  }

  function pick(obj, lang) {
    return (obj && (obj[lang] || obj.en)) || "";
  }

  function renderLinksHtml(links, lang) {
    return links.map(function (l) {
      return '<a href="' + l.href + '" rel="noopener"' + (l.primary ? ' class="primary-link"' : '') + '>' + pick(l.label, lang) + '</a>';
    }).join("");
  }

  function renderNotesHtml(notes, lang) {
    return (notes[lang] || notes.en || []).map(function (p) { return '<p>' + p + '</p>'; }).join("");
  }

  function renderStage(app) {
    var lang = state.lang;
    var prefix = lang === "zh" ? "预览 · " : lang === "fr" ? "APERÇU · " : "PREVIEW · ";
    document.getElementById("pv-kicker").textContent = prefix + app.num + " / " + pick(app.name, lang).toUpperCase();
    document.getElementById("pv-cat").textContent = pick(app.cat, lang);
    var img = document.getElementById("pv-img");
    if (img.getAttribute("src") !== app.img) {
      img.style.opacity = "0.25";
      img.setAttribute("src", app.img);
      img.setAttribute("alt", pick(app.alt, lang));
      img.onload = function () { img.style.opacity = "1"; };
      setTimeout(function () { img.style.opacity = "1"; }, 180);
    } else {
      img.setAttribute("alt", pick(app.alt, lang));
    }
    document.getElementById("pv-title").textContent = pick(app.name, lang);
    document.getElementById("pv-meta").textContent = pick(app.meta, lang);
    document.getElementById("pv-desc").textContent = pick(app.desc, lang);
    document.getElementById("pv-tech").textContent = app.tech.join(" · ");
    document.getElementById("pv-links").innerHTML = renderLinksHtml(app.links, lang);
    document.getElementById("pv-notes").innerHTML = renderNotesHtml(app.notes, lang);
  }

  function renderAppList() {
    var lang = state.lang;
    updateFilterLabels();
    var visible = APPS_DATA.filter(function (a) { return matchesPlatform(a, state.platform); });
    if (!visible.some(function (a) { return a.id === state.activeId; }) && visible.length) {
      state.activeId = visible[0].id;
    }
    indexEl.innerHTML = visible.map(function (app) {
      var active = app.id === state.activeId ? " active" : "";
      var platsHtml = '<span class="app-plats">' + (app.platforms || []).map(function (p) {
        return '<span class="app-plat">' + p + '</span>';
      }).join("") + '</span>';
      return (
        '<li class="app-row' + active + '" data-app-id="' + app.id + '">' +
          '<button type="button" class="app-row-btn" aria-pressed="' + (active ? "true" : "false") + '">' +
            (app.icon ? '<img class="app-icon" src="' + app.icon + '" alt="" width="52" height="52">' : '') +
            '<div class="app-cell-body">' +
              '<div class="app-cell-top">' +
                '<span class="app-name">' + app.name[lang] + '</span>' +
                '<span class="app-yr">' + app.year + (active ? " ↗" : "") + '</span>' +
              '</div>' +
              '<span class="app-tag">' + app.tag[lang] + '</span>' +
              platsHtml +
            '</div>' +
          '</button>' +
          '<div class="app-inline-mobile">' +
            '<div class="shot-frame" style="margin-bottom:14px;"><img src="' + app.img + '" alt="' + app.alt[lang] + '" loading="lazy"></div>' +
            '<div class="preview-meta">' + app.meta[lang] + '</div>' +
            '<p class="preview-desc">' + app.desc[lang] + '</p>' +
            '<p class="preview-tech">' + app.tech.join(" · ") + '</p>' +
            '<div class="preview-links">' + renderLinksHtml(app.links, lang) + '</div>' +
            '<details class="editorial-more"><summary>' + (lang === "zh" ? "技术实现" : "How it's built") + '</summary><div class="more-body">' + renderNotesHtml(app.notes, lang) + '</div></details>' +
          '</div>' +
        '</li>'
      );
    }).join("");

    indexEl.querySelectorAll(".app-row").forEach(function (li) {
      var id = li.getAttribute("data-app-id");
      var btn = li.querySelector(".app-row-btn");
      function activate() {
        if (state.activeId === id) return;
        state.activeId = id;
        var chosen = APPS_DATA.find(function (a) { return a.id === id; });
        indexEl.querySelectorAll(".app-row").forEach(function (row) {
          var isMe = row.getAttribute("data-app-id") === id;
          row.classList.toggle("active", isMe);
          row.querySelector(".app-row-btn").setAttribute("aria-pressed", isMe ? "true" : "false");
          var item = APPS_DATA.find(function (a) { return a.id === row.getAttribute("data-app-id"); });
          row.querySelector(".app-yr").textContent = item.year + (isMe ? " ↗" : "");
        });
        if (chosen) renderStage(chosen);
      }
      btn.addEventListener("mouseenter", function () {
        if (window.matchMedia("(min-width: 1025px)").matches) activate();
      });
      btn.addEventListener("focus", activate);
      btn.addEventListener("click", activate);
    });

    var current = visible.find(function (a) { return a.id === state.activeId; }) || visible[0];
    if (current) renderStage(current);
  }

  // ---------- 3. Language Toggle (URL > saved > browser) ----------
  var langBtn = document.getElementById("language-toggle");
  var savedLang = null;
  try { savedLang = localStorage.getItem("portfolio-language"); } catch (_) {}
  var reqLang = new URLSearchParams(location.search).get("lang");
  var navLang = navigator.language || "";
  var browserLang = /^zh/i.test(navLang) ? "zh" : /^fr/i.test(navLang) ? "fr" : "en";
  var initLang = /^(en|fr|zh)$/.test(reqLang) ? reqLang : /^(en|fr|zh)$/.test(savedLang) ? savedLang : browserLang;
  var enTitle = document.title;

  function applyLang(next) {
    state.lang = next;
    document.documentElement.lang = next === "zh" ? "zh-CN" : next === "fr" ? "fr" : "en";
    document.querySelectorAll("[data-en]").forEach(function (el) {
      el.textContent = el.getAttribute("data-" + next) || el.getAttribute("data-en");
    });
    document.querySelectorAll("[data-html-en]").forEach(function (el) {
      el.innerHTML = el.getAttribute("data-html-" + next) || el.getAttribute("data-html-en");
    });
    ["aria-label", "alt"].forEach(function (attr) {
      document.querySelectorAll("[data-" + attr + "-en]").forEach(function (el) {
        el.setAttribute(attr, el.getAttribute("data-" + attr + "-" + next) || el.getAttribute("data-" + attr + "-en"));
      });
    });
    document.title = next === "zh"
      ? "Levi Lei — iOS 与 TypeScript 全栈工程师"
      : next === "fr"
        ? "Levi Lei — Ingénieur iOS & TypeScript Full-Stack"
        : enTitle;
    langBtn.innerHTML = next === "zh"
      ? "EN/FR/<b>中</b>"
      : next === "fr"
        ? "EN/<b>FR</b>/中"
        : "<b>EN</b>/FR/中";
    langBtn.setAttribute(
      "aria-label",
      next === "en" ? "Passer en français" : next === "fr" ? "切换为中文" : "Switch to English"
    );
    renderTheme(document.documentElement.getAttribute("data-theme"));
    renderAppList();
    if (typeof renderSiteThemeMenu === "function") renderSiteThemeMenu();
    if (typeof refreshHeatmapLang === "function") refreshHeatmapLang();
  }

  applyLang(initLang);
  langBtn.addEventListener("click", function () {
    var order = ["en", "fr", "zh"];
    var next = order[(order.indexOf(state.lang) + 1) % order.length];
    applyLang(next);
    try { localStorage.setItem("portfolio-language", next); } catch (_) {}
    try {
      var u = new URL(location.href);
      if (u.searchParams.has("lang")) { u.searchParams.set("lang", next); history.replaceState(null, "", u); }
    } catch (_) {}
  });

  // ---------- 4. Copy email micro-interaction & Saul card tilt ----------
  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).catch(function () {});
      }
      var orig = email;
      copyBtn.textContent = state.lang === "zh" ? "已复制邮箱 ✓" : state.lang === "fr" ? "E-mail copié ✓" : "Copied ✓";
      setTimeout(function () { copyBtn.textContent = orig; }, 1600);
    });
  }

  function wireTopBanner() {
    var saulCopy = document.getElementById("saul-copy-email");
    if (saulCopy) {
      saulCopy.addEventListener("click", function () {
        var email = saulCopy.getAttribute("data-email");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).catch(function () {});
        }
        saulCopy.textContent = state.lang === "zh" ? "已复制 ✓" : state.lang === "fr" ? "Copié ✓" : "Copied ✓";
        setTimeout(function () {
          saulCopy.textContent = saulCopy.getAttribute("data-" + state.lang) || "Copy";
        }, 1600);
      });
    }

    var saulCard = document.getElementById("saul-card");
    if (saulCard && window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      saulCard.addEventListener("pointermove", function (e) {
        var rect = saulCard.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width;
        var y = (e.clientY - rect.top) / rect.height;
        var rx = (0.5 - y) * 5;
        var ry = (x - 0.5) * 6;
        saulCard.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        saulCard.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        saulCard.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      });
      saulCard.addEventListener("pointerleave", function () {
        saulCard.style.transform = "";
        saulCard.style.setProperty("--mx", "50%");
        saulCard.style.setProperty("--my", "20%");
      });
    }
  }

  // ---------- 4b. Pluggable Top Ad Banner Loader & Live Site Theme Switcher ----------
  var bannerSlot = document.getElementById("top-banner-slot");
  function loadBannerSlug(slug, fallback) {
    if (!bannerSlot) return;
    var inlinedBanner = bannerSlot.getAttribute("data-loaded") || "";
    if (slug === inlinedBanner && bannerSlot.children.length > 0) {
      applyLang(state.lang);
      wireTopBanner();
      return;
    }
    fetch("banners/" + slug + ".html")
      .then(function (r) {
        if (!r.ok) throw new Error("Banner not found: " + slug);
        return r.text();
      })
      .then(function (markup) {
        bannerSlot.innerHTML = markup;
        bannerSlot.setAttribute("data-loaded", slug);
        applyLang(state.lang);
        wireTopBanner();
      })
      .catch(function () {
        if (fallback && slug !== fallback) loadBannerSlug(fallback, null);
      });
  }

  if (bannerSlot) {
    var reqBanner = urlParams.get("banner");
    var themeBanner = activeSiteThemeObj && activeSiteThemeObj.banner;
    var defaultBanner = themeBanner || bannerSlot.getAttribute("data-active") || "saul-max";
    var targetBanner = (reqBanner && /^[a-z0-9-]+$/i.test(reqBanner)) ? reqBanner : defaultBanner;
    loadBannerSlug(targetBanner, "saul-classic");
  } else {
    wireTopBanner();
  }

  var siteThemeWrap = document.getElementById("site-theme-wrap");
  var siteThemeBtn = document.getElementById("site-theme-btn");
  var siteThemeIcon = document.getElementById("site-theme-icon");
  var siteThemeMenu = document.getElementById("site-theme-menu");

  function closeSiteThemeMenu() {
    if (!siteThemeMenu || !siteThemeBtn) return;
    siteThemeMenu.hidden = true;
    siteThemeBtn.setAttribute("aria-expanded", "false");
  }

  function switchSiteTheme(nextId) {
    var targetObj = findThemeById(nextId);
    if (!targetObj) return;
    closeSiteThemeMenu();
    try { localStorage.setItem("portfolio-site-theme", nextId); } catch (_) {}

    var prevEffects = window.__PORTFOLIO_THEME_EFFECTS__ || "off";
    var nextEffects = targetObj.effects || "off";
    var bootedSeason = window.__PORTFOLIO_SEASON_BOOTED__ || "off";

    // If switching into a WebGL effect scene that wasn't booted on load, navigate cleanly with ?theme=
    if (nextEffects !== "off" && bootedSeason !== nextEffects) {
      var u = new URL(location.href);
      u.searchParams.delete("season");
      u.searchParams.set("theme", nextId);
      location.href = u.toString();
      return;
    }

    state.siteTheme = nextId;
    activeSiteThemeObj = targetObj;
    window.__PORTFOLIO_THEME_EFFECTS__ = nextEffects;
    document.documentElement.setAttribute("data-site-theme", nextId);
    applySiteThemeTokens();

    if (typeof window.__PORTFOLIO_SET_EFFECTS_ENABLED__ === "function") {
      window.__PORTFOLIO_SET_EFFECTS_ENABLED__(nextEffects !== "off");
    } else {
      document.documentElement.setAttribute("data-season", nextEffects);
    }

    if (targetObj.banner && !urlParams.get("banner")) {
      loadBannerSlug(targetObj.banner, "saul-classic");
    }

    try {
      var cleanUrl = new URL(location.href);
      if (cleanUrl.searchParams.has("theme") || cleanUrl.searchParams.has("season")) {
        cleanUrl.searchParams.delete("season");
        cleanUrl.searchParams.set("theme", nextId);
        history.replaceState(null, "", cleanUrl);
      }
    } catch (_) {}

    renderSiteThemeMenu();
    if (typeof refreshHeatmapLang === "function") refreshHeatmapLang();
  }

  function renderSiteThemeMenu() {
    if (!siteThemeBtn || !siteThemeMenu) return;
    var cur = findThemeById(state.siteTheme) || themesList[0];
    if (siteThemeIcon && cur) siteThemeIcon.textContent = cur.icon || "◐";
    var titlePrefix = state.lang === "zh" ? "主题：" : state.lang === "fr" ? "Thème : " : "Theme: ";
    if (cur) siteThemeBtn.title = titlePrefix + pick(cur.label, state.lang);

    var headerLabel = state.lang === "zh" ? "网站主题" : state.lang === "fr" ? "Thème du site" : "Site theme";
    var html = '<div class="site-theme-menu-head">' + headerLabel + '</div>';
    themesList.forEach(function (t) {
      var isAct = t.id === state.siteTheme;
      html += '<button type="button" class="site-theme-opt' + (isAct ? ' is-active' : '') + '" role="menuitemradio" aria-checked="' + (isAct ? 'true' : 'false') + '" data-theme-id="' + t.id + '">' +
        '<span class="sto-icon" aria-hidden="true">' + (t.icon || '◐') + '</span>' +
        '<span class="sto-label">' + pick(t.label, state.lang) + '</span>' +
        (isAct ? '<span class="sto-check" aria-hidden="true">✓</span>' : '') +
      '</button>';
    });
    siteThemeMenu.innerHTML = html;
    siteThemeMenu.querySelectorAll(".site-theme-opt").forEach(function (opt) {
      opt.addEventListener("click", function () {
        switchSiteTheme(opt.getAttribute("data-theme-id"));
      });
    });
  }

  if (siteThemeBtn && siteThemeMenu) {
    renderSiteThemeMenu();
    siteThemeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = siteThemeMenu.hidden;
      siteThemeMenu.hidden = !open;
      siteThemeBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (siteThemeWrap && !siteThemeWrap.contains(e.target)) closeSiteThemeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeSiteThemeMenu();
    });
  }

  // ---------- 4c. Interactive 52-Week Daily Activity Heatmap ----------
  var hmShell = document.getElementById("activity-heatmap");
  var hmScroll = hmShell ? hmShell.querySelector(".heatmap-scroll") : null;
  if (hmScroll && hmScroll.scrollWidth > hmScroll.clientWidth) {
    hmScroll.scrollLeft = hmScroll.scrollWidth;
  }
  var hmTooltip = document.getElementById("hm-tooltip");
  var hmTtDate = document.getElementById("hm-tt-date");
  var hmTtTag = document.getElementById("hm-tt-tag");
  var hmTtCrack = document.getElementById("hm-tt-crack");
  var hmTtSum = document.getElementById("hm-tt-sum");
  var hmInsDate = document.getElementById("hm-ins-date");
  var hmInsTag = hmShell ? hmShell.querySelector(".hm-ins-tag") : null;
  var hmInsCrack = document.getElementById("hm-ins-crack");
  var hmInsSum = hmShell ? hmShell.querySelector(".hm-ins-sum") : null;
  var hmInsLink = document.getElementById("hm-inspector-link");
  var hoveredCell = null;
  var pinnedCell = hmShell ? hmShell.querySelector("button.hm-cell.is-selected") : null;

  var CRACK_BADGE = {
    en: "🧊 Cracked ice · heavy push day",
    fr: "🧊 Glace fissurée · gros push",
    zh: "🧊 冰块裂开 · 当日推送爆表"
  };

  function isChristmasCracked(cell) {
    return Boolean(
      cell &&
      cell.getAttribute("data-level") === "4" &&
      document.documentElement.getAttribute("data-season") === "christmas"
    );
  }

  function cellText(cell, prefix) {
    return cell.getAttribute("data-" + prefix + "-" + state.lang) || cell.getAttribute("data-" + prefix + "-en") || "";
  }

  function showHeatmapTooltip(cell) {
    if (!hmShell || !hmTooltip || !cell) return;
    hoveredCell = cell;
    var tier = cell.getAttribute("data-tier");
    hmTtDate.textContent = cellText(cell, "date");
    hmTtTag.textContent = (tier === "stealth" ? "🔒 " : "") + cellText(cell, "tag");
    if (hmTtCrack) {
      var cracked = isChristmasCracked(cell);
      hmTtCrack.hidden = !cracked;
      if (cracked) hmTtCrack.textContent = pick(CRACK_BADGE, state.lang);
    }
    hmTtSum.textContent = cellText(cell, "sum");
    hmTooltip.hidden = false;

    var shellRect = hmShell.getBoundingClientRect();
    var cellRect = cell.getBoundingClientRect();
    var ttWidth = hmTooltip.offsetWidth || 280;
    var rawLeft = cellRect.left - shellRect.left + cellRect.width / 2;
    var minLeft = ttWidth / 2 + 10;
    var maxLeft = Math.max(minLeft, shellRect.width - ttWidth / 2 - 10);
    var clampedLeft = Math.min(maxLeft, Math.max(minLeft, rawLeft));
    var topPos = cellRect.top - shellRect.top - 10;

    hmTooltip.style.left = clampedLeft.toFixed(1) + "px";
    hmTooltip.style.top = topPos.toFixed(1) + "px";
  }

  function hideHeatmapTooltip() {
    hoveredCell = null;
    if (hmTooltip) hmTooltip.hidden = true;
  }

  function pinHeatmapCell(cell) {
    if (!hmShell || !cell) return;
    if (pinnedCell) pinnedCell.classList.remove("is-selected");
    pinnedCell = cell;
    pinnedCell.classList.add("is-selected");

    var tier = cell.getAttribute("data-tier");
    var dEn = cell.getAttribute("data-date-en") || "";
    var dFr = cell.getAttribute("data-date-fr") || dEn;
    var dZh = cell.getAttribute("data-date-zh") || dEn;
    if (hmInsDate) {
      hmInsDate.setAttribute("datetime", cell.getAttribute("data-date") || "");
      hmInsDate.setAttribute("data-en", dEn);
      hmInsDate.setAttribute("data-fr", dFr);
      hmInsDate.setAttribute("data-zh", dZh);
      hmInsDate.textContent = cellText(cell, "date");
    }
    if (hmInsTag) {
      var prefix = tier === "stealth" ? "🔒 " : "";
      hmInsTag.setAttribute("data-en", prefix + (cell.getAttribute("data-tag-en") || ""));
      hmInsTag.setAttribute("data-fr", prefix + (cell.getAttribute("data-tag-fr") || ""));
      hmInsTag.setAttribute("data-zh", prefix + (cell.getAttribute("data-tag-zh") || ""));
      hmInsTag.textContent = prefix + cellText(cell, "tag");
    }
    if (hmInsCrack) {
      var crackedPin = isChristmasCracked(cell);
      hmInsCrack.hidden = !crackedPin;
      if (crackedPin) hmInsCrack.textContent = pick(CRACK_BADGE, state.lang);
    }
    if (hmInsSum) {
      hmInsSum.setAttribute("data-en", cell.getAttribute("data-sum-en") || "");
      hmInsSum.setAttribute("data-fr", cell.getAttribute("data-sum-fr") || "");
      hmInsSum.setAttribute("data-zh", cell.getAttribute("data-sum-zh") || "");
      hmInsSum.textContent = cellText(cell, "sum");
    }
    if (hmInsLink) {
      var href = cell.getAttribute("data-href");
      if (href) {
        hmInsLink.hidden = false;
        hmInsLink.setAttribute("href", href);
        if (href.indexOf("http") === 0) {
          hmInsLink.setAttribute("target", "_blank");
          hmInsLink.setAttribute("rel", "noopener");
        } else {
          hmInsLink.removeAttribute("target");
          hmInsLink.removeAttribute("rel");
        }
        hmInsLink.setAttribute("data-en", cell.getAttribute("data-link-en") || "");
        hmInsLink.setAttribute("data-fr", cell.getAttribute("data-link-fr") || "");
        hmInsLink.setAttribute("data-zh", cell.getAttribute("data-link-zh") || "");
        hmInsLink.textContent = cellText(cell, "link");
      } else {
        hmInsLink.hidden = true;
      }
    }
  }

  function refreshHeatmapLang() {
    if (hoveredCell && hmTooltip && !hmTooltip.hidden) showHeatmapTooltip(hoveredCell);
    if (pinnedCell) pinHeatmapCell(pinnedCell);
  }

  if (hmShell) {
    hmShell.querySelectorAll("button.hm-cell").forEach(function (btn) {
      btn.addEventListener("mouseenter", function () { showHeatmapTooltip(btn); });
      btn.addEventListener("focus", function () { showHeatmapTooltip(btn); });
      btn.addEventListener("mouseleave", hideHeatmapTooltip);
      btn.addEventListener("blur", hideHeatmapTooltip);
      btn.addEventListener("click", function () {
        pinHeatmapCell(btn);
        showHeatmapTooltip(btn);
      });
    });
  }

  // ---------- 5. Subtle Scroll Reveal ----------
  var revealItems = document.querySelectorAll("section:not(.hero) .sec-head, .heatmap-shell, .case, .post, .oss-item, .skill-row");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("js");
    revealItems.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    revealItems.forEach(function (el) { io.observe(el); });
  }

  // ---------- 6. Active Nav Highlight ----------
  var navLinks = document.querySelectorAll('nav.links a[href^="#"]');
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
        var target = byId[e.target.id];
        if (target) target.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    Object.keys(byId).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) navIo.observe(sec);
    });
  }
  // ---------- 7. Head-to-Head Proximity AirDrop & 3-Style Apple Wallet Deck (02 / 01 / 05) ----------
  var CARD_DECK = {
    "02": {
      url: "https://levi-card.pages.dev/levi-02.pkpass",
      seal: "LL.",
      name: "LEVI LEI",
      sub: "ENG // 2026",
      statusLbl: "STATUS // 01",
      sec1Lbl: "DIRECT MAIL",
      sec2Lbl: "GITHUB"
    },
    "01": {
      url: "https://levi-card.pages.dev/levi-01.pkpass",
      seal: "L.",
      name: "Levi Lei",
      sub: "APPLE TITANIUM",
      statusLbl: "OPEN TO ROLES",
      sec1Lbl: "DIRECT CONTACT",
      sec2Lbl: "GITHUB"
    },
    "05": {
      url: "https://levi-card.pages.dev/levi-05.pkpass",
      seal: ">_",
      name: "LEVI LEI",
      sub: "~/apple-web",
      statusLbl: "OPEN TO ROLES",
      sec1Lbl: "STDIN / EMAIL",
      sec2Lbl: "GIT REMOTE"
    }
  };
  var QR_SVG_PATH = "M1 1h1v1h-1zM2 1h1v1h-1zM3 1h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM6 1h1v1h-1zM7 1h1v1h-1zM9 1h1v1h-1zM11 1h1v1h-1zM13 1h1v1h-1zM14 1h1v1h-1zM17 1h1v1h-1zM20 1h1v1h-1zM21 1h1v1h-1zM23 1h1v1h-1zM24 1h1v1h-1zM25 1h1v1h-1zM26 1h1v1h-1zM27 1h1v1h-1zM28 1h1v1h-1zM29 1h1v1h-1zM1 2h1v1h-1zM7 2h1v1h-1zM10 2h1v1h-1zM11 2h1v1h-1zM12 2h1v1h-1zM13 2h1v1h-1zM14 2h1v1h-1zM17 2h1v1h-1zM18 2h1v1h-1zM19 2h1v1h-1zM21 2h1v1h-1zM23 2h1v1h-1zM29 2h1v1h-1zM1 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM7 3h1v1h-1zM9 3h1v1h-1zM10 3h1v1h-1zM11 3h1v1h-1zM14 3h1v1h-1zM15 3h1v1h-1zM17 3h1v1h-1zM19 3h1v1h-1zM20 3h1v1h-1zM23 3h1v1h-1zM25 3h1v1h-1zM26 3h1v1h-1zM27 3h1v1h-1zM29 3h1v1h-1zM1 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM7 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM11 4h1v1h-1zM13 4h1v1h-1zM14 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM23 4h1v1h-1zM25 4h1v1h-1zM26 4h1v1h-1zM27 4h1v1h-1zM29 4h1v1h-1zM1 5h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM7 5h1v1h-1zM9 5h1v1h-1zM12 5h1v1h-1zM13 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM16 5h1v1h-1zM17 5h1v1h-1zM18 5h1v1h-1zM20 5h1v1h-1zM23 5h1v1h-1zM25 5h1v1h-1zM26 5h1v1h-1zM27 5h1v1h-1zM29 5h1v1h-1zM1 6h1v1h-1zM7 6h1v1h-1zM11 6h1v1h-1zM12 6h1v1h-1zM15 6h1v1h-1zM17 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM23 6h1v1h-1zM29 6h1v1h-1zM1 7h1v1h-1zM2 7h1v1h-1zM3 7h1v1h-1zM4 7h1v1h-1zM5 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM9 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM15 7h1v1h-1zM17 7h1v1h-1zM19 7h1v1h-1zM21 7h1v1h-1zM23 7h1v1h-1zM24 7h1v1h-1zM25 7h1v1h-1zM26 7h1v1h-1zM27 7h1v1h-1zM28 7h1v1h-1zM29 7h1v1h-1zM11 8h1v1h-1zM13 8h1v1h-1zM17 8h1v1h-1zM18 8h1v1h-1zM1 9h1v1h-1zM2 9h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM9 9h1v1h-1zM11 9h1v1h-1zM12 9h1v1h-1zM13 9h1v1h-1zM14 9h1v1h-1zM16 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM20 9h1v1h-1zM21 9h1v1h-1zM22 9h1v1h-1zM25 9h1v1h-1zM26 9h1v1h-1zM27 9h1v1h-1zM29 9h1v1h-1zM1 10h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM14 10h1v1h-1zM17 10h1v1h-1zM18 10h1v1h-1zM19 10h1v1h-1zM20 10h1v1h-1zM21 10h1v1h-1zM22 10h1v1h-1zM23 10h1v1h-1zM24 10h1v1h-1zM25 10h1v1h-1zM29 10h1v1h-1zM1 11h1v1h-1zM2 11h1v1h-1zM3 11h1v1h-1zM4 11h1v1h-1zM6 11h1v1h-1zM7 11h1v1h-1zM9 11h1v1h-1zM10 11h1v1h-1zM11 11h1v1h-1zM12 11h1v1h-1zM13 11h1v1h-1zM14 11h1v1h-1zM17 11h1v1h-1zM19 11h1v1h-1zM23 11h1v1h-1zM24 11h1v1h-1zM25 11h1v1h-1zM27 11h1v1h-1zM28 11h1v1h-1zM1 12h1v1h-1zM2 12h1v1h-1zM3 12h1v1h-1zM4 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM11 12h1v1h-1zM16 12h1v1h-1zM20 12h1v1h-1zM22 12h1v1h-1zM23 12h1v1h-1zM25 12h1v1h-1zM29 12h1v1h-1zM2 13h1v1h-1zM3 13h1v1h-1zM5 13h1v1h-1zM7 13h1v1h-1zM8 13h1v1h-1zM10 13h1v1h-1zM11 13h1v1h-1zM13 13h1v1h-1zM15 13h1v1h-1zM18 13h1v1h-1zM20 13h1v1h-1zM24 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM1 14h1v1h-1zM2 14h1v1h-1zM4 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM12 14h1v1h-1zM13 14h1v1h-1zM15 14h1v1h-1zM16 14h1v1h-1zM17 14h1v1h-1zM20 14h1v1h-1zM23 14h1v1h-1zM27 14h1v1h-1zM28 14h1v1h-1zM29 14h1v1h-1zM3 15h1v1h-1zM4 15h1v1h-1zM7 15h1v1h-1zM8 15h1v1h-1zM9 15h1v1h-1zM10 15h1v1h-1zM12 15h1v1h-1zM14 15h1v1h-1zM17 15h1v1h-1zM20 15h1v1h-1zM21 15h1v1h-1zM24 15h1v1h-1zM27 15h1v1h-1zM28 15h1v1h-1zM29 15h1v1h-1zM2 16h1v1h-1zM5 16h1v1h-1zM6 16h1v1h-1zM8 16h1v1h-1zM9 16h1v1h-1zM11 16h1v1h-1zM12 16h1v1h-1zM15 16h1v1h-1zM17 16h1v1h-1zM20 16h1v1h-1zM21 16h1v1h-1zM23 16h1v1h-1zM28 16h1v1h-1zM2 17h1v1h-1zM3 17h1v1h-1zM7 17h1v1h-1zM11 17h1v1h-1zM13 17h1v1h-1zM15 17h1v1h-1zM19 17h1v1h-1zM21 17h1v1h-1zM22 17h1v1h-1zM24 17h1v1h-1zM25 17h1v1h-1zM26 17h1v1h-1zM28 17h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM10 18h1v1h-1zM15 18h1v1h-1zM16 18h1v1h-1zM18 18h1v1h-1zM21 18h1v1h-1zM24 18h1v1h-1zM26 18h1v1h-1zM27 18h1v1h-1zM28 18h1v1h-1zM1 19h1v1h-1zM5 19h1v1h-1zM6 19h1v1h-1zM7 19h1v1h-1zM9 19h1v1h-1zM10 19h1v1h-1zM14 19h1v1h-1zM15 19h1v1h-1zM16 19h1v1h-1zM18 19h1v1h-1zM22 19h1v1h-1zM24 19h1v1h-1zM25 19h1v1h-1zM27 19h1v1h-1zM3 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM12 20h1v1h-1zM14 20h1v1h-1zM15 20h1v1h-1zM17 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM20 20h1v1h-1zM22 20h1v1h-1zM27 20h1v1h-1zM2 21h1v1h-1zM3 21h1v1h-1zM6 21h1v1h-1zM7 21h1v1h-1zM8 21h1v1h-1zM14 21h1v1h-1zM15 21h1v1h-1zM18 21h1v1h-1zM21 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM25 21h1v1h-1zM26 21h1v1h-1zM27 21h1v1h-1zM9 22h1v1h-1zM10 22h1v1h-1zM11 22h1v1h-1zM17 22h1v1h-1zM18 22h1v1h-1zM19 22h1v1h-1zM21 22h1v1h-1zM25 22h1v1h-1zM26 22h1v1h-1zM27 22h1v1h-1zM28 22h1v1h-1zM29 22h1v1h-1zM1 23h1v1h-1zM2 23h1v1h-1zM3 23h1v1h-1zM4 23h1v1h-1zM5 23h1v1h-1zM6 23h1v1h-1zM7 23h1v1h-1zM10 23h1v1h-1zM15 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM23 23h1v1h-1zM25 23h1v1h-1zM26 23h1v1h-1zM28 23h1v1h-1zM1 24h1v1h-1zM7 24h1v1h-1zM10 24h1v1h-1zM12 24h1v1h-1zM13 24h1v1h-1zM14 24h1v1h-1zM15 24h1v1h-1zM16 24h1v1h-1zM17 24h1v1h-1zM19 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM25 24h1v1h-1zM26 24h1v1h-1zM1 25h1v1h-1zM3 25h1v1h-1zM4 25h1v1h-1zM5 25h1v1h-1zM7 25h1v1h-1zM11 25h1v1h-1zM12 25h1v1h-1zM16 25h1v1h-1zM17 25h1v1h-1zM18 25h1v1h-1zM21 25h1v1h-1zM22 25h1v1h-1zM23 25h1v1h-1zM24 25h1v1h-1zM25 25h1v1h-1zM27 25h1v1h-1zM1 26h1v1h-1zM3 26h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM7 26h1v1h-1zM9 26h1v1h-1zM12 26h1v1h-1zM14 26h1v1h-1zM16 26h1v1h-1zM17 26h1v1h-1zM18 26h1v1h-1zM19 26h1v1h-1zM20 26h1v1h-1zM22 26h1v1h-1zM24 26h1v1h-1zM25 26h1v1h-1zM26 26h1v1h-1zM29 26h1v1h-1zM1 27h1v1h-1zM3 27h1v1h-1zM4 27h1v1h-1zM5 27h1v1h-1zM7 27h1v1h-1zM9 27h1v1h-1zM10 27h1v1h-1zM11 27h1v1h-1zM13 27h1v1h-1zM15 27h1v1h-1zM24 27h1v1h-1zM27 27h1v1h-1zM29 27h1v1h-1zM1 28h1v1h-1zM7 28h1v1h-1zM9 28h1v1h-1zM13 28h1v1h-1zM14 28h1v1h-1zM17 28h1v1h-1zM19 28h1v1h-1zM21 28h1v1h-1zM23 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM28 28h1v1h-1zM1 29h1v1h-1zM2 29h1v1h-1zM3 29h1v1h-1zM4 29h1v1h-1zM5 29h1v1h-1zM6 29h1v1h-1zM7 29h1v1h-1zM9 29h1v1h-1zM12 29h1v1h-1zM16 29h1v1h-1zM19 29h1v1h-1zM20 29h1v1h-1zM21 29h1v1h-1zM23 29h1v1h-1zM25 29h1v1h-1zM28 29h1v1h-1z";

  var selectedCardId = "02";
  var bumpArmBtn = document.getElementById("bump-arm-btn");
  var bumpHud = document.getElementById("bump-armed-hud");
  var bumpPreviewBtn = document.getElementById("bump-preview-btn");
  var bumpDisarmBtn = document.getElementById("bump-disarm-btn");
  var bumpModal = document.getElementById("bump-modal");
  var bumpCloseBtn = document.getElementById("bump-sheet-close");
  var bumpAddWalletLink = document.getElementById("bump-add-wallet");
  var passCardEl = document.getElementById("wallet-pass-card");
  var qrToggleBtn = document.getElementById("bump-qr-toggle");
  var qrDrawerEl = document.getElementById("wp-qr-drawer");
  var qrSvgEl = document.getElementById("wp-qr-svg");

  if (qrSvgEl) {
    qrSvgEl.innerHTML = '<rect width="31" height="31" fill="#fff"/><path fill="#111" d="' + QR_SVG_PATH + '"/>';
  }

  function applyCardStyle(id) {
    var code = CARD_DECK[id] ? id : "02";
    selectedCardId = code;
    var meta = CARD_DECK[code];
    document.querySelectorAll("[data-card-pick]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-card-pick") === code);
    });
    if (passCardEl) {
      passCardEl.setAttribute("data-style", code);
      passCardEl.querySelectorAll("[data-face]").forEach(function (face) {
        face.hidden = !(qrDrawerEl && qrDrawerEl.hidden) || face.getAttribute("data-face") !== code;
      });
    }
    var setTxt = function (elId, val) {
      var el = document.getElementById(elId);
      if (el) el.textContent = val;
    };
    setTxt("wp-seal", meta.seal);
    setTxt("wp-brand-name", meta.name);
    setTxt("wp-brand-sub", meta.sub);
    setTxt("wp-status-lbl", meta.statusLbl);
    setTxt("wp-sec1-lbl", meta.sec1Lbl);
    setTxt("wp-sec2-lbl", meta.sec2Lbl);
    if (bumpAddWalletLink) bumpAddWalletLink.href = meta.url;
    if (bumpArmBtn && bumpArmBtn.classList.contains("is-armed")) {
      setBumpUrlParam(true);
    }
  }

  document.querySelectorAll("[data-card-pick]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (qrDrawerEl && !qrDrawerEl.hidden && qrToggleBtn) {
        qrDrawerEl.hidden = true;
        qrToggleBtn.setAttribute("aria-pressed", "false");
      }
      applyCardStyle(btn.getAttribute("data-card-pick"));
    });
  });

  if (qrToggleBtn && qrDrawerEl) {
    qrToggleBtn.addEventListener("click", function () {
      var showQr = qrDrawerEl.hidden;
      qrDrawerEl.hidden = !showQr;
      qrToggleBtn.setAttribute("aria-pressed", showQr ? "true" : "false");
      if (passCardEl) {
        passCardEl.querySelectorAll("[data-face]").forEach(function (face) {
          face.hidden = showQr || face.getAttribute("data-face") !== selectedCardId;
        });
      }
    });
  }

  // Also open the 3-card deck modal when clicking Wallet Card links on the page
  document.querySelectorAll('a[href$="levi.pkpass"]').forEach(function (link) {
    if (link.id === "bump-add-wallet") return;
    link.addEventListener("click", function (e) {
      e.preventDefault();
      openBumpModal(false);
    });
  });

  if (passCardEl) {
    var updateCardTilt = function (clientX, clientY) {
      var r = passCardEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var nx = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      var ny = Math.max(0, Math.min(1, (clientY - r.top) / r.height));
      var ry = ((nx - 0.5) * 16).toFixed(2) + "deg";
      var rx = ((0.5 - ny) * 13).toFixed(2) + "deg";
      passCardEl.style.setProperty("--rx", rx);
      passCardEl.style.setProperty("--ry", ry);
      passCardEl.style.setProperty("--gx", (nx * 100).toFixed(1) + "%");
      passCardEl.style.setProperty("--gy", (ny * 100).toFixed(1) + "%");
    };
    var resetCardTilt = function () {
      passCardEl.style.setProperty("--rx", "0deg");
      passCardEl.style.setProperty("--ry", "0deg");
      passCardEl.style.setProperty("--gx", "52%");
      passCardEl.style.setProperty("--gy", "35%");
    };
    passCardEl.addEventListener("pointermove", function (e) { updateCardTilt(e.clientX, e.clientY); });
    passCardEl.addEventListener("pointerleave", resetCardTilt);
    passCardEl.addEventListener("touchmove", function (e) {
      if (e.touches && e.touches[0]) updateCardTilt(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    passCardEl.addEventListener("touchend", resetCardTilt);
  }

  function setBumpUrlParam(on) {
    try {
      var u = new URL(location.href);
      u.searchParams.delete("arm");
      if (on) {
        u.searchParams.set("bump", "1");
        u.searchParams.set("card", selectedCardId);
      } else {
        u.searchParams.delete("bump");
        u.searchParams.delete("card");
      }
      history.replaceState(null, "", u);
    } catch (_) {}
  }

  function setArmedState(armed) {
    try {
      if (armed) sessionStorage.setItem("portfolio-bump-armed", "1");
      else sessionStorage.removeItem("portfolio-bump-armed");
    } catch (_) {}
    setBumpUrlParam(armed);
    if (bumpArmBtn) {
      bumpArmBtn.classList.toggle("is-armed", armed);
      bumpArmBtn.setAttribute("aria-pressed", armed ? "true" : "false");
    }
    if (bumpHud) bumpHud.hidden = !armed;
  }

  function openBumpModal(autoTriggerWallet) {
    if (!bumpModal) return;
    bumpModal.hidden = false;
    var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    if (autoTriggerWallet && isIOS) {
      var popKey = "portfolio-bump-popped-" + selectedCardId;
      var alreadyPopped = false;
      try { alreadyPopped = sessionStorage.getItem(popKey) === "1"; } catch (_) {}
      if (!alreadyPopped) {
        try { sessionStorage.setItem(popKey, "1"); } catch (_) {}
        setTimeout(function () {
          window.location.href = CARD_DECK[selectedCardId].url;
        }, 380);
      }
    }
  }

  function closeBumpModal() {
    if (bumpModal) bumpModal.hidden = true;
  }

  (function initBumpFlow() {
    var sp = new URLSearchParams(location.search);
    applyCardStyle(sp.get("card") || "02");
    var wantArm = sp.get("arm") === "1";
    var isBumpLink = sp.get("bump") === "1";
    var isSenderArmed = false;
    try { isSenderArmed = sessionStorage.getItem("portfolio-bump-armed") === "1"; } catch (_) {}

    if (wantArm) {
      // Bookmarkable sender shortcut (?arm=1): silently arms sessionStorage and rewrites URL to ?bump=1 for Safari Head-to-Head AirDrop!
      setArmedState(true);
    } else if (isBumpLink && isSenderArmed) {
      setArmedState(true);
    } else if (isBumpLink && !isSenderArmed) {
      // Receiver opened ?bump=1 via Head-to-Head AirDrop! Show card modal & auto-pop native Apple Wallet sheet on iOS.
      openBumpModal(true);
    }

    if (bumpArmBtn) {
      bumpArmBtn.addEventListener("click", function () {
        var currentlyArmed = bumpArmBtn.classList.contains("is-armed");
        setArmedState(!currentlyArmed);
      });
    }
    if (bumpDisarmBtn) {
      bumpDisarmBtn.addEventListener("click", function () { setArmedState(false); });
    }
    if (bumpPreviewBtn) {
      bumpPreviewBtn.addEventListener("click", function () { openBumpModal(false); });
    }
    if (bumpCloseBtn) {
      bumpCloseBtn.addEventListener("click", closeBumpModal);
    }
    if (bumpModal) {
      bumpModal.addEventListener("click", function (e) {
        if (e.target === bumpModal) closeBumpModal();
      });
      window.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !bumpModal.hidden) closeBumpModal();
      });
    }
  })();
})();
