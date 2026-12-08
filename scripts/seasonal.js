/**
 * Seasonal / Holiday Feature Engine (Auto Date-Triggered)
 *
 * Active windows (automatic by local date):
 *   - christmas : Dec 1 – Dec 28  (gentle snowfall + SVG Santa hats)
 *   - newyear   : Dec 29 – Jan 5  (champagne gold sparkles & gentle fireworks + New Year badge)
 *
 * Preview any holiday anytime via URL: ?season=christmas | ?season=newyear | ?season=off
 */
(function () {
  var req = new URLSearchParams(location.search).get("season");
  if (req === "off") return;

  var now = new Date();
  var month = now.getMonth() + 1; // 1..12
  var day = now.getDate();

  function detectSeason() {
    if (req === "christmas" || req === "newyear") return req;
    if (month === 12 && day <= 28) return "christmas";
    if ((month === 12 && day >= 29) || (month === 1 && day <= 5)) return "newyear";
    return null;
  }

  var season = detectSeason();
  if (!season) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var storageKey = "portfolio-season-" + season;
  var saved = null;
  try { saved = localStorage.getItem(storageKey); } catch (_) {}
  var enabled = saved === "off" ? false : saved === "on" ? true : !prefersReduced;

  var displayYear = month === 12 ? now.getFullYear() + 1 : now.getFullYear();

  // 1. Scoped styles
  var style = document.createElement("style");
  style.textContent = [
    "#seasonal-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:45;transition:opacity .35s ease;}",
    "#seasonal-canvas.off{opacity:0;}",
    ".brand{position:relative;}",
    ".santa-hat-brand{position:absolute;left:-10px;top:-11px;width:22px;height:20px;pointer-events:none;transform:rotate(-20deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.28));}",
    ".santa-hat-card{position:absolute;left:-8px;top:-14px;width:46px;height:42px;pointer-events:none;z-index:4;transform:rotate(-16deg);filter:drop-shadow(0 4px 8px rgba(0,0,0,.35));}",
    ".ny-badge-brand{display:inline-flex;align-items:center;margin-left:8px;padding:2px 6px;border-radius:999px;font:700 10px/1 var(--mono);letter-spacing:.06em;color:#D6A84A;background:rgba(214,168,74,.14);border:1px solid rgba(214,168,74,.45);vertical-align:middle;}",
    "#season-toggle{font-size:14px;line-height:1;opacity:.88;}",
    "#season-toggle.off{opacity:.38;}",
    "@media(max-width:640px){.santa-hat-card{width:34px;height:31px;left:-4px;top:-10px;}}"
  ].join("");
  document.head.appendChild(style);

  // 2. Decorative accents per holiday
  if (season === "christmas") {
    var SANTA_SVG =
      '<svg viewBox="0 0 64 58" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M10 42 C14 18, 34 6, 52 18 C44 18, 41 26, 44 40 Z" fill="#D62828"/>' +
        '<path d="M12 41 C17 20, 34 10, 48 17 C36 15, 24 24, 20 41 Z" fill="#E63946" opacity=".55"/>' +
        '<circle cx="54" cy="20" r="6.5" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>' +
        '<rect x="6" y="37" width="42" height="11" rx="5.5" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>' +
      "</svg>";

    var brand = document.querySelector(".brand");
    if (brand && !brand.querySelector(".santa-hat-brand")) {
      var hatBrand = document.createElement("span");
      hatBrand.className = "santa-hat-brand";
      hatBrand.innerHTML = SANTA_SVG;
      brand.appendChild(hatBrand);
    }

    var stage = document.querySelector(".b-saul-max-stage, .saul-stage");
    if (stage && !stage.querySelector(".santa-hat-card")) {
      stage.style.position = "relative";
      var hatCard = document.createElement("span");
      hatCard.className = "santa-hat-card";
      hatCard.innerHTML = SANTA_SVG;
      stage.appendChild(hatCard);
    }
  } else if (season === "newyear") {
    var brandEl = document.querySelector(".brand");
    if (brandEl && !brandEl.querySelector(".ny-badge-brand")) {
      var nyBadge = document.createElement("span");
      nyBadge.className = "ny-badge-brand";
      nyBadge.textContent = "✦ " + displayYear;
      brandEl.appendChild(nyBadge);
    }
  }

  // 3. Top bar toggle button (❄ for Christmas, ✨ for New Year)
  var topControls = document.querySelector(".top-controls");
  var themeBtn = document.getElementById("theme-toggle");
  var toggleBtn = null;
  if (topControls && themeBtn && !document.getElementById("season-toggle")) {
    var sep = document.createElement("span");
    sep.className = "ctrl-sep";
    sep.setAttribute("aria-hidden", "true");
    toggleBtn = document.createElement("button");
    toggleBtn.id = "season-toggle";
    toggleBtn.className = "ctrl-btn" + (enabled ? "" : " off");
    toggleBtn.type = "button";
    toggleBtn.textContent = season === "christmas" ? "❄" : "✨";
    toggleBtn.title = season === "christmas" ? "Toggle snow" : "Toggle New Year effects";
    toggleBtn.setAttribute("aria-label", toggleBtn.title);
    toggleBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
    topControls.insertBefore(sep, themeBtn);
    topControls.insertBefore(toggleBtn, sep);
  }

  // 4. Canvas particle engine
  var canvas = document.createElement("canvas");
  canvas.id = "seasonal-canvas";
  if (!enabled) canvas.className = "off";
  document.body.appendChild(canvas);
  var ctx = canvas.getContext("2d");

  var W = 0, H = 0, dpr = 1;
  var particles = [];
  var sparks = [];
  var frame = 0;
  var rafId = null;

  function isDark() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark") return true;
    if (attr === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    particles = [];
    if (season === "christmas") {
      var count = W < 640 ? 32 : 58;
      for (var i = 0; i < count; i++) {
        var depth = 0.35 + Math.random() * 0.65;
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 1.2 + depth * 2.2,
          vy: 0.35 + depth * 0.85,
          vx: -0.15 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          sway: 0.25 + Math.random() * 0.45,
          alpha: 0.38 + depth * 0.52
        });
      }
    } else if (season === "newyear") {
      var colors = ["#F6C52B", "#EA6A38", "#F2EFE9", "#D6A84A", "#FDE68A"];
      var n = W < 640 ? 24 : 44;
      for (var j = 0; j < n; j++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          w: 3 + Math.random() * 3.5,
          h: 6 + Math.random() * 5,
          vy: 0.45 + Math.random() * 0.75,
          vx: -0.25 + Math.random() * 0.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.06,
          color: colors[j % colors.length],
          alpha: 0.45 + Math.random() * 0.4
        });
      }
    }
  }

  function spawnFirework() {
    var cx = W * (0.15 + Math.random() * 0.7);
    var cy = H * (0.12 + Math.random() * 0.32);
    var palette = ["#F6C52B", "#EA6A38", "#FFF3C4", "#F59E0B"];
    var col = palette[Math.floor(Math.random() * palette.length)];
    for (var i = 0; i < 22; i++) {
      var angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.2;
      var speed = 1.1 + Math.random() * 2.2;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.016 + Math.random() * 0.012,
        r: 1.4 + Math.random() * 1.4,
        color: col
      });
    }
  }

  function tick() {
    if (!enabled) {
      rafId = null;
      return;
    }
    frame++;
    ctx.clearRect(0, 0, W, H);
    var dark = isDark();

    if (season === "christmas") {
      for (var i = 0; i < particles.length; i++) {
        var f = particles[i];
        f.phase += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * f.sway;
        if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
        if (f.x > W + 8) f.x = -8;
        if (f.x < -8) f.x = W + 8;

        ctx.save();
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (dark) {
          ctx.fillStyle = "rgba(255, 255, 255, " + f.alpha.toFixed(2) + ")";
          ctx.shadowColor = "rgba(210, 230, 255, 0.35)";
          ctx.shadowBlur = 4;
        } else {
          ctx.fillStyle = "rgba(255, 255, 255, " + Math.min(0.95, f.alpha + 0.15).toFixed(2) + ")";
          ctx.shadowColor = "rgba(96, 125, 160, 0.48)";
          ctx.shadowBlur = 3;
          ctx.shadowOffsetY = 1;
        }
        ctx.fill();
        ctx.restore();
      }
    } else if (season === "newyear") {
      if (frame === 20 || frame % 160 === 0) spawnFirework();
      for (var j = 0; j < particles.length; j++) {
        var c = particles[j];
        c.y += c.vy;
        c.x += c.vx + Math.sin(frame * 0.02 + j) * 0.3;
        c.rot += c.vrot;
        if (c.y > H + 12) { c.y = -12; c.x = Math.random() * W; }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = dark ? c.alpha : c.alpha * 0.82;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      for (var k = sparks.length - 1; k >= 0; k--) {
        var s = sparks[k];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.025;
        s.vx *= 0.985;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(k, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life * (dark ? 0.9 : 0.7));
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  resize();
  initParticles();
  window.addEventListener("resize", function () {
    resize();
    if (!particles.length) initParticles();
  });

  if (enabled) tick();

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      enabled = !enabled;
      toggleBtn.classList.toggle("off", !enabled);
      toggleBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
      canvas.classList.toggle("off", !enabled);
      try { localStorage.setItem(storageKey, enabled ? "on" : "off"); } catch (_) {}
      if (enabled && !rafId) tick();
    });
  }
})();
