(function () {
  var state = { lang: "en", platform: "all", activeId: APPS_DATA[0].id };

  // ---------- 0. Owner / Agent-Controlled Site Theme Engine ----------
  // Visitors always see the theme published in themes/registry.json (`activeTheme`).
  // Hidden URL params (?theme=<id> or ?season=off|christmas|newyear) exist only for
  // owner/agent pre-publish QA and OG capture.
  var themeRegistry = (typeof THEMES_CONFIG !== "undefined" && THEMES_CONFIG) ? THEMES_CONFIG : {
    activeTheme: "editorial",
    themes: [{ id: "editorial", banner: "saul-max", effects: "off", tokens: { light: {}, dark: {} } }]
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

  function resolveActiveSiteTheme() {
    var qTheme = urlParams.get("theme");
    if (qTheme && findThemeById(qTheme)) return qTheme;
    var qSeason = urlParams.get("season");
    if (qSeason === "off") return "editorial";
    if (qSeason && findThemeById(qSeason)) return qSeason;
    if (themeRegistry.activeTheme && findThemeById(themeRegistry.activeTheme)) {
      return themeRegistry.activeTheme;
    }
    return themesList[0] ? themesList[0].id : "editorial";
  }

  state.siteTheme = resolveActiveSiteTheme();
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
      ? (state.lang === "zh" ? "切换浅色模式" : state.lang === "fr" ? "Passer en mode clair" : state.lang === "es" ? "Cambiar a modo claro" : "Switch to light mode")
      : (state.lang === "zh" ? "切换深色模式" : state.lang === "fr" ? "Passer en mode sombre" : state.lang === "es" ? "Cambiar a modo oscuro" : "Switch to dark mode");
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
  var dockWrapEl = document.getElementById("apps-dock-wrap");
  var filterEl = document.getElementById("platform-filters");
  var tipEl = document.getElementById("app-ios-tip");
  var tipIconEl = document.getElementById("app-tip-icon");
  var tipTitleEl = document.getElementById("app-tip-title");
  var tipYearEl = document.getElementById("app-tip-year");
  var tipTagEl = document.getElementById("app-tip-tag");
  var tipPlatsEl = document.getElementById("app-tip-plats");
  var tipCatEl = document.getElementById("app-tip-cat");
  var tipHideTimer = null;
  var tipActiveTile = null;

  function canShowHoverTip() {
    return Boolean(tipEl && dockWrapEl && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }

  function positionAppTip(tileEl) {
    if (!tipEl || !dockWrapEl || !tileEl) return;
    var wrapRect = dockWrapEl.getBoundingClientRect();
    var tileRect = tileEl.getBoundingClientRect();
    var tipW = tipEl.offsetWidth || 274;
    var tipH = tipEl.offsetHeight || 112;
    var gap = 12;

    // Decide vertical placement: prefer above tile unless blocked by sticky topbar (58px)
    var spaceAbove = tileRect.top - 72;
    var placement = spaceAbove >= tipH + gap ? "top" : "bottom";
    tipEl.setAttribute("data-placement", placement);

    var tileCenterX = (tileRect.left - wrapRect.left) + (tileRect.width / 2);
    var desiredLeft = tileCenterX - (tipW / 2);

    // Clamp horizontally within viewport with 16px margin
    var minLeft = 16 - wrapRect.left;
    var maxLeft = (window.innerWidth - 16 - tipW) - wrapRect.left;
    var clampedLeft = Math.max(minLeft, Math.min(desiredLeft, maxLeft));

    var topPos = placement === "top"
      ? (tileRect.top - wrapRect.top) - tipH - gap
      : (tileRect.bottom - wrapRect.top) + gap;

    var arrowX = Math.max(22, Math.min(tileCenterX - clampedLeft, tipW - 22));

    tipEl.style.left = Math.round(clampedLeft) + "px";
    tipEl.style.top = Math.round(topPos) + "px";
    tipEl.style.setProperty("--tip-arrow-x", Math.round(arrowX) + "px");
  }

  function showAppTip(app, tileEl) {
    if (!canShowHoverTip() || !app || !tileEl) return;
    if (tipHideTimer) {
      clearTimeout(tipHideTimer);
      tipHideTimer = null;
    }
    var lang = state.lang;
    tipActiveTile = tileEl;

    if (tipIconEl) {
      if (app.icon) {
        tipIconEl.setAttribute("src", app.icon);
        tipIconEl.style.display = "block";
      } else {
        tipIconEl.style.display = "none";
      }
    }
    if (tipTitleEl) tipTitleEl.textContent = pick(app.name, lang);
    if (tipYearEl) tipYearEl.textContent = app.year || "";
    if (tipTagEl) tipTagEl.textContent = pick(app.tag, lang);
    if (tipPlatsEl) {
      tipPlatsEl.innerHTML = (app.platforms || []).map(function (p) {
        return '<span class="app-ios-tip-plat">' + p + '</span>';
      }).join("");
    }
    if (tipCatEl) {
      var catParts = pick(app.cat, lang).split("·");
      var catLabel = (catParts.length > 1 ? catParts[catParts.length - 1] : catParts[0]).trim();
      var isDupPlatform = (app.platforms || []).some(function (p) {
        return p.toLowerCase() === catLabel.toLowerCase();
      });
      tipCatEl.textContent = isDupPlatform ? "" : catLabel;
    }

    positionAppTip(tileEl);
    tipEl.classList.add("is-visible");
    tipEl.setAttribute("aria-hidden", "false");
  }

  function hideAppTip(immediate) {
    if (!tipEl) return;
    if (tipHideTimer) {
      clearTimeout(tipHideTimer);
      tipHideTimer = null;
    }
    var doHide = function () {
      tipActiveTile = null;
      tipEl.classList.remove("is-visible");
      tipEl.setAttribute("aria-hidden", "true");
    };
    if (immediate) {
      doHide();
    } else {
      tipHideTimer = setTimeout(doHide, 70);
    }
  }

  if (indexEl) {
    indexEl.addEventListener("mouseleave", function () { hideAppTip(true); });
  }
  window.addEventListener("scroll", function () {
    if (tipActiveTile && tipEl && tipEl.classList.contains("is-visible")) {
      positionAppTip(tipActiveTile);
    }
  }, { passive: true });
  window.addEventListener("resize", function () {
    if (tipActiveTile && tipEl && tipEl.classList.contains("is-visible")) {
      positionAppTip(tipActiveTile);
    }
  }, { passive: true });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hideAppTip(true);
  });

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
      all: { en: "All platforms (" + allN + ")", fr: "Toutes les plateformes (" + allN + ")", es: "Todas las plataformas (" + allN + ")", zh: "全平台 (" + allN + ")" },
      macos: { en: "macOS (" + macN + ")", fr: "macOS (" + macN + ")", es: "macOS (" + macN + ")", zh: "macOS (" + macN + ")" },
      ios: { en: "iOS & watchOS (" + iosN + ")", fr: "iOS & watchOS (" + iosN + ")", es: "iOS y watchOS (" + iosN + ")", zh: "iOS & watchOS (" + iosN + ")" }
    };
    filterEl.querySelectorAll(".platform-pill").forEach(function (btn) {
      var p = btn.getAttribute("data-platform");
      btn.setAttribute("data-en", labels[p].en);
      btn.setAttribute("data-fr", labels[p].fr);
      btn.setAttribute("data-es", labels[p].es);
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
    var prefix = lang === "zh" ? "预览 · " : lang === "fr" ? "APERÇU · " : lang === "es" ? "VISTA PREVIA · " : "PREVIEW · ";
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
    hideAppTip(true);
    updateFilterLabels();
    var visible = APPS_DATA.filter(function (a) { return matchesPlatform(a, state.platform); });
    if (!visible.some(function (a) { return a.id === state.activeId; }) && visible.length) {
      state.activeId = visible[0].id;
    }
    indexEl.innerHTML = visible.map(function (app) {
      var active = app.id === state.activeId ? " active" : "";
      var appName = pick(app.name, lang);
      return (
        '<li class="app-row' + active + '" data-app-id="' + app.id + '">' +
          '<button type="button" class="app-row-btn" aria-pressed="' + (active ? "true" : "false") + '" aria-label="' + appName + '">' +
            (app.icon ? '<img class="app-icon" src="' + app.icon + '" alt="" width="62" height="62">' : '') +
            '<span class="app-tile-label">' + appName + '</span>' +
          '</button>' +
        '</li>'
      );
    }).join("");

    indexEl.querySelectorAll(".app-row").forEach(function (li) {
      var id = li.getAttribute("data-app-id");
      var btn = li.querySelector(".app-row-btn");
      var appObj = APPS_DATA.find(function (a) { return a.id === id; });
      function activate() {
        if (state.activeId === id) return;
        state.activeId = id;
        indexEl.querySelectorAll(".app-row").forEach(function (row) {
          var isMe = row.getAttribute("data-app-id") === id;
          row.classList.toggle("active", isMe);
          row.querySelector(".app-row-btn").setAttribute("aria-pressed", isMe ? "true" : "false");
        });
        if (appObj) renderStage(appObj);
      }
      btn.addEventListener("mouseenter", function () {
        if (window.matchMedia("(min-width: 1025px)").matches) activate();
        showAppTip(appObj, li);
      });
      btn.addEventListener("mouseleave", function () {
        hideAppTip(false);
      });
      btn.addEventListener("focus", function () {
        activate();
        showAppTip(appObj, li);
      });
      btn.addEventListener("blur", function () {
        hideAppTip(false);
      });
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
  var browserLang = /^zh/i.test(navLang) ? "zh" : /^fr/i.test(navLang) ? "fr" : /^es/i.test(navLang) ? "es" : "en";
  var initLang = /^(en|fr|es|zh)$/.test(reqLang) ? reqLang : /^(en|fr|es|zh)$/.test(savedLang) ? savedLang : browserLang;
  var enTitle = document.title;

  function applyLang(next) {
    state.lang = next;
    document.documentElement.lang = next === "zh" ? "zh-CN" : next === "fr" ? "fr" : next === "es" ? "es" : "en";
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
        : next === "es"
          ? "Levi Lei — Ingeniero iOS y TypeScript Full-Stack"
          : enTitle;
    langBtn.innerHTML = next === "zh"
      ? "EN/FR/ES/<b>中</b>"
      : next === "es"
        ? "EN/FR/<b>ES</b>/中"
        : next === "fr"
          ? "EN/<b>FR</b>/ES/中"
          : "<b>EN</b>/FR/ES/中";
    langBtn.setAttribute(
      "aria-label",
      next === "en" ? "Passer en français" : next === "fr" ? "Cambiar a español" : next === "es" ? "切换为中文" : "Switch to English"
    );
    renderTheme(document.documentElement.getAttribute("data-theme"));
    renderAppList();
    if (typeof refreshHeatmapLang === "function") refreshHeatmapLang();
  }

  applyLang(initLang);
  langBtn.addEventListener("click", function () {
    var order = ["en", "fr", "es", "zh"];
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
      copyBtn.textContent = state.lang === "zh" ? "已复制邮箱 ✓" : state.lang === "fr" ? "E-mail copié ✓" : state.lang === "es" ? "Correo copiado ✓" : "Copied ✓";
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
        saulCopy.textContent = state.lang === "zh" ? "已复制 ✓" : state.lang === "fr" ? "Copié ✓" : state.lang === "es" ? "Copiado ✓" : "Copied ✓";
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

  // ---------- 4b. Pluggable Top Ad Banner Loader (zero-fetch when active banner is inlined) ----------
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
    es: "🧊 Hielo agrietado · día de muchos commits",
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
    var dEs = cell.getAttribute("data-date-es") || dEn;
    var dZh = cell.getAttribute("data-date-zh") || dEn;
    if (hmInsDate) {
      hmInsDate.setAttribute("datetime", cell.getAttribute("data-date") || "");
      hmInsDate.setAttribute("data-en", dEn);
      hmInsDate.setAttribute("data-fr", dFr);
      hmInsDate.setAttribute("data-es", dEs);
      hmInsDate.setAttribute("data-zh", dZh);
      hmInsDate.textContent = cellText(cell, "date");
    }
    if (hmInsTag) {
      var prefix = tier === "stealth" ? "🔒 " : "";
      hmInsTag.setAttribute("data-en", prefix + (cell.getAttribute("data-tag-en") || ""));
      hmInsTag.setAttribute("data-fr", prefix + (cell.getAttribute("data-tag-fr") || ""));
      hmInsTag.setAttribute("data-es", prefix + (cell.getAttribute("data-tag-es") || ""));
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
      hmInsSum.setAttribute("data-es", cell.getAttribute("data-sum-es") || "");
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
        hmInsLink.setAttribute("data-es", cell.getAttribute("data-link-es") || "");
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

  var CARD_ORDER = ["02", "01", "05"];
  var selectedCardId = "02";
  var bumpArmBtn = document.getElementById("bump-arm-btn");
  var bumpHud = document.getElementById("bump-armed-hud");
  var bumpPreviewBtn = document.getElementById("bump-preview-btn");
  var bumpDisarmBtn = document.getElementById("bump-disarm-btn");
  var bumpModal = document.getElementById("bump-modal");
  var bumpCloseBtn = document.getElementById("bump-sheet-close");
  var bumpAddWalletLink = document.getElementById("bump-add-wallet");
  var deckStackEl = document.getElementById("wallet-deck-stack");
  var deckCards = deckStackEl ? Array.prototype.slice.call(deckStackEl.querySelectorAll(".wallet-pass-preview[data-card-id]")) : [];
  var swipeHintEl = document.getElementById("wallet-swipe-hint");
  var qrToggleBtn = document.getElementById("bump-qr-toggle");
  var qrDrawerEl = document.getElementById("wp-qr-drawer");
  var qrSvgEl = document.getElementById("wp-qr-svg");
  var walletPillEl = document.getElementById("wallet-iphone-pill");
  var walletPillOpenBtn = document.getElementById("wallet-pill-open");
  var walletPillCloseBtn = document.getElementById("wallet-pill-close");
  var WALLET_PILL_DISMISS_KEY = "portfolio-wallet-hint-dismissed-v1";
  var WALLET_PILL_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
  var hideWalletReminder = function () {};
  var isSwipingTransition = false;

  if (qrSvgEl) {
    qrSvgEl.innerHTML = '<rect width="31" height="31" fill="#fff"/><path fill="#111" d="' + QR_SVG_PATH + '"/>';
  }

  function getCardEl(id) {
    for (var i = 0; i < deckCards.length; i++) {
      if (deckCards[i].getAttribute("data-card-id") === id) return deckCards[i];
    }
    return null;
  }

  function resetCardInlineMotion(card) {
    if (!card) return;
    card.classList.remove("is-dragging", "is-flying-out");
    card.style.removeProperty("--dx");
    card.style.removeProperty("--dy");
    card.style.removeProperty("--rot");
    card.style.removeProperty("--rx");
    card.style.removeProperty("--ry");
    card.style.setProperty("--gx", "52%");
    card.style.setProperty("--gy", "35%");
  }

  function layoutDeckStack(activeId) {
    var idx = CARD_ORDER.indexOf(activeId);
    if (idx === -1) idx = 0;
    if (deckStackEl) {
      deckStackEl.classList.remove("is-dragging");
      deckStackEl.style.setProperty("--drag-p", "0");
    }
    deckCards.forEach(function (card) {
      var cId = card.getAttribute("data-card-id");
      var cIdx = CARD_ORDER.indexOf(cId);
      var pos = (cIdx - idx + CARD_ORDER.length) % CARD_ORDER.length;
      resetCardInlineMotion(card);
      card.setAttribute("data-stack-pos", String(pos));
      card.setAttribute("aria-hidden", pos === 0 ? "false" : "true");
    });
  }

  function setQrOpen(showQr) {
    if (!qrDrawerEl || !qrToggleBtn) return;
    qrDrawerEl.hidden = !showQr;
    qrToggleBtn.setAttribute("aria-pressed", showQr ? "true" : "false");
    if (deckStackEl) deckStackEl.classList.toggle("is-qr-open", showQr);
    if (swipeHintEl) swipeHintEl.hidden = showQr;
  }

  function applyCardStyle(id) {
    var code = CARD_DECK[id] ? id : "02";
    selectedCardId = code;
    var meta = CARD_DECK[code];
    document.querySelectorAll("[data-card-pick]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-card-pick") === code);
    });
    layoutDeckStack(code);
    if (bumpAddWalletLink) bumpAddWalletLink.href = meta.url;
    if (bumpArmBtn && bumpArmBtn.classList.contains("is-armed")) {
      setBumpUrlParam(true);
    }
  }

  function swipeAdvanceCard(direction, startDx, startDy) {
    // direction: -1 (swiped left -> next card) or +1 (swiped right -> next card in Tinder stack, or previous if desired;
    // in a 3-card Tinder stack, flinging the top card either left or right peels it off to reveal stack-pos 1!)
    if (isSwipingTransition) return;
    var topCard = getCardEl(selectedCardId);
    var curIdx = CARD_ORDER.indexOf(selectedCardId);
    var nextId = CARD_ORDER[(curIdx + 1) % CARD_ORDER.length];
    if (!topCard || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyCardStyle(nextId);
      return;
    }
    isSwipingTransition = true;
    var flyDir = direction >= 0 ? 1 : -1;
    var throwX = flyDir * Math.max(360, (topCard.offsetWidth || 320) * 1.18);
    var throwY = (startDy || 0) * 1.15 + 14;
    var throwRot = flyDir * 17;

    if (deckStackEl) {
      deckStackEl.classList.remove("is-dragging");
      deckStackEl.style.setProperty("--drag-p", "1");
    }
    topCard.classList.remove("is-dragging");
    topCard.classList.add("is-flying-out");
    topCard.style.setProperty("--dx", throwX.toFixed(1) + "px");
    topCard.style.setProperty("--dy", throwY.toFixed(1) + "px");
    topCard.style.setProperty("--rot", throwRot.toFixed(1) + "deg");
    if (swipeHintEl) swipeHintEl.classList.add("is-muted");

    // Pre-highlight destination pill & link immediately so UI feels snappy
    document.querySelectorAll("[data-card-pick]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-card-pick") === nextId);
    });
    if (bumpAddWalletLink) bumpAddWalletLink.href = CARD_DECK[nextId].url;

    setTimeout(function () {
      isSwipingTransition = false;
      applyCardStyle(nextId);
    }, 255);
  }

  document.querySelectorAll("[data-card-pick]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (isSwipingTransition) return;
      if (qrDrawerEl && !qrDrawerEl.hidden) {
        setQrOpen(false);
      }
      var targetId = btn.getAttribute("data-card-pick");
      if (targetId === selectedCardId) return;
      applyCardStyle(targetId);
    });
  });

  if (qrToggleBtn && qrDrawerEl) {
    qrToggleBtn.addEventListener("click", function () {
      setQrOpen(qrDrawerEl.hidden);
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

  // Tinder-style horizontal drag / swipe + subtle 3D hover sheen on the active top card
  if (deckStackEl && deckCards.length) {
    var dragState = null;

    var updateHoverTilt = function (clientX, clientY) {
      if (dragState || isSwipingTransition) return;
      var topCard = getCardEl(selectedCardId);
      if (!topCard) return;
      var r = topCard.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var nx = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      var ny = Math.max(0, Math.min(1, (clientY - r.top) / r.height));
      topCard.style.setProperty("--ry", ((nx - 0.5) * 14).toFixed(2) + "deg");
      topCard.style.setProperty("--rx", ((0.5 - ny) * 11).toFixed(2) + "deg");
      topCard.style.setProperty("--gx", (nx * 100).toFixed(1) + "%");
      topCard.style.setProperty("--gy", (ny * 100).toFixed(1) + "%");
    };

    var resetHoverTilt = function () {
      if (dragState || isSwipingTransition) return;
      var topCard = getCardEl(selectedCardId);
      if (!topCard) return;
      topCard.style.setProperty("--rx", "0deg");
      topCard.style.setProperty("--ry", "0deg");
      topCard.style.setProperty("--gx", "52%");
      topCard.style.setProperty("--gy", "35%");
    };

    deckStackEl.addEventListener("pointerdown", function (e) {
      if (isSwipingTransition) return;
      if (qrDrawerEl && !qrDrawerEl.hidden) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      var topCard = getCardEl(selectedCardId);
      if (!topCard || !topCard.contains(e.target)) return;

      var rect = topCard.getBoundingClientRect();
      dragState = {
        pointerId: e.pointerId,
        card: topCard,
        width: rect.width || 320,
        height: rect.height || 200,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastTime: Date.now(),
        vx: 0,
        dx: 0,
        dy: 0,
        lockedAxis: null // "x" | "y" | null
      };
      // Pivot twist direction subtly depends on whether finger grabs upper or lower half (classic Tinder feel)
      dragState.grabSign = (e.clientY - rect.top) > (rect.height * 0.62) ? -0.72 : 1;
      try { topCard.setPointerCapture(e.pointerId); } catch (_) {}
    });

    deckStackEl.addEventListener("pointermove", function (e) {
      if (!dragState) {
        if (e.pointerType === "mouse") updateHoverTilt(e.clientX, e.clientY);
        return;
      }
      if (e.pointerId !== dragState.pointerId) return;

      var dx = e.clientX - dragState.startX;
      var dy = e.clientY - dragState.startY;

      if (!dragState.lockedAxis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (e.pointerType !== "mouse" && Math.abs(dy) > Math.abs(dx) * 1.25) {
          // User is scrolling vertically; release horizontal swipe capture
          try { dragState.card.releasePointerCapture(e.pointerId); } catch (_) {}
          dragState = null;
          return;
        }
        dragState.lockedAxis = "x";
        dragState.card.classList.add("is-dragging");
        deckStackEl.classList.add("is-dragging");
        dragState.card.style.setProperty("--rx", "0deg");
        dragState.card.style.setProperty("--ry", "0deg");
      }

      var now = Date.now();
      var dt = Math.max(1, now - dragState.lastTime);
      dragState.vx = (e.clientX - dragState.lastX) / dt; // px/ms
      dragState.lastX = e.clientX;
      dragState.lastTime = now;
      dragState.dx = dx;
      dragState.dy = dy * 0.24;

      var rot = (dx / dragState.width) * 15 * dragState.grabSign;
      var progress = Math.min(1, Math.abs(dx) / (dragState.width * 0.34));
      var sheenX = Math.max(0, Math.min(100, 50 + (dx / dragState.width) * 45));

      dragState.card.style.setProperty("--dx", dx.toFixed(1) + "px");
      dragState.card.style.setProperty("--dy", dragState.dy.toFixed(1) + "px");
      dragState.card.style.setProperty("--rot", rot.toFixed(2) + "deg");
      dragState.card.style.setProperty("--gx", sheenX.toFixed(1) + "%");
      deckStackEl.style.setProperty("--drag-p", progress.toFixed(3));
    });

    var finishDrag = function (e, cancelled) {
      if (!dragState || (e && e.pointerId !== dragState.pointerId)) return;
      var st = dragState;
      dragState = null;
      try { st.card.releasePointerCapture(st.pointerId); } catch (_) {}

      if (!st.lockedAxis) return;

      var distThreshold = Math.min(92, st.width * 0.25);
      var flickCommit = Math.abs(st.vx) > 0.48 && Math.abs(st.dx) > 26;
      var shouldSwipe = !cancelled && (Math.abs(st.dx) >= distThreshold || flickCommit);

      if (shouldSwipe) {
        var dir = st.dx !== 0 ? (st.dx > 0 ? 1 : -1) : (st.vx >= 0 ? 1 : -1);
        swipeAdvanceCard(dir, st.dx, st.dy);
      } else {
        // Spring back cleanly to center
        deckStackEl.classList.remove("is-dragging");
        deckStackEl.style.setProperty("--drag-p", "0");
        resetCardInlineMotion(st.card);
      }
    };

    deckStackEl.addEventListener("pointerup", function (e) { finishDrag(e, false); });
    deckStackEl.addEventListener("pointercancel", function (e) { finishDrag(e, true); });
    deckStackEl.addEventListener("pointerleave", function (e) {
      if (!dragState && e.pointerType === "mouse") resetHoverTilt();
    });

    // Keyboard Left / Right arrow support when modal is open
    window.addEventListener("keydown", function (e) {
      if (!bumpModal || bumpModal.hidden || isSwipingTransition) return;
      if (qrDrawerEl && !qrDrawerEl.hidden) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        swipeAdvanceCard(-1, 0, 0);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        swipeAdvanceCard(1, 0, 0);
      }
    });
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
    if (armed) hideWalletReminder(false);
  }

  function openBumpModal(autoTriggerWallet) {
    if (!bumpModal) return;
    hideWalletReminder(true);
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

    // ---------- 7b. Restrained iPhone-only Bottom Apple Wallet Reminder Pill ----------
    (function initWalletIphoneReminder() {
      if (!walletPillEl) return;
      var forceHint = sp.get("wallet_hint") === "1";
      var ua = navigator.userAgent || "";
      // Match iPhone / iPod strictly (excludes iPad & macOS, since iPadOS has no Wallet passes UI)
      var isIPhone = /iPhone|iPod/i.test(ua) && !/iPad/i.test(ua);
      if (!isIPhone && !forceHint) return;
      if (wantArm || isBumpLink) return;

      if (!forceHint) {
        try {
          var dismissedAt = Number(localStorage.getItem(WALLET_PILL_DISMISS_KEY) || "0");
          if (dismissedAt > 0 && Date.now() - dismissedAt < WALLET_PILL_COOLDOWN_MS) return;
        } catch (_) {}
      }

      var pillShown = false;
      var pillRetired = false;
      var hideTimer = null;

      function rememberDismissal() {
        if (forceHint) return;
        try { localStorage.setItem(WALLET_PILL_DISMISS_KEY, String(Date.now())); } catch (_) {}
      }

      hideWalletReminder = function (persist) {
        if (persist) {
          pillRetired = true;
          rememberDismissal();
        }
        if (!pillShown && walletPillEl.hidden) return;
        pillShown = false;
        walletPillEl.classList.remove("is-visible");
        clearTimeout(hideTimer);
        hideTimer = setTimeout(function () {
          if (!pillShown) walletPillEl.hidden = true;
        }, 380);
      };

      function showWalletReminder() {
        if (pillRetired || pillShown) return;
        if (bumpModal && !bumpModal.hidden) return;
        if (bumpArmBtn && bumpArmBtn.classList.contains("is-armed")) return;
        clearTimeout(hideTimer);
        pillShown = true;
        walletPillEl.hidden = false;
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if (pillShown) walletPillEl.classList.add("is-visible");
          });
        });
      }

      var footerEl = document.querySelector("footer");
      function onScrollCheck() {
        if (pillRetired) {
          window.removeEventListener("scroll", onScrollCheck);
          return;
        }
        var y = window.scrollY || window.pageYOffset || 0;
        var nearBottom = false;
        if (footerEl) {
          var fr = footerEl.getBoundingClientRect();
          nearBottom = fr.top < window.innerHeight - 24;
        }
        if (nearBottom) {
          if (pillShown) hideWalletReminder(false);
          return;
        }
        var threshold = forceHint ? 120 : 320;
        if (y >= threshold && !pillShown) {
          showWalletReminder();
        }
      }

      window.addEventListener("scroll", onScrollCheck, { passive: true });
      if (forceHint) {
        setTimeout(function () {
          if (!pillRetired && !pillShown) showWalletReminder();
        }, 550);
      }

      if (walletPillOpenBtn) {
        walletPillOpenBtn.addEventListener("click", function () {
          openBumpModal(false);
        });
      }
      if (walletPillCloseBtn) {
        walletPillCloseBtn.addEventListener("click", function () {
          hideWalletReminder(true);
        });
      }
    })();
  })();
})();
