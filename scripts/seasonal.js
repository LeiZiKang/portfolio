/**
 * Seasonal Christmas Overlay (Snowfall + Santa Hat)
 * Remove <script src="scripts/seasonal.js" defer></script> from index.html to disable after the holidays.
 */
(function () {
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var savedSnow = null;
  try { savedSnow = localStorage.getItem("portfolio-snow"); } catch (_) {}
  var snowOn = savedSnow === "off" ? false : savedSnow === "on" ? true : !prefersReduced;

  // 1. Scoped styles for Santa hat & snow canvas
  var style = document.createElement("style");
  style.textContent = [
    "#snow-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:45;transition:opacity .35s ease;}",
    "#snow-canvas.off{opacity:0;}",
    ".brand{position:relative;}",
    ".santa-hat-brand{position:absolute;left:-10px;top:-11px;width:22px;height:20px;pointer-events:none;transform:rotate(-20deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.28));}",
    ".santa-hat-card{position:absolute;left:-8px;top:-14px;width:46px;height:42px;pointer-events:none;z-index:4;transform:rotate(-16deg);filter:drop-shadow(0 4px 8px rgba(0,0,0,.35));}",
    "#snow-toggle{font-size:14px;line-height:1;opacity:.88;}",
    "#snow-toggle.off{opacity:.38;}",
    "@media(max-width:640px){.santa-hat-card{width:34px;height:31px;left:-4px;top:-10px;}}"
  ].join("");
  document.head.appendChild(style);

  // Crisp inline SVG Santa hat (red felt + white fur brim + pom-pom)
  var SANTA_SVG =
    '<svg viewBox="0 0 64 58" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M10 42 C14 18, 34 6, 52 18 C44 18, 41 26, 44 40 Z" fill="#D62828"/>' +
      '<path d="M12 41 C17 20, 34 10, 48 17 C36 15, 24 24, 20 41 Z" fill="#E63946" opacity=".55"/>' +
      '<circle cx="54" cy="20" r="6.5" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>' +
      '<rect x="6" y="37" width="42" height="11" rx="5.5" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>' +
    "</svg>";

  // 2. Attach Santa hat to top-left brand "L"
  var brand = document.querySelector(".brand");
  if (brand && !brand.querySelector(".santa-hat-brand")) {
    var hatBrand = document.createElement("span");
    hatBrand.className = "santa-hat-brand";
    hatBrand.innerHTML = SANTA_SVG;
    brand.appendChild(hatBrand);
  }

  // Attach subtle Santa hat on top-left corner of the top ad card
  function decorateBanner() {
    var stage = document.querySelector(".b-saul-max-stage, .saul-stage");
    if (stage && !stage.querySelector(".santa-hat-card")) {
      stage.style.position = "relative";
      var hatCard = document.createElement("span");
      hatCard.className = "santa-hat-card";
      hatCard.innerHTML = SANTA_SVG;
      stage.appendChild(hatCard);
    }
  }
  decorateBanner();

  // 3. Add subtle snow toggle button in top bar
  var topControls = document.querySelector(".top-controls");
  var themeBtn = document.getElementById("theme-toggle");
  var snowBtn = null;
  if (topControls && themeBtn && !document.getElementById("snow-toggle")) {
    var sep = document.createElement("span");
    sep.className = "ctrl-sep";
    sep.setAttribute("aria-hidden", "true");
    snowBtn = document.createElement("button");
    snowBtn.id = "snow-toggle";
    snowBtn.className = "ctrl-btn" + (snowOn ? "" : " off");
    snowBtn.type = "button";
    snowBtn.textContent = "❄";
    snowBtn.title = "Toggle snow";
    snowBtn.setAttribute("aria-label", "Toggle snow");
    snowBtn.setAttribute("aria-pressed", snowOn ? "true" : "false");
    topControls.insertBefore(sep, themeBtn);
    topControls.insertBefore(snowBtn, sep);
  }

  // 4. Lightweight 2D Canvas snowfall (pure white with cool subtle shadow on light paper)
  var canvas = document.createElement("canvas");
  canvas.id = "snow-canvas";
  if (!snowOn) canvas.className = "off";
  document.body.appendChild(canvas);
  var ctx = canvas.getContext("2d");

  var W = 0, H = 0, dpr = 1;
  var flakes = [];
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

  function initFlakes() {
    var count = W < 640 ? 32 : 58;
    flakes = [];
    for (var i = 0; i < count; i++) {
      var depth = 0.35 + Math.random() * 0.65;
      flakes.push({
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
  }

  function tick() {
    if (!snowOn) {
      rafId = null;
      return;
    }
    ctx.clearRect(0, 0, W, H);
    var dark = isDark();

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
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
        // Pure white snow with subtle cool shadow so it reads crisply on warm paper
        ctx.fillStyle = "rgba(255, 255, 255, " + Math.min(0.95, f.alpha + 0.15).toFixed(2) + ")";
        ctx.shadowColor = "rgba(96, 125, 160, 0.48)";
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 1;
      }
      ctx.fill();
      ctx.restore();
    }
    rafId = requestAnimationFrame(tick);
  }

  resize();
  initFlakes();
  window.addEventListener("resize", function () {
    resize();
    if (!flakes.length) initFlakes();
  });

  if (snowOn) tick();

  if (snowBtn) {
    snowBtn.addEventListener("click", function () {
      snowOn = !snowOn;
      snowBtn.classList.toggle("off", !snowOn);
      snowBtn.setAttribute("aria-pressed", snowOn ? "true" : "false");
      canvas.classList.toggle("off", !snowOn);
      try { localStorage.setItem("portfolio-snow", snowOn ? "on" : "off"); } catch (_) {}
      if (snowOn && !rafId) tick();
    });
  }
})();
