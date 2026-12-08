(function () {
  var state = { lang: "en", platform: "all", activeId: APPS_DATA[0].id };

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

  // ---------- 4b. Pluggable Top Ad Banner Loader (zero-fetch when default is inlined) ----------
  var bannerSlot = document.getElementById("top-banner-slot");
  if (bannerSlot) {
    var reqBanner = new URLSearchParams(location.search).get("banner");
    var defaultBanner = bannerSlot.getAttribute("data-active") || "saul-max";
    var inlinedBanner = bannerSlot.getAttribute("data-loaded") || "";
    var targetBanner = (reqBanner && /^[a-z0-9-]+$/i.test(reqBanner)) ? reqBanner : defaultBanner;

    if (targetBanner === inlinedBanner && bannerSlot.children.length > 0) {
      applyLang(state.lang);
      wireTopBanner();
    } else {
      var loadBanner = function (slug, fallback) {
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
            if (fallback && slug !== fallback) loadBanner(fallback, null);
          });
      };
      loadBanner(targetBanner, "saul-classic");
    }
  } else {
    wireTopBanner();
  }

  // ---------- 4c. Interactive 26-Week Daily Activity Heatmap ----------
  var hmShell = document.getElementById("activity-heatmap");
  var hmTooltip = document.getElementById("hm-tooltip");
  var hmTtDate = document.getElementById("hm-tt-date");
  var hmTtTag = document.getElementById("hm-tt-tag");
  var hmTtSum = document.getElementById("hm-tt-sum");
  var hmInsDate = document.getElementById("hm-ins-date");
  var hmInsTag = hmShell ? hmShell.querySelector(".hm-ins-tag") : null;
  var hmInsSum = hmShell ? hmShell.querySelector(".hm-ins-sum") : null;
  var hmInsLink = document.getElementById("hm-inspector-link");
  var hoveredCell = null;
  var pinnedCell = hmShell ? hmShell.querySelector("button.hm-cell.is-selected") : null;

  function cellText(cell, prefix) {
    return cell.getAttribute("data-" + prefix + "-" + state.lang) || cell.getAttribute("data-" + prefix + "-en") || "";
  }

  function showHeatmapTooltip(cell) {
    if (!hmShell || !hmTooltip || !cell) return;
    hoveredCell = cell;
    var tier = cell.getAttribute("data-tier");
    hmTtDate.textContent = cellText(cell, "date");
    hmTtTag.textContent = (tier === "stealth" ? "🔒 " : "") + cellText(cell, "tag");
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
  // ---------- 7. Head-to-Head Proximity AirDrop & Apple Wallet Business Card ----------
  var PKPASS_URL = "https://levi-card.pages.dev/levi.pkpass";
  var bumpArmBtn = document.getElementById("bump-arm-btn");
  var bumpHud = document.getElementById("bump-armed-hud");
  var bumpPreviewBtn = document.getElementById("bump-preview-btn");
  var bumpDisarmBtn = document.getElementById("bump-disarm-btn");
  var bumpModal = document.getElementById("bump-modal");
  var bumpCloseBtn = document.getElementById("bump-sheet-close");

  function setBumpUrlParam(on) {
    try {
      var u = new URL(location.href);
      u.searchParams.delete("arm");
      if (on) u.searchParams.set("bump", "1");
      else u.searchParams.delete("bump");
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
      var alreadyPopped = false;
      try { alreadyPopped = sessionStorage.getItem("portfolio-bump-popped") === "1"; } catch (_) {}
      if (!alreadyPopped) {
        try { sessionStorage.setItem("portfolio-bump-popped", "1"); } catch (_) {}
        setTimeout(function () {
          window.location.href = PKPASS_URL;
        }, 380);
      }
    }
  }

  function closeBumpModal() {
    if (bumpModal) bumpModal.hidden = true;
  }

  (function initBumpFlow() {
    var sp = new URLSearchParams(location.search);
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
