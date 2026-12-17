/**
 * Seasonal / Holiday Feature Engine — Cohesive Editorial WebGL Shader Edition
 *
 * Active windows (automatic by local date):
 *   - christmas : Dec 1 – Dec 28  (Midnight winter storm — 100% procedural WebGL GLSL shaders
 *                                  art-directed to match the warm-obsidian & vintage-neon editorial palette:
 *                                  • Physical inverse-square HDR neon sign + ACES tonemapping + cold tube sputter
 *                                  • Ridged-multifractal Snell-refractive rime ice, icicles & wind-packed snow crust
 *                                  • Procedural WebGL velvet & curled-shearling Santa hat draped on billboard corner
 *                                    with live flickering neon bounce light, cloth folds & Worley wool tufts
 *                                  • Procedural WebGL 360px botanical fir tree with 1px pine-needle bristles,
 *                                    wind sway, bough snow cushions & embedded ACES HDR warm tungsten bulbs
 *                                  • True 3D perspective (X,Y,Z) snowfall driven by divergence-free 3D curl noise
 *                                  • Per-pixel normal-mapped Oren-Nayar powder snowdrift burying the tree gradually
 *                                  • Fixed top-right circular Plants-vs-Zombies style snow shovel medallion)
 *   - newyear   : Dec 29 – Jan 5  (champagne gold sparkles & gentle fireworks + New Year badge)
 *
 * URL params:
 *   ?season=christmas | ?season=newyear | ?season=off
 *   ?fastsnow=1  (optional 8x time-lapse accumulation preview)
 */
(function () {
  var params = new URLSearchParams(location.search);
  var req = params.get("season");
  var themeEffects = typeof window.__PORTFOLIO_THEME_EFFECTS__ === "string" ? window.__PORTFOLIO_THEME_EFFECTS__ : null;
  // Strictly follow the owner/agent-configured active theme (via app.js),
  // with ?season= only as a dev preview fallback when loaded standalone.
  var season = null;
  if (themeEffects === "christmas" || themeEffects === "newyear") {
    season = themeEffects;
  } else if (themeEffects === null && (req === "christmas" || req === "newyear")) {
    season = req;
  }
  if (!season) {
    document.documentElement.setAttribute("data-season", "off");
    return;
  }

  var fastSnow = params.get("fastsnow") === "1";
  var skiPreview = season === "christmas" && params.get("ski");
  var seedSki = skiPreview === "1" || skiPreview === "play" || skiPreview === "intro";
  var deepIcePreview = params.get("deepice") === "1";
  var now = new Date();
  var month = now.getMonth() + 1;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var storageKey = "portfolio-season-" + season;
  var saved = null;
  try { saved = localStorage.getItem(storageKey); } catch (_) {}
  // Reduced motion gets a still Christmas scene unless the visitor paused effects.
  var enabled = saved !== "off" && (saved === "on" || !prefersReduced || season === "christmas");
  document.documentElement.setAttribute("data-season", enabled ? season : "off");
  var displayYear = month === 12 ? now.getFullYear() + 1 : now.getFullYear();

  // ---------------- 1. Scoped Styles ----------------
  var style = document.createElement("style");
  style.textContent = [
    "#seasonal-snowdrift-gl,#seasonal-particles-2d{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;transition:opacity .35s ease;}",
    "#seasonal-snowdrift-gl{z-index:44;}",
    "#seasonal-particles-2d{z-index:46;}",
    "#seasonal-snowdrift-gl.off,#seasonal-particles-2d.off,#xmas-aurora-veil.off,#xmas-frost-vignette.off{opacity:0 !important;}",
    /* Subtle Night Sky Aurora / Winter Mist Veil (dark mode only, non-intrusive) */
    "#xmas-aurora-veil{position:fixed;top:0;left:0;right:0;height:42vh;pointer-events:none;z-index:0;opacity:0;transition:opacity .6s ease;background:radial-gradient(62% 75% at 22% 0%,rgba(56,189,248,.09) 0%,rgba(56,189,248,0) 70%),radial-gradient(54% 70% at 78% 4%,rgba(246,197,43,.06) 0%,rgba(246,197,43,0) 68%),radial-gradient(48% 65% at 50% 0%,rgba(129,140,248,.07) 0%,rgba(129,140,248,0) 72%);filter:blur(28px);animation:xmas-aurora-drift 26s ease-in-out infinite alternate;}",
    "html[data-theme='dark'] #xmas-aurora-veil{opacity:.95;}",
    "@keyframes xmas-aurora-drift{0%{transform:translate3d(-2%,0,0) scale(1);}50%{transform:translate3d(2%,1.5%,0) scale(1.04);}100%{transform:translate3d(-1%,-1%,0) scale(1.02);}}",
    /* Delicate Viewport Corner Frost Vignette (grows subtly over time, melts near cursor) */
    "#xmas-frost-vignette{position:fixed;inset:0;pointer-events:none;z-index:45;opacity:0;transition:opacity .8s ease;background:radial-gradient(circle at 0% 0%,rgba(210,235,255,.16) 0%,rgba(210,235,255,0) 24%),radial-gradient(circle at 100% 0%,rgba(210,235,255,.14) 0%,rgba(210,235,255,0) 22%),radial-gradient(circle at 0% 100%,rgba(195,226,252,.18) 0%,rgba(195,226,252,0) 26%),radial-gradient(circle at 100% 100%,rgba(195,226,252,.18) 0%,rgba(195,226,252,0) 26%);}",
    /* Delicate DOM Ledge Snow Cap on top nav */
    ".xmas-nav-snow{position:absolute;left:18px;right:18px;top:0;height:3px;border-radius:0 0 8px 8px;pointer-events:none;background:linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(240,248,255,.72) 12%,rgba(255,255,255,.9) 38%,rgba(226,240,255,.78) 68%,rgba(245,250,255,.82) 88%,rgba(255,255,255,0) 100%);box-shadow:0 2px 8px rgba(186,230,253,.28);opacity:0;transform-origin:top center;transition:opacity .6s ease,transform .45s ease;}",
    "html[data-season='christmas'] .xmas-nav-snow{opacity:.78;}",
    "@media(prefers-reduced-motion:reduce){#xmas-aurora-veil{animation:none;}}",
    ".ny-badge-brand{display:inline-flex;align-items:center;margin-left:8px;padding:2px 6px;border-radius:999px;font:700 10px/1 var(--mono);letter-spacing:.06em;color:#D6A84A;background:rgba(214,168,74,.14);border:1px solid rgba(214,168,74,.45);vertical-align:middle;}",
    "#season-toggle{font-size:14px;line-height:1;opacity:.88;}",
    "#season-toggle.off{opacity:.38;}",

    /* Fixed Top-Right Circular PvZ-Style Snow Shovel Medallion */
    "#xmas-shovel-dock{position:fixed;top:74px;right:26px;z-index:54;width:68px;height:68px;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;appearance:none;-webkit-appearance:none;border:2.2px solid rgba(246,197,43,.68);background:radial-gradient(circle at 34% 26%,rgba(50,43,35,.96) 0%,rgba(22,20,18,.97) 64%,rgba(11,10,9,.98) 100%);box-shadow:inset 0 0 0 3px rgba(12,12,11,.86),inset 0 1px 10px rgba(246,197,43,.25),0 12px 30px rgba(0,0,0,.74),0 0 0 1px rgba(0,0,0,.85);color:#F2EFE9;transition:transform .18s cubic-bezier(.22,1,.36,1),border-color .18s ease,box-shadow .18s ease,opacity .25s ease;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}",
    "#xmas-shovel-dock::before{content:'';position:absolute;inset:4px;border-radius:50%;border:1px dashed rgba(246,197,43,.3);pointer-events:none;transition:border-color .18s ease,transform .4s ease;}",
    "#xmas-shovel-dock:hover{transform:translateY(-2px) scale(1.06);border-color:#F6C52B;box-shadow:inset 0 0 0 3px rgba(12,12,11,.86),inset 0 1px 12px rgba(246,197,43,.38),0 16px 36px rgba(0,0,0,.82),0 0 20px rgba(234,106,56,.28);}",
    "#xmas-shovel-dock:hover .shovel-icon-live{transform:rotate(6deg) scale(1.05);}",
    "#xmas-shovel-dock .shovel-icon-live{width:44px;height:44px;display:block;filter:drop-shadow(0 3px 5px rgba(0,0,0,.68));transition:transform .18s cubic-bezier(.22,1,.36,1),opacity .15s ease;}",
    "#xmas-shovel-dock .shovel-icon-ghost{position:absolute;width:42px;height:42px;opacity:0;pointer-events:none;transition:opacity .15s ease;}",
    /* Picked-up PvZ empty socket state: shovel leaves the circular slot and attaches to cursor! */
    "#xmas-shovel-dock.active{border-color:#EA6A38;background:radial-gradient(circle at 50% 50%,rgba(14,13,12,.96) 0%,rgba(24,20,17,.96) 100%);box-shadow:inset 0 4px 12px rgba(0,0,0,.92),0 0 0 3px rgba(234,106,56,.25),0 10px 26px rgba(0,0,0,.72);transform:scale(.96);}",
    "#xmas-shovel-dock.active::before{border-color:rgba(234,106,56,.62);}",
    "#xmas-shovel-dock.active .shovel-icon-live{opacity:0;transform:translate(-10px,-10px) scale(.75);}",
    "#xmas-shovel-dock.active .shovel-icon-ghost{opacity:.26;}",
    "#xmas-shovel-dock.off{display:none;}",
    "#xmas-shovel-tip,#xmas-ski-tip{position:absolute;right:74px;top:50%;transform:translateY(-50%) translateX(6px);white-space:nowrap;padding:5px 10px;border-radius:6px;background:rgba(18,17,15,.95);border:1px solid rgba(246,197,43,.38);color:#F2EFE9;font:500 11.5px/1.2 var(--mono);letter-spacing:.02em;box-shadow:0 8px 20px rgba(0,0,0,.6);opacity:0;pointer-events:none;transition:opacity .16s ease,transform .16s ease;}",
    "#xmas-shovel-dock:hover #xmas-shovel-tip,#xmas-shovel-dock.active #xmas-shovel-tip{opacity:1;transform:translateY(-50%) translateX(0);}",

    /* Large crisp 48x48 snow-shovel cursor when picked up from circular dock */
    "body.xmas-shovel-mode,body.xmas-shovel-mode *{cursor:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cg transform='rotate(-32 24 24)'%3E%3Cpath d='M18.5 4.5 h11 a1.6 1.6 0 0 1 1.6 1.6 v3.2 a1.6 1.6 0 0 1 -1.6 1.6 h-3.3 v13.5 h-4.4 v-13.5 h-3.3 a1.6 1.6 0 0 1 -1.6 -1.6 v-3.2 a1.6 1.6 0 0 1 1.6 -1.6 z' fill='%23E3AA71' stroke='%232B180A' stroke-width='1.3'/%3E%3Crect x='21.4' y='21.5' width='5.2' height='4' rx='.8' fill='%23CBD5E1' stroke='%231E293B' stroke-width='1.1'/%3E%3Cpath d='M12.5 24.8 h23 l-2.1 15.2 a3.8 3.8 0 0 1 -3.8 3.2 h-11.2 a3.8 3.8 0 0 1 -3.8 -3.2 z' fill='%23C81E1E' stroke='%23260808' stroke-width='1.3'/%3E%3Cpath d='M14.4 39.8 h19.2 l-.5 2.4 a2.4 2.4 0 0 1 -2.3 1.8 h-13.6 a2.4 2.4 0 0 1 -2.3 -1.8 z' fill='%23E2E8F0'/%3E%3Cpath d='M17.5 28 v9 M24 28 v9 M30.5 28 v9' stroke='%23991B1B' stroke-width='1.4' stroke-linecap='round'/%3E%3C/g%3E%3C/svg%3E\") 12 36, pointer !important;}",

    /* Billboard WebGL HDR neon, refractive ice & procedural WebGL Santa Hat canvas */
    // Contain the transparent canvas gutters at viewport level (not .wrap, so the corner Santa hat isn't clipped on desktop), including while paused.
    "html:has(#billboard-gl-canvas),body:has(#billboard-gl-canvas){overflow-x:clip;}",
    ".b-saul-max-stage,.saul-stage{margin-top:48px !important;}",
    "html[data-season='christmas'] :is(.b-saul-max-stage,.saul-stage){margin-bottom:52px;}",
    "@media(max-width:640px){html[data-season='christmas'] :is(.b-saul-max-stage,.saul-stage){margin-bottom:44px;}}",
    ".xmas-gl-neon-card{border-color:transparent !important;box-shadow:inset 0 0 42px rgba(255,120,40,.12),0 32px 76px rgba(0,0,0,.85) !important;}",
    ".xmas-gl-neon-card .b-saul-max-bar{top:22px !important;}",
    ".xmas-gl-neon-card .b-onair{margin-left:88px;}",
    "#billboard-gl-canvas{position:absolute;pointer-events:none;z-index:11;transition:opacity .35s ease;}",
    "#hat-gl-canvas{position:absolute;left:-68px;top:-66px;width:230px;height:210px;pointer-events:none;z-index:15;transition:opacity .35s ease;}",
    "#billboard-gl-canvas.off,#hat-gl-canvas.off,#xmas-snow-audio.off{opacity:0;pointer-events:none !important;}",
    /* Tactile Billboard Snow Ambient Sound Switch (bottom-right corner inside #saul-card) */
    "#xmas-snow-audio{position:absolute;right:24px;bottom:24px;z-index:16;pointer-events:auto;display:inline-flex;align-items:center;gap:7px;padding:4px 10px 4px 9px;border-radius:999px;cursor:pointer;appearance:none;-webkit-appearance:none;background:rgba(10,22,62,.86);border:1.5px solid rgba(246,197,43,.58);color:#e2ebff;font:700 10px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;box-shadow:0 4px 12px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:transform .16s cubic-bezier(.22,1,.36,1),border-color .18s ease,background .18s ease,box-shadow .18s ease,color .18s ease,opacity .25s ease;}",
    "#xmas-snow-audio:hover{transform:translateY(-1px);border-color:#f6c52b;color:#fff;box-shadow:0 5px 14px rgba(0,0,0,.52),0 0 12px rgba(246,197,43,.28);}",
    "#xmas-snow-audio:focus-visible{outline:2px solid #f6c52b;outline-offset:2px;}",
    "#xmas-snow-audio.is-playing{background:linear-gradient(180deg,rgba(28,54,132,.95) 0%,rgba(12,28,78,.95) 100%);border-color:#f6c52b;color:#fff;box-shadow:0 0 16px rgba(246,197,43,.45),0 4px 14px rgba(0,0,0,.5),inset 0 0 10px rgba(186,230,253,.22);}",
    "#xmas-snow-audio.is-loading{opacity:.78;cursor:wait;}",
    "#xmas-snow-audio .xsa-icon{width:13px;height:13px;display:block;flex:0 0 auto;color:#bae6fd;transition:color .18s ease;}",
    "#xmas-snow-audio.is-playing .xsa-icon{color:#f6c52b;}",
    "#xmas-snow-audio .xsa-eq{display:none;align-items:flex-end;gap:1.5px;height:10px;width:11px;flex:0 0 auto;}",
    "#xmas-snow-audio.is-playing .xsa-eq{display:inline-flex;}",
    "#xmas-snow-audio .xsa-eq i{display:block;width:2px;border-radius:1px;background:#bae6fd;animation:xsa-bar 1.1s ease-in-out infinite alternate;}",
    "#xmas-snow-audio .xsa-eq i:nth-child(1){height:4px;animation-delay:0s;}",
    "#xmas-snow-audio .xsa-eq i:nth-child(2){height:9px;animation-delay:.22s;background:#f6c52b;}",
    "#xmas-snow-audio .xsa-eq i:nth-child(3){height:6px;animation-delay:.44s;}",
    "@keyframes xsa-bar{0%{transform:scaleY(.35);}100%{transform:scaleY(1);}}",
    "#xmas-snow-audio .xsa-track{position:relative;width:22px;height:12px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.22);flex:0 0 auto;transition:background .18s ease,border-color .18s ease;}",
    "#xmas-snow-audio .xsa-thumb{position:absolute;top:1px;left:1px;width:8px;height:8px;border-radius:50%;background:#cbd5e1;transition:transform .18s cubic-bezier(.22,1,.36,1),background .18s ease,box-shadow .18s ease;}",
    "#xmas-snow-audio.is-playing .xsa-track{background:rgba(246,197,43,.28);border-color:#f6c52b;}",
    "#xmas-snow-audio.is-playing .xsa-thumb{transform:translateX(10px);background:#f6c52b;box-shadow:0 0 6px #f6c52b;}",
    "@media(prefers-reduced-motion:reduce){#xmas-snow-audio .xsa-eq i{animation:none;}}",
    "@media(max-width:768px){#hat-gl-canvas{left:-36px;top:-42px;width:150px;height:138px;}.xmas-gl-neon-card .b-onair{margin-left:56px;}#xmas-shovel-dock{top:68px;right:14px;width:54px;height:54px;}#xmas-shovel-dock .shovel-icon-live{width:32px;height:32px;}#xmas-shovel-tip{display:none;}}",
    "@media(max-width:720px){#xmas-snow-audio{position:static;margin:12px auto 0;}}",
    "@media(max-width:560px){#hat-gl-canvas{left:-18px;top:-36px;width:130px;height:118px;}.xmas-gl-neon-card .b-onair{margin-left:48px;}}"
  ].join("");
  document.head.appendChild(style);

  // ---------------- 2. True 3D Perlin / Curl-Noise Atmospheric Turbulence ----------------
  var PERM = new Uint8Array(512);
  (function () {
    var p = new Uint8Array(256);
    for (var i = 0; i < 256; i++) p[i] = i;
    var seed = 1337;
    for (var j = 255; j > 0; j--) {
      seed = (seed * 16807) % 2147483647;
      var k = seed % (j + 1);
      var tmp = p[j]; p[j] = p[k]; p[k] = tmp;
    }
    for (var m = 0; m < 512; m++) PERM[m] = p[m & 255];
  })();

  function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  function lerp(a, b, t) { return a + t * (b - a); }
  function grad3(hash, x, y, z) {
    var h = hash & 15;
    var u = h < 8 ? x : y;
    var v = h < 4 ? y : (h === 12 || h === 14 ? x : z);
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }
  function perlin3(x, y, z) {
    var X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    var u = fade(x), v = fade(y), w = fade(z);
    var A = PERM[X] + Y, AA = PERM[A] + Z, AB = PERM[A + 1] + Z;
    var B = PERM[X + 1] + Y, BA = PERM[B] + Z, BB = PERM[B + 1] + Z;
    return lerp(
      lerp(lerp(grad3(PERM[AA], x, y, z), grad3(PERM[BA], x - 1, y, z), u),
           lerp(grad3(PERM[AB], x, y - 1, z), grad3(PERM[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(grad3(PERM[AA + 1], x, y, z - 1), grad3(PERM[BA + 1], x - 1, y, z - 1), u),
           lerp(grad3(PERM[AB + 1], x, y - 1, z - 1), grad3(PERM[BB + 1], x - 1, y - 1, z - 1), u), v),
      w
    );
  }
  function curlWind3D(x, y, z, t) {
    var e = 0.08;
    var n1 = perlin3(x, y + e, z + t) - perlin3(x, y - e, z + t);
    var n2 = perlin3(x, y, z + e + t) - perlin3(x, y, z - e + t);
    var n3 = perlin3(x + e, y, z + t + 31.7) - perlin3(x - e, y, z + t + 31.7);
    var n4 = perlin3(x, y + e, z + t + 73.1) - perlin3(x, y - e, z + t + 73.1);
    return {
      vx: (n1 - n2) / (2 * e),
      vy: (n2 - n3) / (2 * e),
      vz: (n3 - n4) / (2 * e)
    };
  }

  // ---------------- 3. WebGL Minimal Helper ----------------
  function initGLProgram(gl, vsSource, fsSource) {
    function compile(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn("Seasonal GLSL error:", gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    }
    var vs = compile(gl.VERTEX_SHADER, vsSource);
    var fs = compile(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("Seasonal GL link error:", gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  function bindFullscreenQuad(gl, prog) {
    var qb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  }

  var QUAD_VS = [
    "attribute vec2 a_pos;",
    "varying vec2 v_uv;",
    "void main(){",
    "  v_uv = a_pos * 0.5 + 0.5;",
    "  gl_Position = vec4(a_pos, 0.0, 1.0);",
    "}"
  ].join("\n");

  // One station map for fragment geometry, hit testing and particle origins.
  // Each pair gives the horizontal fraction and the unscaled tip depth in CSS px.
  var bottomIce = [
    [0.030, 21], [0.049, 34], [0.066, 16], [0.083, 31], [0.101, 26], [0.119, 18],
    [0.145, 23], [0.174, 12], [0.224, 17], [0.247, 22], [0.302, 14], [0.368, 8],
    [0.435, 14], [0.514, 9], [0.547, 11], [0.624, 14], [0.683, 17], [0.708, 23],
    [0.824, 12], [0.856, 20], [0.893, 28], [0.918, 35], [0.944, 22], [0.970, 32]
  ];
  var botSnap = new Float32Array(bottomIce.length);
  var beadStations = [1, 3, 21, 23];
  var beadPulse = new Float32Array(4);

  // Generate constant subscripts for WebGL 1, including older mobile GLSL compilers.
  var iceCalls = bottomIce.map(function (station, i) {
    var snap = "u_botSnap[" + Math.floor(i / 4) + "]." + "xyzw"[i % 4];
    var bead = beadStations.indexOf(i);
    var pulse = bead < 0 ? "0.0" : "u_bead." + "xyzw"[bead];
    return "    addTooth(tooth, vec2((uTop - " + station[0] + ") * u_card.x, botY), " +
      station[1] + ".0 * iceScale, " + snap + ", " + pulse + ");";
  }).join("\n");

  // GLSL Shader A: Physical HDR Bent-Glass Neon Sign + Snell's Law Refractive Rime Ice & Icicles + Wind-Packed Snow Crust
  var BILLBOARD_FS = [
    "precision highp float;",
    "varying vec2 v_uv;",
    "uniform vec2 u_res;",
    "uniform vec2 u_card;",
    "uniform float u_pad;",
    "uniform vec4 u_botSnap[6];",
    "uniform vec4 u_bead;",
    "uniform float u_time;",
    "uniform vec4 u_outerSeg;",
    "uniform float u_outerLeft;",
    "uniform vec4 u_innerSeg;",
    "uniform float u_innerLeft;",

    "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453123); }",
    "float noise(vec2 p){",
    "  vec2 i = floor(p), f = fract(p);",
    "  vec2 u = f*f*(3.0-2.0*f);",
    "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);",
    "}",
    "float fbm(vec2 p){",
    "  float v = 0.0, a = 0.5;",
    "  for(int i=0;i<4;i++){ v += a*noise(p); p *= 2.07; a *= 0.5; }",
    "  return v;",
    "}",
    "float ridged(vec2 p){",
    "  float v = 0.0, a = 0.55;",
    "  for(int i=0;i<4;i++){ v += a*(1.0 - abs(noise(p)*2.0 - 1.0)); p *= 2.15; a *= 0.5; }",
    "  return v;",
    "}",
    "float sdRoundBox(vec2 p, vec2 b, float r){",
    "  vec2 q = abs(p) - b + r;",
    "  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;",
    "}",

    `
    // Coverage, warm root, specular ridge, lateral normal.
    void addTooth(inout vec4 tooth, vec2 q, float depth, float snap, float pulse) {
      if(abs(q.x) > 5.5 || q.y > depth + 2.5) return;
      float t = clamp(q.y / depth, 0.0, 1.0);
      // On short teeth the glaze itself masks most of the fractured root.
      float cut = mix(depth, max(3.2, depth * 0.24), snap);
      float fracture = (fract(floor(q.x * 1.2) * 0.61) - 0.45) * 2.8 * snap;
      float edge = cut + fracture - q.y;
      float width = (1.65 + depth * 0.088) * pow(1.0 - t, 0.82) + 0.24;
      float x = q.x + 0.24 * sin(q.y * 0.87 + depth) * (1.0 - t);
      float mask = smoothstep(-0.55, 0.55, min(width - abs(x), edge));
      float ridge = 1.0 - smoothstep(0.0, 0.9, abs(x + width * 0.57));
      ridge += snap * (1.0 - smoothstep(0.0, 1.2, abs(edge)));
      float bead = pulse * (1.0 - smoothstep(0.6, 1.7, length(q - vec2(0.0, depth + 0.55))));
      if(max(mask, bead) > tooth.x) {
        tooth = vec4(max(mask, bead), 1.0 - smoothstep(0.08, 0.36, t),
                     ridge + bead * 2.0, clamp(x / width, -1.0, 1.0));
      }
    }
    `,
    "vec2 evalTube(vec2 p, vec2 halfB, float rad, vec4 segs, float segLeft){",
    "  float d = abs(sdRoundBox(p, halfB, rad));",
    "  float bootTop = smoothstep(3.0, 6.5, abs(p.x));",
    "  float bootL = smoothstep(3.0, 6.5, abs(p.y + halfB.y - 46.0));",
    "  float bootR = smoothstep(3.0, 6.5, abs(p.y + halfB.y - 46.0));",
    "  float bootBL = smoothstep(3.0, 6.5, abs(p.x + halfB.x - 58.0));",
    "  float bootBR = smoothstep(3.0, 6.5, abs(p.x - halfB.x + 58.0));",
    "  float bootMask = 1.0;",
    "  if(p.y < -halfB.y + 14.0) bootMask *= bootTop;",
    "  if(p.x < -halfB.x + 14.0) bootMask *= bootL;",
    "  if(p.x > halfB.x - 14.0) bootMask *= bootR;",
    "  if(p.y > halfB.y - 14.0) bootMask *= min(bootBL, bootBR);",
    "  float pwr = segs.w;",
    "  if(p.y < -halfB.y + 46.0){ pwr = p.x < 0.0 ? segs.x : segs.y; }",
    "  else if(p.x > halfB.x - 24.0 && p.y < halfB.y - 14.0){ pwr = segs.z; }",
    "  else if(p.x < -halfB.x + 24.0 && p.y < halfB.y - 14.0){ pwr = segLeft; }",
    "  else if(p.y > halfB.y - 20.0 && p.x > halfB.x - 58.0){ pwr = segs.z; }",
    "  else if(p.y > halfB.y - 20.0 && p.x < -halfB.x + 58.0){ pwr = segLeft; }",
    "  return vec2(d, pwr * bootMask);",
    "}",

    "void main(){",
    "  vec2 px = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);",
    "  vec2 center = vec2(u_pad + u_card.x * 0.5, u_pad + u_card.y * 0.5);",
    "  vec2 p = px - center;",
    "  vec2 halfCard = u_card * 0.5;",

    "  float uTop = (px.x - u_pad) / max(1.0, u_card.x);",
    "  float onTopSpan = smoothstep(0.08, 0.13, uTop) * smoothstep(0.995, 0.96, uTop);",
    "  float topY = px.y - u_pad;",

    "  float icicleComb = pow(ridged(vec2(uTop * 38.0, 1.7)), 2.2);",
    "  float majorStalactites = pow(noise(vec2(uTop * 11.0 + 0.4, 3.1)), 2.8) * 42.0;",
    "  float needleSpikes = pow(ridged(vec2(uTop * 92.0, 5.4)), 3.4) * 20.0;",
    "  float cornerCluster = (exp(-pow((uTop - 0.16)/0.06, 2.0)) + exp(-pow((uTop - 0.88)/0.07, 2.0))) * 16.0;",
    "  float badgeClear = 1.0 - 0.58 * smoothstep(0.73, 0.77, uTop) * smoothstep(0.98, 0.94, uTop);",
    "  float icicleLen = (3.5 + icicleComb * 15.0 + majorStalactites + needleSpikes + cornerCluster) * onTopSpan * badgeClear;",

    "  float iceMask = 0.0;",
    "  if(topY >= -2.0 && topY < icicleLen){",
    "    float t = clamp(topY / max(1.0, icicleLen), 0.0, 1.0);",
    "    float tooth = ridged(vec2(uTop * 86.0 + sin(topY * 0.18)*0.08, topY * 0.035));",
    "    float taper = pow(1.0 - t, 0.62);",
    "    iceMask = smoothstep(0.42, 0.72, tooth * (0.52 + 0.62 * taper)) * (1.0 - pow(t, 4.0)) * onTopSpan;",
    "  }",

    "  float boxDist = sdRoundBox(p, halfCard, 10.0);",
    "  float cornerDist = min(min(length(p - vec2(halfCard.x, -halfCard.y)), length(p - vec2(halfCard.x, halfCard.y))), length(p - vec2(-halfCard.x, halfCard.y)));",
    "  float rimeNoise = ridged(px * 0.09);",
    "  float cornerRime = smoothstep(115.0, 12.0, cornerDist) * smoothstep(-28.0, 3.0, boxDist) * smoothstep(3.0, -4.0, boxDist) * smoothstep(0.42, 0.82, rimeNoise);",
    `
    float botY = px.y - (u_pad + u_card.y);
    float side = halfCard.x - abs(p.x);
    float botRimIce = 0.0;
    vec4 tooth = vec4(0.0);
    if(botY > -36.0 && botY < 39.0 && side > -6.0 && (botY > -4.5 || side < 4.5)) {
      float corner = 1.0 - smoothstep(0.015, 0.12, min(uTop, 1.0 - uTop));
      float lip = 2.0 + 2.2 * ridged(vec2(px.x * 0.027, 2.8)) + 1.5 * corner;
      float grains = pow(ridged(vec2(px.x * 0.18, 0.5)), 5.0);
      lip += 5.0 * grains * smoothstep(3.0, 15.0, side);
      // Use distance to the rounded frame on the returns, never the card interior.
      float creep = smoothstep(-36.0, -25.0, botY) * (1.0 - smoothstep(2.0, 4.5, side));
      float span = max(creep, smoothstep(-4.5, -3.0, botY));
      float outer = mix(1.4 + rimeNoise, lip, smoothstep(-12.0, 0.0, botY));
      botRimIce = span * smoothstep(-4.5, -2.2, boxDist)
        * (1.0 - smoothstep(outer - 0.65, outer + 0.45, boxDist));
      if(botY >= 1.0) {
        float iceScale = clamp(u_card.x / 920.0, 0.68, 1.0);
        `, iceCalls, `
      }
    }
    float bottomIce = max(botRimIce, tooth.x);
    float totalIce = max(bottomIce, clamp(iceMask + cornerRime * 0.75, 0.0, 1.0));
    `,

    "  vec2 iceGrad = vec2(",
    "    ridged((px + vec2(1.2, 0.0)) * 0.16) - ridged((px - vec2(1.2, 0.0)) * 0.16),",
    "    ridged((px + vec2(0.0, 1.2)) * 0.16) - ridged((px - vec2(0.0, 1.2)) * 0.16)",
    "  );",
    "  iceGrad.x += tooth.x * tooth.w * 0.32;",
    "  vec2 pRefract = p + iceGrad * totalIce * 7.5;",

    "  float hum = 0.975 + 0.025 * sin(u_time * 38.0);",
    "  vec2 outT = evalTube(pRefract, halfCard - vec2(1.0), 10.0, u_outerSeg * hum, u_outerLeft * hum);",
    "  vec2 inT  = evalTube(pRefract, halfCard - vec2(7.5), 6.5, u_innerSeg * hum, u_innerLeft * hum);",

    "  vec3 rubyGas = vec3(1.0, 0.11, 0.20);",
    "  vec3 goldGas = vec3(1.0, 0.62, 0.12);",
    "  float d1 = outT.x, i1 = outT.y;",
    "  float d2 = inT.x,  i2 = inT.y;",

    "  vec3 hdr = vec3(0.0);",
    "  float glass1 = smoothstep(2.6, 1.2, d1);",
    "  float glass2 = smoothstep(2.2, 1.0, d2);",
    "  float glassSpec = smoothstep(1.4, 0.4, abs(d1 - 1.1)) * 0.25 + smoothstep(1.2, 0.4, abs(d2 - 0.9)) * 0.22;",

    "  hdr += rubyGas * i1 * (2.6 / (1.0 + d1*d1*0.55) + 0.55 / (1.0 + d1*d1*0.025) + 0.14 / (1.0 + d1*0.08));",
    "  hdr += vec3(1.0, 0.92, 0.94) * pow(i1, 0.7) * exp(-d1*d1*0.65) * 3.2;",
    "  hdr += goldGas * i2 * (2.1 / (1.0 + d2*d2*0.65) + 0.44 / (1.0 + d2*d2*0.035));",
    "  hdr += vec3(1.0, 0.98, 0.90) * pow(i2, 0.7) * exp(-d2*d2*0.8) * 2.7;",

    "  if(totalIce > 0.01){",
    "    float freezeRings = 0.5 + 0.5 * sin(px.y * 0.85 + fbm(px * 0.08) * 5.0);",
    "    float spec = pow(max(0.0, dot(normalize(vec3(iceGrad * 3.2, 1.0)), normalize(vec3(-0.45, -0.6, 0.66)))), 14.0);",
    "    vec3 iceTint = mix(vec3(0.72, 0.88, 0.98), vec3(0.92, 0.97, 1.0), freezeRings * 0.6);",
    "    hdr = hdr * (1.0 + totalIce * 0.35) + iceTint * totalIce * 0.38 + vec3(1.0) * spec * totalIce * 1.65;",
    "  }",

    `
    if(bottomIce > 0.0) {
      float rings = 0.5 + 0.5 * sin(botY * 2.1 + rimeNoise * 3.0);
      vec3 crystal = mix(vec3(0.70, 0.88, 0.99), vec3(0.93, 0.98, 1.0), rings);
      // Sample the same live tube circuits on either side of the electrode boots.
      float endPower = p.x < 0.0 ? u_outerLeft : u_outerSeg.z;
      float ruby = mix(endPower, u_outerSeg.w, smoothstep(53.0, 63.0, side));
      vec3 scatter = (rubyGas * ruby + goldGas * u_innerSeg.w * 0.65) * hum;
      float root = max(botRimIce * 0.48, tooth.y * tooth.x);
      hdr = mix(hdr, hdr * 0.32 + crystal * vec3(0.30, 0.57, 0.85), bottomIce);
      hdr += scatter * root * 0.68 + vec3(tooth.z * tooth.x * 1.6);
    }
    `,
    "  float snowEnv = smoothstep(0.085, 0.14, uTop) * smoothstep(0.992, 0.955, uTop);",
    "  float snowThick = (3.8 + fbm(vec2(uTop * 8.5 + 1.3, 0.5)) * 12.5 + noise(vec2(uTop * 28.0, 2.1)) * 2.2) * snowEnv;",
    "  float snowUnder = (1.6 + noise(vec2(uTop * 26.0, 6.2)) * 2.8) * snowEnv;",
    "  float snowMask = smoothstep(1.2, -0.4, topY - snowUnder) * smoothstep(-snowThick - 1.4, -snowThick + 0.8, topY) * snowEnv;",

    "  vec3 col = (hdr * (2.51 * hdr + 0.03)) / (hdr * (2.43 * hdr + 0.59) + 0.14);",
    "  float lum = max(col.r, max(col.g, col.b));",
    "  float alpha = clamp(lum * 1.18 + max(glass1, glass2) * 0.55 + totalIce * 0.72, 0.0, 1.0);",
    "  col = mix(col, vec3(0.09, 0.12, 0.17) + vec3(glassSpec), max(glass1, glass2) * (1.0 - clamp(lum * 1.6, 0.0, 1.0)));",

    "  alpha = mix(alpha, 0.78 + 0.18 * min(1.0, tooth.z), bottomIce * smoothstep(1.0, 5.0, botY));",
    "  if(snowMask > 0.01){",
    "    float g1 = fbm(px * 0.45), g2 = fbm((px + vec2(1.0, 0.0)) * 0.45), g3 = fbm((px + vec2(0.0, 1.0)) * 0.45);",
    "    vec3 sn = normalize(vec3((g1 - g2) * 1.8, (g1 - g3) * 1.8 - 0.35, 1.0));",
    "    float skyDiff = clamp(dot(sn, normalize(vec3(-0.25, -0.75, 0.62))), 0.0, 1.0);",
    "    float verticalT = clamp((topY + snowThick) / max(1.0, snowThick + snowUnder), 0.0, 1.0);",
    "    vec3 snowBase = mix(vec3(0.95, 0.97, 1.0), vec3(0.68, 0.77, 0.88), verticalT * 0.72);",
    "    snowBase *= (0.78 + 0.28 * skyDiff);",
    "    float topPwr = uTop < 0.5 ? u_outerSeg.x : u_outerSeg.y;",
    "    vec3 subNeon = mix(goldGas, rubyGas, 0.55) * pow(verticalT, 2.2) * 0.62 * topPwr;",
    "    float sparkle = pow(hash(floor(px * 1.5)), 26.0) * 0.65;",
    "    vec3 finalSnow = clamp(snowBase + subNeon + sparkle, 0.0, 1.0);",
    "    col = mix(col, finalSnow, snowMask);",
    "    alpha = max(alpha, snowMask);",
    "  }",

    "  float bootBox = (smoothstep(4.5, 2.5, abs(p.x)) * step(abs(p.y + halfCard.y), 6.0))",
    "                + (smoothstep(4.5, 2.5, abs(p.y + halfCard.y - 46.0)) * step(abs(abs(p.x) - halfCard.x), 6.0));",
    "  bootBox = clamp(bootBox, 0.0, 1.0) * (1.0 - snowMask);",
    "  col = mix(col, vec3(0.06, 0.07, 0.09), bootBox * 0.92);",
    "  alpha = max(alpha, bootBox * 0.92);",

    "  gl_FragColor = vec4(col * alpha, alpha);",
    "}"
  ].join("\n");

  // GLSL Shader B: Procedural Draped Velvet & Curled-Shearling Santa Hat (Live Neon-Lit & Corner-Seated)
  var HAT_FS = [
    "precision highp float;",
    "varying vec2 v_uv;",
    "uniform float u_time;",
    "uniform float u_wind;",
    "uniform float u_neonTop;",
    "uniform float u_neonLeft;",

    "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453123); }",
    "vec2 hash2(vec2 p){",
    "  return fract(sin(vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))))*43758.5453);",
    "}",
    "float noise(vec2 p){",
    "  vec2 i = floor(p), f = fract(p);",
    "  vec2 u = f*f*(3.0-2.0*f);",
    "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);",
    "}",
    "float fbm(vec2 p){",
    "  float v = 0.0, a = 0.5;",
    "  for(int i=0;i<4;i++){ v += a*noise(p); p *= 2.06; a *= 0.5; }",
    "  return v;",
    "}",
    // Cellular Worley distance for authentic curled lambswool / shearling fleece locks
    "float worley(vec2 p){",
    "  vec2 n = floor(p), f = fract(p);",
    "  float md = 8.0;",
    "  for(int j=-1;j<=1;j++){",
    "    for(int i=-1;i<=1;i++){",
    "      vec2 g = vec2(float(i), float(j));",
    "      vec2 o = hash2(n + g);",
    "      vec2 r = g + 0.15 + 0.70 * o - f;",
    "      md = min(md, dot(r, r));",
    "    }",
    "  }",
    "  return sqrt(md);",
    "}",

    "vec2 bezier3(vec2 a, vec2 b, vec2 c, vec2 d, float t){",
    "  float u = 1.0 - t;",
    "  return u*u*u*a + 3.0*u*u*t*b + 3.0*u*t*t*c + t*t*t*d;",
    "}",
    "vec2 bezier2(vec2 a, vec2 b, vec2 c, float t){",
    "  float u = 1.0 - t;",
    "  return u*u*a + 2.0*u*t*b + t*t*c;",
    "}",

    // Evaluates paired Outer & Inner tailored silhouette Bezier curves -> (signedCrossRatio v in [-1..1], bestT, distOutside)
    "vec3 evalTailoredCrown(vec2 p, vec2 o0, vec2 o1, vec2 o2, vec2 o3, vec2 i0, vec2 i1, vec2 i2, vec2 i3){",
    "  float bestNormD = 1e9, bestT = 0.0, bestV = 0.0;",
    "  vec2 prevM = 0.5 * (o0 + i0);",
    "  float prevR = 0.5 * length(o0 - i0);",
    "  for(int k=1;k<=20;k++){",
    "    float t = float(k) / 20.0;",
    "    vec2 ok = bezier3(o0, o1, o2, o3, t);",
    "    vec2 ik = bezier3(i0, i1, i2, i3, t);",
    "    vec2 curM = 0.5 * (ok + ik);",
    "    float curR = max(2.5, 0.5 * length(ok - ik));",
    "    vec2 ab = curM - prevM;",
    "    float len2 = max(0.0001, dot(ab, ab));",
    "    float h = clamp(dot(p - prevM, ab) / len2, 0.0, 1.0);",
    "    vec2 proj = prevM + ab * h;",
    "    float locR = mix(prevR, curR, h);",
    "    vec2 diff = p - proj;",
    "    float d = length(diff);",
    "    float normD = d / max(1.0, locR);",
    "    if(normD < bestNormD){",
    "      bestNormD = normD;",
    "      bestT = (float(k - 1) + h) / 20.0;",
    "      vec2 nrm = normalize(vec2(-ab.y, ab.x) + vec2(0.0001));",
    "      float sgn = dot(diff, nrm) >= 0.0 ? 1.0 : -1.0;",
    "      bestV = (d * sgn) / max(1.0, locR);",
    "    }",
    "    prevM = curM;",
    "    prevR = curR;",
    "  }",
    "  return vec3(bestV, bestT, bestNormD);",
    "}",

    "vec3 projectCuff(vec2 p, vec2 c0, vec2 c1, vec2 c2){",
    "  float bestD2 = 1e9, bestT = 0.0, bestSign = 1.0;",
    "  vec2 prev = c0;",
    "  for(int i=1;i<=14;i++){",
    "    float t = float(i) / 14.0;",
    "    vec2 cur = bezier2(c0, c1, c2, t);",
    "    vec2 ab = cur - prev;",
    "    float len2 = max(0.0001, dot(ab, ab));",
    "    float h = clamp(dot(p - prev, ab) / len2, 0.0, 1.0);",
    "    vec2 proj = prev + ab * h;",
    "    vec2 diff = p - proj;",
    "    float d2 = dot(diff, diff);",
    "    if(d2 < bestD2){",
    "      bestD2 = d2;",
    "      bestT = (float(i - 1) + h) / 14.0;",
    "      vec2 nrm = vec2(-ab.y, ab.x);",
    "      bestSign = dot(diff, nrm) >= 0.0 ? 1.0 : -1.0;",
    "    }",
    "    prev = cur;",
    "  }",
    "  float d = sqrt(bestD2);",
    "  return vec3(d * bestSign, bestT, d);",
    "}",

    // Shared procedural curled-shearling shader (used for both the corner cuff and hanging pom-pom)
    "vec4 shadeShearling(vec2 px, vec3 macroN, float mask, float neonWeight){",
    "  float w1 = worley(px * 0.21);",
    "  float w2 = worley(px * 0.48 + vec2(4.2, 1.7));",
    "  float micro = fbm(px * 1.35);",
    "  // Perturb 3D wool normal with individual curled fleece lock gradients",
    "  float wx = worley((px + vec2(0.8, 0.0)) * 0.21) - w1;",
    "  float wy = worley((px + vec2(0.0, 0.8)) * 0.21) - w1;",
    "  float w2x = worley((px + vec2(0.6, 0.0)) * 0.48 + vec2(4.2, 1.7)) - w2;",
    "  float w2y = worley((px + vec2(0.0, 0.6)) * 0.48 + vec2(4.2, 1.7)) - w2;",
    "  vec3 N = normalize(macroN + vec3(-(wx * 2.1 + w2x * 1.1), -(wy * 2.1 + w2y * 1.1), 0.0));",

    "  // Crevice ambient occlusion between curled wool tufts",
    "  float curlPillow = clamp(1.0 - w1 * 0.88, 0.0, 1.0);",
    "  float creviceAO = mix(0.54, 1.04, smoothstep(0.10, 0.72, curlPillow)) * (0.88 + 0.18 * micro);",

    "  // Editorial winter-night lighting: cool moonlit zenith + warm paper-ivory tips",
    "  vec3 Lsky = normalize(vec3(-0.30, -0.78, 0.55));",
    "  float skyDiff = clamp(dot(N, Lsky) * 0.5 + 0.5, 0.0, 1.0);",
    "  vec3 woolShadow = vec3(0.42, 0.48, 0.58);",
    "  vec3 woolTip    = vec3(0.96, 0.94, 0.89);", // matches portfolio --text #F2EFE9 warm ivory
    "  vec3 col = mix(woolShadow, woolTip, pow(skyDiff, 0.82)) * creviceAO;",

    "  // Live warm ruby + amber neon bounce bleeding into underside wool curls touching the sign!",
    "  float neonPwr = 0.55 * u_neonTop + 0.45 * u_neonLeft;",
    "  float bounceDir = clamp(dot(N, normalize(vec3(0.42, 0.72, 0.55))), 0.0, 1.0);",
    "  vec3 neonTint = mix(vec3(1.0, 0.16, 0.24), vec3(1.0, 0.64, 0.18), 0.42);",
    "  col += neonTint * pow(bounceDir, 1.35) * neonWeight * neonPwr * 0.58;",

    "  // Delicate snow-crystal frost glint on upward-facing shearling ridge",
    "  float topFrost = smoothstep(0.35, 0.85, -N.y);",
    "  float glint = pow(hash(floor(px * 1.4)), 24.0) * topFrost * 0.55;",
    "  col = clamp(col + vec3(0.06, 0.08, 0.11) * topFrost + glint, 0.0, 1.0);",
    "  return vec4(col * mask, mask);",
    "}",

    "void main(){",
    "  // Virtual 230x210 space; billboard top-left corner sits at (68.0, 66.0)",
    "  vec2 px = vec2(v_uv.x * 230.0, (1.0 - v_uv.y) * 210.0);",
    "  float sway = clamp(u_wind, -2.5, 2.5) * 1.65 + sin(u_time * 1.35) * 0.55;",

    "  // Control curves seated snugly over billboard corner (68, 66)",
    "  vec2 c0 = vec2(50.0, 104.0);",
    "  vec2 c1 = vec2(90.0, 55.0);",
    "  vec2 c2 = vec2(150.0, 65.0);",

    "  // Paired tailored outer-arch & inner-fold Bezier contours (emerges flush from cuff ends with zero bulge!)",
    "  vec2 o0 = vec2(141.0, 63.0);",
    "  vec2 o1 = vec2(94.0, 14.0);",
    "  vec2 o2 = vec2(22.0, 18.0);",
    "  vec2 o3 = vec2(22.5 + sway, 127.0);",

    "  vec2 i0 = vec2(56.0, 97.0);",
    "  vec2 i1 = vec2(52.0, 62.0);",
    "  vec2 i2 = vec2(40.0, 55.0);",
    "  vec2 i3 = vec2(28.5 + sway, 127.0);",

    "  vec2 pomC = vec2(25.5 + sway * 1.18, 134.5);",

    "  vec4 outCol = vec4(0.0);",

    "  // 1. Contact & ambient-occlusion shadow cast ONLY onto the billboard top-left corner surface",
    "  vec2 cardLocal = px - vec2(68.0, 66.0);",
    "  if(cardLocal.x > -2.0 && cardLocal.y > -2.0){",
    "    vec2 q = abs(cardLocal - vec2(160.0, 160.0)) - vec2(160.0, 160.0) + 10.0;",
    "    float inCard = smoothstep(2.0, -1.5, min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - 10.0);",
    "    vec3 cfS = projectCuff(px - vec2(3.0, 5.5), c0, c1, c2);",
    "    float sh = smoothstep(24.0, 3.0, cfS.z) * inCard * 0.58;",
    "    outCol = vec4(vec3(0.01, 0.02, 0.05) * sh, sh);",
    "  }",

    "  // 2. Draped Heavy Editorial Crimson Velvet Crown (with Charlie velvet sheen, cloth creases & neon bounce)",
    "  vec3 cr = evalTailoredCrown(px, o0, o1, o2, o3, i0, i1, i2, i3);",
    "  float ct = cr.y;",
    "  // Clip any cap extension below the cuff chord line (c0 -> c2) so the velvet never protrudes beneath the cuff",
    "  vec2 cuffChord = normalize(c2 - c0);",
    "  vec2 cuffDown = vec2(-cuffChord.y, cuffChord.x);",
    "  float aboveCuffChord = smoothstep(6.0, -2.0, dot(px - mix(i0, o0, 0.5), cuffDown));",
    "  float napFuzz = (fbm(px * 1.45) - 0.5) * 0.05;",
    "  float crownMask = smoothstep(1.03, 0.94, cr.z + napFuzz) * aboveCuffChord;",

    "  if(crownMask > 0.005){",
    "    float v = clamp(cr.x, -1.0, 1.0);",
    "    float z = sqrt(max(0.02, 1.0 - v * v));",
    "    float foldPhase = (ct - 0.44) * 28.0 - v * 3.6;",
    "    float foldEnv = exp(-pow((ct - 0.47) / 0.19, 2.0)) * smoothstep(-0.45, 0.55, -v);",
    "    float foldH = sin(foldPhase) * foldEnv * 0.26;",
    "    float foldGrad = cos(foldPhase) * foldEnv * 0.42;",
    "    float weaveX = fbm(px * vec2(0.95, 0.55)) - fbm((px + vec2(0.9, 0.0)) * vec2(0.95, 0.55));",
    "    float weaveY = fbm(px * vec2(0.55, 0.95)) - fbm((px + vec2(0.0, 0.9)) * vec2(0.55, 0.95));",

    "    vec2 tA = 0.5 * (bezier3(o0, o1, o2, o3, max(0.0, ct - 0.03)) + bezier3(i0, i1, i2, i3, max(0.0, ct - 0.03)));",
    "    vec2 tB = 0.5 * (bezier3(o0, o1, o2, o3, min(1.0, ct + 0.03)) + bezier3(i0, i1, i2, i3, min(1.0, ct + 0.03)));",
    "    vec2 tang = normalize(tB - tA + vec2(0.0001));",
    "    vec2 perp = vec2(-tang.y, tang.x);",
    "    vec2 n2d = perp * (v * 0.88) + tang * foldGrad + vec2(weaveX, weaveY) * 1.15;",
    "    vec3 N = normalize(vec3(n2d, z));",

    "    vec3 Lsky = normalize(vec3(-0.35, -0.75, 0.56));",
    "    float diff = clamp(dot(N, Lsky) * 0.5 + 0.5, 0.0, 1.0);",
    "    float foldAO = 1.0 + foldH * 0.65;",

    "    // Nocturnal editorial burgundy-crimson palette (harmonized with billboard #C8102E & --accent #EA6A38)",
    "    vec3 velvetCore = vec3(0.26, 0.022, 0.055);",
    "    vec3 velvetMid  = vec3(0.68, 0.068, 0.148);",
    "    vec3 col = mix(velvetCore, velvetMid, pow(diff, 1.05)) * foldAO;",

    "    // Physical Charlie-like velvet grazing micro-fiber sheen!",
    "    float rim = pow(clamp(1.0 - N.z, 0.0, 1.0), 2.15);",
    "    vec3 warmSheen = vec3(0.94, 0.36, 0.22);", // portfolio --accent #EA6A38 terracotta glow
    "    vec3 coolSheen = vec3(0.86, 0.72, 0.78);",
    "    col += mix(warmSheen, coolSheen, clamp(-N.y, 0.0, 1.0)) * rim * (0.34 + 0.38 * diff);",

    "    // Live flickering neon bounce from billboard corner (68, 66) onto inner drooping velvet fold!",
    "    vec2 toCorner = vec2(74.0, 74.0) - px;",
    "    float cornerProx = exp(-length(toCorner) / 72.0);",
    "    float neonFacing = clamp(dot(N.xy, normalize(toCorner + vec2(0.001))) * 0.5 + 0.5, 0.0, 1.0);",
    "    float neonPwr = 0.5 * u_neonTop + 0.5 * u_neonLeft;",
    "    col += vec3(1.0, 0.26, 0.18) * cornerProx * neonFacing * neonPwr * 0.48;",

    "    // Subtle frost/snow powder clinging to the top-most arch of the velvet crown",
    "    float archTop = exp(-pow((ct - 0.32) / 0.20, 2.0)) * smoothstep(0.32, 0.86, -N.y);",
    "    float frostNoise = fbm(px * 0.55);",
    "    float frostMask = smoothstep(0.46, 0.78, frostNoise * archTop * 1.45);",
    "    col = mix(col, vec3(0.88, 0.92, 0.97), frostMask * 0.65);",

    "    vec4 velvetLayer = vec4(clamp(col, 0.0, 1.0) * crownMask, crownMask);",
    "    outCol = velvetLayer + outCol * (1.0 - velvetLayer.a);",
    "  }",

    "  // 3. Soft ambient shadow cast by shearling cuff & pom-pom onto the red velvet right behind them",
    "  vec3 cf = projectCuff(px, c0, c1, c2);",
    "  float cuffRad = mix(15.2, 12.2, pow(abs(cf.y - 0.48) * 2.0, 1.6));",
    "  float wEdge1 = 1.0 - worley(px * 0.22);",
    "  float wEdge2 = 1.0 - worley(px * 0.50 + 2.3);",
    "  float tuftDisp = (wEdge1 * 3.2 + wEdge2 * 1.45 + (noise(px * 1.2) - 0.5) * 0.9);",

    "  float velvetNeckShadow = smoothstep(cuffRad + 7.5, cuffRad + 0.5, cf.z) * crownMask * 0.42;",
    "  outCol.rgb *= (1.0 - velvetNeckShadow);",

    "  // 4. Fluffy Curled-Shearling Pom-Pom hanging at the velvet tip",
    "  vec2 dPom = px - pomC;",
    "  float rPom = length(dPom);",
    "  float pomRad = 13.5 + tuftDisp * 0.92;",
    "  float pomMask = smoothstep(pomRad + 0.85, pomRad - 0.85, rPom);",
    "  if(pomMask > 0.005){",
    "    vec2 nxy = dPom / max(1.0, pomRad);",
    "    float nz = sqrt(max(0.04, 1.0 - dot(nxy, nxy)));",
    "    vec4 pomCol = shadeShearling(px + vec2(19.0, 7.0), normalize(vec3(nxy, nz)), pomMask, 0.32);",
    "    outCol = pomCol + outCol * (1.0 - pomCol.a);",
    "  }",

    "  // 5. Plush Curled-Shearling Cuff wrapping diagonally over the billboard corner",
    "  float effCuffR = cuffRad + tuftDisp * 0.88 - 1.6;",
    "  float cuffMask = smoothstep(effCuffR + 0.85, effCuffR - 0.85, cf.z);",
    "  if(cuffMask > 0.005){",
    "    vec2 cA = bezier2(c0, c1, c2, max(0.0, cf.y - 0.04));",
    "    vec2 cB = bezier2(c0, c1, c2, min(1.0, cf.y + 0.04));",
    "    vec2 cTang = normalize(cB - cA + vec2(0.0001));",
    "    vec2 cPerp = vec2(-cTang.y, cTang.x);",
    "    float cv = clamp(cf.x / max(1.0, effCuffR), -1.0, 1.0);",
    "    float endDome = (cf.y - 0.5) * 0.55;",
    "    float cz = sqrt(max(0.04, 1.0 - cv * cv));",
    "    vec3 cuffN = normalize(vec3(cPerp * cv * 0.88 + cTang * endDome, cz));",
    "    vec4 cuffCol = shadeShearling(px, cuffN, cuffMask, 0.85);",
    "    outCol = cuffCol + outCol * (1.0 - cuffCol.a);",
    "  }",

    "  gl_FragColor = outCol;",
    "}"
  ].join("\n");

  // GLSL Shader C: Procedural 360px Botanical Fir Tree + Per-Pixel 3D Oren-Nayar Volumetric Snowdrift
  var SNOWDRIFT_FS = [
    "precision highp float;",
    "varying vec2 v_uv;",
    "uniform vec2 u_res;",
    "uniform sampler2D u_heights;",
    "uniform vec2 u_treePos;",      // (cx, heightPx)
    "uniform vec2 u_signCenter;",
    "uniform float u_neonPwr;",
    "uniform float u_wind;",
    "uniform float u_storm;",       // 0.15 .. 1.0 snow build-up on pine boughs
    "uniform bool u_course;",
    "uniform float u_freeze;",      // 0.0 .. 1.0 bottom-up glaciation once snowdrift exceeds 50% page height
    "uniform float u_time;",

    "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453123); }",
    "float noise(vec2 p){",
    "  vec2 i = floor(p), f = fract(p);",
    "  vec2 u = f*f*(3.0-2.0*f);",
    "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);",
    "}",
    "float fbm(vec2 p){",
    "  float v = 0.0, a = 0.5;",
    "  for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.08; a *= 0.5; }",
    "  return v;",
    "}",
    "float ridged(vec2 p){",
    "  float v = 0.0, a = 0.55;",
    "  for(int i=0;i<3;i++){ v += a*(1.0 - abs(noise(p)*2.0 - 1.0)); p *= 2.18; a *= 0.5; }",
    "  return v;",
    "}",

    // Procedural High-Granularity Botanical Fir Tree (11 asymmetric drooping whorls, 1px pine needles, snow cushions & ACES HDR lights)
    "vec4 evalPineTree(vec2 px){",
    "  float H = u_treePos.y;",
    "  float ty = px.y / max(1.0, H);",
    "  if(ty < -0.01 || ty > 1.06) return vec4(0.0);",
    "  float rawDx = px.x - u_treePos.x;",
    "  if(abs(rawDx) > H * 0.45) return vec4(0.0);",

    "  // Wind sway increases smoothly toward the flexible top spire",
    "  float swayPx = clamp(u_wind, -2.8, 2.8) * pow(clamp(ty, 0.0, 1.0), 1.85) * 3.4;",
    "  float lx = (rawDx - swayPx) / H;",
    "  float r = abs(lx);",
    "  float side = lx < 0.0 ? -1.0 : 1.0;",

    "  float alpha = 0.0;",
    "  vec3 col = vec3(0.0);",

    "  // 1. Rough dark cedar trunk glimpsed in airy gaps between lower/mid whorls",
    "  if(ty < 0.88){",
    "    float trunkW = mix(0.022, 0.0035, clamp(ty / 0.88, 0.0, 1.0));",
    "    float trunkMask = smoothstep(trunkW + 0.003, trunkW - 0.003, r);",
    "    if(trunkMask > 0.01){",
    "      float bark = fbm(vec2(lx * 220.0, ty * 42.0));",
    "      vec3 barkCol = mix(vec3(0.07, 0.048, 0.036), vec3(0.16, 0.11, 0.08), bark) * (0.75 + 0.35 * clamp(-lx / max(0.004, trunkW) * 0.5 + 0.5, 0.0, 1.0));",
    "      col = barkCol;",
    "      alpha = trunkMask;",
    "    }",
    "  }",

    "  // 2. Interior shadow foliage core (lush 3D conifer volume behind front bough clusters)",
    "  if(ty > 0.05 && ty < 0.93){",
    "    float tCore = clamp((ty - 0.05) / 0.88, 0.0, 1.0);",
    "    float coreReach = (1.0 - pow(tCore, 0.86)) * 0.235 * (0.76 + 0.38 * fbm(vec2(ty * 17.0, side * 2.1)));",
    "    float coreNeedles = ridged(vec2(r * 155.0, ty * 215.0));",
    "    float coreMask = smoothstep(coreReach + 0.018 * coreNeedles, coreReach - 0.020, r);",
    "    if(coreMask > 0.01){",
    "      vec3 coreCol = mix(vec3(0.024, 0.044, 0.035), vec3(0.058, 0.112, 0.086), coreNeedles);",
    "      col = mix(col, coreCol, coreMask);",
    "      alpha = max(alpha, coreMask * 0.96);",
    "    }",
    "  }",

    "  // 3. 11 Overlapping Scalloped 3D Bough Whorls (forward-pointing central lobes + lateral wings + broken snow tufts!)",
    "  float frontDensity = 0.0;",
    "  float snowCushion = 0.0;",
    "  float needleTex = 0.5;",
    "  float boughShade = 0.5;",

    "  for(int k=0;k<11;k++){",
    "    float fk = float(k);",
    "    float yAnchor = 0.105 + fk * 0.074 + (hash(vec2(fk, side * 4.7)) - 0.5) * 0.022;",
    "    float tTier = clamp((yAnchor - 0.06) / 0.88, 0.0, 1.0);",
    "    float reach = ((1.0 - pow(tTier, 0.83)) * 0.30 + 0.016) * (0.86 + 0.24 * hash(vec2(fk * 3.1, side + 9.0)));",
    "    if(r < reach + 0.036 && abs(ty - yAnchor + 0.05) < 0.145){",
    "      float uSpan = clamp(r / max(0.01, reach), 0.0, 1.25);",
    "      // 3-5 forward-pointing scalloped sub-lobes per whorl (eliminates flat horizontal rib stripes!)",
    "      float lobeFreq = mix(22.0, 36.0, tTier);",
    "      float forwardLobes = sin(lx * lobeFreq + fk * 2.4) * 0.020 * (1.0 - uSpan * 0.45)",
    "                         + cos(lx * lobeFreq * 1.85 - fk * 1.3) * 0.011;",
    "      float boughY = yAnchor - 0.125 * r + 0.175 * r * r + forwardLobes;",
    "      float dy = ty - boughY;",
    "      float subTwig = fbm(vec2(lx * 44.0 + fk * 5.3, ty * 36.0));",
    "      vec2 nCoord = vec2(r * 175.0 - dy * 105.0 + fk * 7.1, dy * 275.0 + r * 82.0);",
    "      float bristles = ridged(nCoord) * 0.68 + noise(nCoord * 2.15) * 0.32;",
    "      // Thicker overlapping central aprons tapering to airy feathered needle tips at the outer edge",
    "      float halfThick = mix(0.052, 0.011, pow(clamp(uSpan, 0.0, 1.0), 0.78)) * (0.66 + 0.66 * subTwig);",
    "      float topLim = halfThick * (0.46 + 0.54 * bristles);",
    "      float botLim = halfThick * (0.95 + 1.05 * bristles);",
    "      float tipMask = smoothstep(reach + 0.026 * bristles, reach - 0.022, r);",
    "      float wMask = smoothstep(topLim, topLim * 0.16, dy) * smoothstep(-botLim, -botLim * 0.14, dy) * tipMask;",
    "      if(wMask > frontDensity){",
    "        frontDensity = wMask;",
    "        needleTex = bristles;",
    "        // 3D lobe shading: each forward-pointing sub-lobe has its own lit crest and shadowed valley",
    "        float lobeCrest = 0.5 + 0.5 * sin(lx * lobeFreq + fk * 2.4 + 0.7);",
    "        boughShade = clamp(0.32 + dy / max(0.008, halfThick) * 0.38 + lobeCrest * 0.34 - lx * 0.45, 0.0, 1.0);",
    "      }",
    "      // Irregular broken snow tufts clinging to outer bough tips & lobe crests (never continuous zebra stripes!)",
    "      float tuftPatch = smoothstep(0.38, 0.70, fbm(vec2(lx * 30.0 + fk * 4.3, yAnchor * 24.0)) * 0.75 + uSpan * 0.34);",
    "      float snowShelf = topLim * (0.48 + 0.52 * u_storm);",
    "      float sTop = snowShelf + 0.006 * subTwig * u_storm;",
    "      float sBot = topLim * (0.16 - 0.22 * u_storm) + (bristles - 0.5) * 0.010;",
    "      float sSpan = smoothstep(0.06, 0.22, uSpan) * smoothstep(reach + 0.006, reach - 0.024, r);",
    "      float sMask = smoothstep(sTop + 0.004, sTop - 0.004, dy) * smoothstep(sBot - 0.004, sBot + 0.005, dy) * sSpan * tuftPatch;",
    "      snowCushion = max(snowCushion, sMask * (0.42 + 0.58 * u_storm));",
    "    }",
    "  }",

    "  // Slender botanical spire leader at the crown (ty = 0.84 .. 0.95)",
    "  if(ty > 0.82 && ty < 0.955){",
    "    float spireT = clamp((ty - 0.82) / 0.135, 0.0, 1.0);",
    "    float spireR = mix(0.036, 0.0025, spireT);",
    "    float spireBr = ridged(vec2(r * 210.0, ty * 290.0));",
    "    float spireM = smoothstep(spireR + 0.010 * spireBr, spireR - 0.007, r);",
    "    if(spireM > frontDensity){",
    "      frontDensity = spireM;",
    "      needleTex = spireBr;",
    "      boughShade = 0.72;",
    "    }",
    "  }",

    "  if(frontDensity > 0.005){",
    "    // Muted nocturnal Nordic spruce palette (warm-obsidian deep shadow -> desaturated winter pine)",
    "    vec3 pineShadow = vec3(0.038, 0.072, 0.056);",
    "    vec3 pineLit    = vec3(0.115, 0.215, 0.168);",
    "    vec3 needleCol  = mix(pineShadow, pineLit, clamp(boughShade * 0.68 + needleTex * 0.42, 0.0, 1.0));",
    "    // Cool moonlit night sky rim on outer needle tips",
    "    needleCol += vec3(0.035, 0.055, 0.075) * pow(needleTex, 2.0) * boughShade;",
    "    col = mix(col, needleCol, frontDensity);",
    "    alpha = max(alpha, frontDensity);",
    "  }",

    "  // Apply Oren-Nayar granular snow pillows onto the pine boughs",
    "  if(snowCushion > 0.01){",
    "    float sg = fbm(px * 0.35);",
    "    vec3 boughSnowCol = mix(vec3(0.66, 0.77, 0.89), vec3(0.94, 0.96, 0.99), clamp(0.45 + sg * 0.75, 0.0, 1.0));",
    "    float gl = pow(hash(floor(px * 1.1)), 25.0) * 0.55;",
    "    col = mix(col, boughSnowCol + gl, clamp(snowCushion * 0.92, 0.0, 1.0));",
    "    alpha = max(alpha, snowCushion * 0.90);",
    "  }",

    "  // 4. Embedded Physical Inverse-Square ACES HDR Warm Tungsten & Vintage Ruby Micro-Bulbs",
    "  vec3 hdrGlow = vec3(0.0);",
    "  for(int b=0;b<18;b++){",
    "    float fb = float(b);",
    "    float by = 0.14 + fb * 0.043;",
    "    float maxBx = (1.0 - pow(clamp((by - 0.06) / 0.88, 0.0, 1.0), 0.84)) * 0.22;",
    "    // Natural spiral garland wrap across boughs",
    "    float bx = sin(fb * 2.35 + 0.6) * maxBx * (0.55 + 0.42 * hash(vec2(fb, 2.7)));",
    "    vec2 bPx = vec2(u_treePos.x + clamp(u_wind, -2.8, 2.8) * pow(by, 1.85) * 3.4 + bx * H, by * H);",
    "    float d = length(px - bPx);",
    "    if(d < 46.0){",
    "      float tw = 0.76 + 0.24 * sin(u_time * (1.7 + mod(fb, 4.0) * 0.55) + fb * 4.1);",
    "      // Every 5th bulb is a warm vintage ruby ember (#C8102E); others are 2700K warm tungsten gold (#EA6A38 / #F6C52B)",
    "      bool isRuby = mod(fb, 5.0) < 0.5;",
    "      vec3 gas = isRuby ? vec3(1.0, 0.18, 0.20) : vec3(1.0, 0.64, 0.20);",
    "      // Subtle needle occlusion on half the bulbs so they feel nestled INSIDE the pine boughs!",
    "      float nestled = mod(fb, 2.0) < 0.5 ? (1.0 - frontDensity * 0.42) : 1.0;",
    "      hdrGlow += gas * tw * nestled * (1.35 / (1.0 + d * d * 0.34) + 0.22 / (1.0 + d * d * 0.018));",
    "      hdrGlow += vec3(1.0, 0.96, 0.88) * tw * nestled * exp(-d * d * 0.42) * 1.6;",
    "    }",
    "  }",

    "  // 5. Refined Editorial Brushed-Brass 4-Point Star Finial at the 360px Crown",
    "  vec2 starPos = vec2(u_treePos.x + clamp(u_wind, -2.8, 2.8) * 3.25, H * 0.962);",
    "  vec2 ds = px - starPos;",
    "  float dStar = length(ds);",
    "  if(dStar < 52.0){",
    "    float rayV = exp(-abs(ds.x) * 1.15) * exp(-abs(ds.y) * 0.14);",
    "    float rayH = exp(-abs(ds.y) * 1.15) * exp(-abs(ds.x) * 0.18);",
    "    float rayD = exp(-abs(ds.x - ds.y) * 1.4) * exp(-dStar * 0.26) + exp(-abs(ds.x + ds.y) * 1.4) * exp(-dStar * 0.26);",
    "    float starShape = clamp(rayV * 1.3 + rayH * 1.15 + rayD * 0.55 + exp(-dStar * dStar * 0.32) * 1.6, 0.0, 2.5);",
    "    float starPulse = 0.92 + 0.08 * sin(u_time * 2.4);",
    "    hdrGlow += vec3(1.0, 0.74, 0.28) * starPulse * (starShape * 1.15 + 0.32 / (1.0 + dStar * dStar * 0.022));",
    "    hdrGlow += vec3(1.0, 0.97, 0.90) * starPulse * clamp(starShape - 0.55, 0.0, 1.5) * 1.25;",
    "  }",

    "  if(hdrGlow.r + hdrGlow.g + hdrGlow.b > 0.002){",
    "    // Warm subsurface scattering illuminating nearby pine needles & bough snow",
    "    col += hdrGlow * (0.42 * alpha);",
    "    // ACES filmic highlight roll-off for glowing bulbs & star halo in air",
    "    vec3 aces = (hdrGlow * (2.51 * hdrGlow + 0.03)) / (hdrGlow * (2.43 * hdrGlow + 0.59) + 0.14);",
    "    float glowA = clamp(max(aces.r, max(aces.g, aces.b)) * 0.92, 0.0, 1.0);",
    "    col = clamp(col * alpha + aces * (1.0 - alpha * 0.32), 0.0, 1.0);",
    "    alpha = clamp(alpha + glowA * (1.0 - alpha), 0.0, 1.0);",
    "    return vec4(col, alpha);", // already premultiplied!
    "  }",

    "  return vec4(col * alpha, alpha);",
    "}",

    // Cellular Worley facets for crystalline ice-cube / glacial block structure when deep snow freezes
    "vec2 iceCells(vec2 p){",
    "  vec2 n = floor(p), f = fract(p);",
    "  float d1 = 8.0, d2 = 8.0;",
    "  for(int j=-1;j<=1;j++){",
    "    for(int i=-1;i<=1;i++){",
    "      vec2 g = vec2(float(i), float(j));",
    "      vec2 rnd = vec2(hash(n + g), hash(n + g + vec2(37.2, 91.7)));",
    "      vec2 r = g + 0.18 + 0.64 * rnd - f;",
    "      float d = dot(r, r);",
    "      if(d < d1){ d2 = d1; d1 = d; } else if(d < d2){ d2 = d; }",
    "    }",
    "  }",
    "  return vec2(sqrt(d1), sqrt(d2) - sqrt(d1));",
    "}",

    "vec4 evalLayer(vec2 px, float hPx, float hLeft, float hRight, float seed, float depthTint, bool isFront){",
    "  float yFromBot = px.y;",
    "  if(hPx < 0.6) return vec4(0.0);",
    "  float u = px.x / max(1.0, u_res.x);",
    "  float treeU = u_treePos.x / max(1.0, u_res.x);",
    "  float duneShape = 0.74 + 0.44 * fbm(vec2(u * 4.2 + seed * 0.7, seed)) + 0.28 * exp(-pow((u - treeU) / 0.14, 2.0)) + 0.18 * exp(-pow((u - 0.08) / 0.15, 2.0));",
    "  float hDune = u_course ? hPx : hPx * duneShape;",
    "  float crestGrain = (fbm(vec2(px.x * 0.045 + seed, seed * 3.1)) - 0.5) * 4.2",
    "                   + (noise(vec2(px.x * 0.22 + seed, 1.4)) - 0.5) * 1.5;",
    "  float surfH = max(0.0, hDune + crestGrain * min(1.0, hDune / 7.0));",
    "  if(yFromBot > surfH + 1.6) return vec4(0.0);",

    "  float cov = smoothstep(surfH + 1.4, surfH - 0.9, yFromBot);",
    "  float depthInSnow = max(0.0, surfH - yFromBot);",

    "  float macroSlope = (hRight - hLeft) / 12.0;",
    "  // Soft wind-carved sastrugi (flowing alpine snow ripples) + pillowy powder relief",
    "  vec2 sasP = vec2(px.x * 0.018 + yFromBot * 0.008 + seed * 3.1, yFromBot * 0.045 + seed * 1.7);",
    "  float sastrugi = fbm(sasP) * 0.55 + fbm(sasP * 2.1 + vec2(4.2, 1.9)) * 0.25;",
    "  vec2 gp = vec2(px.x * 0.09 + seed * 17.0, yFromBot * 0.13 + seed * 9.0);",
    "  float g0 = fbm(gp), gx = fbm(gp + vec2(0.55, 0.0)), gy = fbm(gp + vec2(0.0, 0.55));",
    "  float strata = (sastrugi - 0.42) * 0.52;",
    "  vec3 N = normalize(vec3(-macroSlope * 1.25 + (g0 - gx) * 1.15, 0.48 + (g0 - gy) * 1.15 + strata, 1.0));",

    "  vec3 Lsky = normalize(vec3(-0.30, 0.80, 0.52));",
    "  float diff = clamp(dot(N, Lsky), 0.0, 1.0);",
    "  // Velvety Oren-Nayar-inspired powder wrap lighting (soft, luminous, never muddy)",
    "  float powder = 0.66 + 0.34 * pow(diff, 0.68);",

    "  float packT = clamp(depthInSnow / max(28.0, surfH), 0.0, 1.0);",
    "  // Luminous moonlit alpine palette: ivory-white crest -> periwinkle mid -> clean twilight-blue base",
    "  vec3 crestCol = vec3(0.98, 0.99, 1.0);",
    "  vec3 midSnow  = vec3(0.84, 0.90, 0.97);",
    "  vec3 baseSnow = vec3(0.60, 0.72, 0.86);",
    "  vec3 albedo = mix(crestCol, midSnow, smoothstep(0.0, 0.42, packT));",
    "  albedo = mix(albedo, baseSnow, smoothstep(0.36, 1.0, packT) * 0.72);",
    "  // Subtle sastrugi crest highlight & valley cool tint",
    "  albedo += vec3(0.05, 0.06, 0.08) * smoothstep(0.46, 0.72, sastrugi);",
    "  albedo *= mix(1.0, 0.78, depthTint);",
    "  vec3 col = albedo * powder;",

    "  // Crisp moonlit backlit powder rim along the snowbank contour",
    "  float rimSSS = exp(-depthInSnow * 0.16);",
    "  float crispEdge = exp(-depthInSnow * 0.55);",
    "  col += vec3(0.14, 0.19, 0.26) * rimSSS + vec3(0.18, 0.21, 0.25) * crispEdge;",

    "  // Graceful pearlescent frosted-firn sheen when snow grows deep (replaces harsh blocky blue ice wall)",
    "  float frostMask = 0.0;",
    "  if(u_freeze > 0.005){",
    "    float wave = (fbm(vec2(px.x * 0.012 + seed * 2.3, 3.7)) - 0.5) * 44.0;",
    "    float frostHorizon = min(surfH * 0.58 * smoothstep(0.0, 1.0, u_freeze) + wave * u_freeze, max(0.0, surfH - 36.0));",
    "    frostMask = smoothstep(frostHorizon + 42.0, frostHorizon - 28.0, yFromBot) * smoothstep(0.0, 0.25, u_freeze);",
    "  }",

    "  if(frostMask > 0.005){",
    "    float fDepthT = clamp(1.0 - yFromBot / max(1.0, surfH * 0.62), 0.0, 1.0);",
    "    // Silky wind-packed frost ribbons & moonlit pearlescent sheen",
    "    vec2 fw = vec2(fbm(px * 0.010 + seed), fbm(px * 0.010 + vec2(6.4, 2.9))) * 24.0;",
    "    float ribbon = smoothstep(0.54, 0.78, fbm((px + fw) * vec2(0.012, 0.028) + seed));",
    "    float diagSheen = pow(0.5 + 0.5 * sin((px.x * 0.52 + yFromBot * 0.85) * 0.018 + sastrugi * 2.6), 5.0) * 0.16;",
    "    vec3 pearlTop  = vec3(0.84, 0.93, 0.99);",
    "    vec3 pearlBase = vec3(0.62, 0.80, 0.94);",
    "    vec3 frostCol = mix(pearlTop, pearlBase, smoothstep(0.0, 1.0, fDepthT)) * (0.86 + 0.18 * diff);",
    "    frostCol *= mix(1.0, 0.82, depthTint);",
    "    frostCol += vec3(0.16, 0.20, 0.24) * ribbon * 0.55 + vec3(0.75, 0.90, 1.0) * diagSheen;",
    "    col = mix(col, clamp(frostCol, 0.0, 1.0), frostMask * 0.72);",
    "  }",

    "  // Warm tungsten fairy-light glow pooling softly across the snowdrift around the fir tree",
    "  float dTree = length(vec2(px.x - u_treePos.x, yFromBot - min(surfH * 0.72, u_treePos.y * 0.34)));",
    "  float treeGlow = exp(-dTree / (115.0 + frostMask * 35.0)) * min(1.0, surfH / 18.0);",
    "  float treePulse = 0.92 + 0.08 * sin(u_time * 2.1);",
    "  col += vec3(1.0, 0.68, 0.30) * treeGlow * treePulse * (isFront ? 0.42 : 0.26);",

    "  // Subtle warm-coral neon bounce light from the billboard overhead",
    "  float dSign = abs(px.x - u_signCenter.x);",
    "  float neonRefl = exp(-pow(dSign / 360.0, 2.0)) * (rimSSS * 0.9 + frostMask * 0.25) * u_neonPwr;",
    "  col += vec3(1.0, 0.48, 0.28) * neonRefl * 0.16;",

    "  if(u_course){",
    "    float seam = 72.0 + 14.0 * sin(px.x * 0.007) + 24.0 * (sastrugi - 0.4);",
    "    float depth = smoothstep(seam, max(seam + 1.0, 0.53 * u_res.y), depthInSnow);",
    "    vec3 ice = mix(vec3(0.62, 0.86, 0.98), vec3(0.20, 0.57, 0.79), depth);",
    "    ice += (sastrugi - 0.4) * 0.19 + 0.08 * sin(px.x * 0.003 + packT);",
    "    col = mix(col, ice, 0.89 * smoothstep(seam - 5.0, seam + 6.0, depthInSnow));",
    "    col = mix(col, vec3(0.88, 0.93, 0.99), 0.36 * (1.0 - smoothstep(0.0, seam, depthInSnow)));",
    "  }",
    "  // Crisp winter-night diamond-dust micro-sparkles (cool moonlight + warm gold near the tree)",
    "  if(isFront){",
    "    vec2 spCell = floor(px * 0.72);",
    "    float rnd = hash(spCell + seed);",
    "    if(rnd > 0.9915){",
    "      float tw = 0.5 + 0.5 * sin(u_time * (2.6 + fract(rnd * 91.0) * 2.4) + rnd * 600.0);",
    "      float spark = pow(tw, 3.2) * (0.45 + 0.55 * exp(-depthInSnow * 0.035) + frostMask * 0.45);",
    "      vec3 sparkCol = mix(vec3(0.88, 0.96, 1.0), vec3(1.0, 0.84, 0.56), clamp(treeGlow * 1.4, 0.0, 1.0));",
    "      col += sparkCol * spark * 0.82;",
    "    }",
    "  }",

    "  return vec4(col * cov, cov);",
    "}",

    // Unpack 16-bit sub-pixel heights (0 .. 4095px at 1/16px resolution) with manual linear interpolation across 256 bins
    "vec2 readBin(float idx){",
    "  vec4 t = texture2D(u_heights, vec2((clamp(idx, 0.0, 255.0) + 0.5) / 256.0, 0.5)) * 255.0;",
    "  return vec2((t.r * 256.0 + t.b) / 16.0, (t.g * 256.0 + t.a) / 16.0);",
    "}",
    "vec2 sampleHeights(float uCoord){",
    "  float pos = clamp(uCoord, 0.0, 1.0) * 255.0;",
    "  float i0 = floor(pos);",
    "  return mix(readBin(i0), readBin(i0 + 1.0), pos - i0);",
    "}",

    "void main(){",
    "  vec2 px = vec2(v_uv.x * u_res.x, v_uv.y * u_res.y);",
    "  float u = v_uv.x;",
    "  float du = 6.0 / max(1.0, u_res.x);",
    "  vec2 hC = sampleHeights(u);",
    "  vec2 hL = sampleHeights(u - du);",
    "  vec2 hR = sampleHeights(u + du);",

    "  // Seamless 3-plane physical depth composite in ONE unified WebGL color space:",
    "  //   1. Back snowbank (mid) -> 2. Procedural 360px Botanical Fir Tree -> 3. Front snowdrift / glacier (frt) burying lower boughs!",
    "  vec4 mid  = evalLayer(px, hC.y, hL.y, hR.y, 4.7, 0.32, false);",
    "  vec4 tree = evalPineTree(px);",
    "  vec4 frt  = evalLayer(px, hC.x, hL.x, hR.x, 1.3, 0.0, true);",

    "  // Tree casts subtle ambient contact shadow onto the mid snowbank behind it",
    "  mid.rgb *= (1.0 - tree.a * 0.25);",

    "  vec4 bg = tree + mid * (1.0 - tree.a);",
    "  float ao = smoothstep(0.0, 14.0, px.y - hC.x) * 0.35 + 0.65;",
    "  bg.rgb *= mix(1.0, ao, step(0.01, hC.x));",

    "  gl_FragColor = frt + bg * (1.0 - frt.a);",
    "}"
  ].join("\n");

  // ---------------- 4. Setup DOM & WebGL Contexts ----------------
  var cardEl = null, stageEl = null;
  var billGlCanvas = null, billGl = null, billProg = null, billLocs = null;
  var hatGlCanvas = null, hatGl = null, hatProg = null, hatLocs = null;
  var driftGlCanvas = null, driftGl = null, driftProg = null, driftLocs = null, heightTex = null;
  var partCanvas = null, pCtx = null;
  var shovelBtn = null;
  var shovelMode = false, shovelClearAnim = 0;
  var snowAudioBtn = null;
  var snowAudioPlaying = false, snowAudioLoading = false;
  var snowAudioCtx = null, snowAudioGain = null, snowAudioFilter = null, snowAudioSrc = null, snowAudioBuf = null;
  var auroraEl = null, frostEl = null, navSnowEl = null;

  function playSnowCrunch(iceClink) {
    if (!snowAudioPlaying || !snowAudioCtx || snowAudioCtx.state !== "running") return;
    try {
      var dur = iceClink ? 0.13 : 0.24;
      var sr = snowAudioCtx.sampleRate || 44100;
      var len = Math.floor(sr * dur);
      var buf = snowAudioCtx.createBuffer(1, len, sr);
      var ch = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var env = Math.sin((i / len) * Math.PI);
        ch[i] = (Math.random() * 2 - 1) * env * env * 0.45;
      }
      var src = snowAudioCtx.createBufferSource();
      src.buffer = buf;
      var filt = snowAudioCtx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.value = iceClink ? 3800 : 1150;
      filt.Q.value = iceClink ? 9 : 0.9;
      var g = snowAudioCtx.createGain();
      g.gain.value = iceClink ? 0.18 : 0.28;
      src.connect(filt);
      filt.connect(g);
      g.connect(snowAudioCtx.destination);
      src.start();
    } catch (_) {}
  }
  var snowAudioFallback = null, snowAudioStopTimer = null;
  // Field recording: "20221229 - Abisko Turiststation at night - Wind and snow"
  // by Fabricio Cardenas (Wikimedia Commons, CC BY-SA 4.0), equal-power crossfaded for seamless looping.
  var SNOW_AUDIO_URL = "assets/audio/ambient-snowfall.m4a";
  var SNOW_AUDIO_VOL = 0.52;

  function snowAudioLabel() {
    var l = (document.documentElement.lang || "en").toLowerCase();
    if (l.indexOf("zh") === 0) return "雪声";
    if (l.indexOf("fr") === 0) return "Neige";
    if (l.indexOf("es") === 0) return "Nieve";
    return "Snow";
  }

  function snowAudioTitle() {
    var l = (document.documentElement.lang || "en").toLowerCase();
    if (snowAudioPlaying) {
      if (l.indexOf("zh") === 0) return "关闭真实雪声白噪音";
      if (l.indexOf("fr") === 0) return "Couper le bruit de neige";
      if (l.indexOf("es") === 0) return "Silenciar sonido de nieve";
      return "Mute ambient snow sound";
    }
    if (l.indexOf("zh") === 0) return "开启真实雪声白噪音";
    if (l.indexOf("fr") === 0) return "Activer le bruit de neige";
    if (l.indexOf("es") === 0) return "Activar sonido de nieve";
    return "Play ambient snow sound";
  }

  function buildSpeakerSvg(on) {
    if (on) {
      return '<svg class="xsa-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity=".22"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    }
    return '<svg class="xsa-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity=".14"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>';
  }

  function refreshSnowAudioBtn() {
    if (!snowAudioBtn) return;
    snowAudioBtn.classList.toggle("is-playing", snowAudioPlaying);
    snowAudioBtn.classList.toggle("is-loading", snowAudioLoading);
    snowAudioBtn.setAttribute("aria-pressed", snowAudioPlaying ? "true" : "false");
    var tip = snowAudioTitle();
    snowAudioBtn.title = tip;
    snowAudioBtn.setAttribute("aria-label", tip);
    var iconWrap = snowAudioBtn.querySelector(".xsa-icon-wrap");
    if (iconWrap) iconWrap.innerHTML = buildSpeakerSvg(snowAudioPlaying);
    var lbl = snowAudioBtn.querySelector(".xsa-label");
    if (lbl) lbl.textContent = snowAudioLabel();
  }

  function computeSeamlessLoopBounds(buffer) {
    var sr = buffer.sampleRate || 44100;
    var ch = buffer.getChannelData(0);
    var len = ch.length;
    var maxTrim = Math.min(Math.floor(sr * 0.15), Math.floor(len * 0.05));
    var startSample = 0;
    while (startSample < maxTrim && Math.abs(ch[startSample]) < 0.001) startSample++;
    var endSample = len - 1;
    var minEnd = Math.max(startSample + sr, len - maxTrim);
    while (endSample > minEnd && Math.abs(ch[endSample]) < 0.001) endSample--;
    return {
      start: startSample / sr,
      end: (endSample + 1) / sr
    };
  }

  function startWebAudioLoop(buffer) {
    if (!snowAudioCtx || !snowAudioGain) return;
    if (snowAudioStopTimer) { clearTimeout(snowAudioStopTimer); snowAudioStopTimer = null; }
    if (snowAudioSrc) {
      try { snowAudioSrc.stop(); } catch (_) {}
      try { snowAudioSrc.disconnect(); } catch (_) {}
      snowAudioSrc = null;
    }
    var src = snowAudioCtx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    var bounds = computeSeamlessLoopBounds(buffer);
    src.loopStart = bounds.start;
    src.loopEnd = bounds.end;
    src.connect(snowAudioGain);

    var nowT = snowAudioCtx.currentTime;
    snowAudioGain.gain.cancelScheduledValues(nowT);
    snowAudioGain.gain.setValueAtTime(0.0001, nowT);
    snowAudioGain.gain.linearRampToValueAtTime(SNOW_AUDIO_VOL, nowT + 0.8);
    src.start(nowT, bounds.start);
    snowAudioSrc = src;
  }

  function startFallbackAudio() {
    if (!snowAudioFallback) {
      snowAudioFallback = new Audio(SNOW_AUDIO_URL);
      snowAudioFallback.loop = true;
      snowAudioFallback.preload = "auto";
    }
    snowAudioFallback.volume = SNOW_AUDIO_VOL;
    var p = snowAudioFallback.play();
    if (p && typeof p.then === "function") {
      p.then(function () {
        snowAudioLoading = false;
        snowAudioPlaying = true;
        refreshSnowAudioBtn();
      }).catch(function () {
        snowAudioLoading = false;
        snowAudioPlaying = false;
        refreshSnowAudioBtn();
      });
    } else {
      snowAudioLoading = false;
      snowAudioPlaying = true;
      refreshSnowAudioBtn();
    }
  }

  function stopSnowAudio() {
    snowAudioLoading = false;
    snowAudioPlaying = false;
    refreshSnowAudioBtn();
    if (snowAudioFallback) {
      try { snowAudioFallback.pause(); } catch (_) {}
    }
    if (snowAudioCtx && snowAudioGain) {
      var nowT = snowAudioCtx.currentTime;
      snowAudioGain.gain.cancelScheduledValues(nowT);
      snowAudioGain.gain.setValueAtTime(Math.max(0.0001, snowAudioGain.gain.value), nowT);
      snowAudioGain.gain.linearRampToValueAtTime(0.0001, nowT + 0.45);
      var srcToStop = snowAudioSrc;
      snowAudioSrc = null;
      if (snowAudioStopTimer) clearTimeout(snowAudioStopTimer);
      snowAudioStopTimer = setTimeout(function () {
        snowAudioStopTimer = null;
        if (srcToStop) {
          try { srcToStop.stop(); } catch (_) {}
          try { srcToStop.disconnect(); } catch (_) {}
        }
        if (!snowAudioPlaying && snowAudioCtx && snowAudioCtx.state === "running") {
          snowAudioCtx.suspend().catch(function () {});
        }
      }, 480);
    }
  }

  function playSnowAudio() {
    if (snowAudioLoading || snowAudioPlaying) return;
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx || location.protocol === "file:") {
      snowAudioLoading = true;
      refreshSnowAudioBtn();
      startFallbackAudio();
      return;
    }
    try {
      if (!snowAudioCtx) {
        snowAudioCtx = new AudioCtx();
        snowAudioFilter = snowAudioCtx.createBiquadFilter();
        snowAudioFilter.type = "lowpass";
        snowAudioFilter.frequency.value = 2600;
        snowAudioGain = snowAudioCtx.createGain();
        snowAudioGain.gain.value = 0.0001;
        snowAudioGain.connect(snowAudioFilter);
        snowAudioFilter.connect(snowAudioCtx.destination);
      }
      if (snowAudioCtx.state === "suspended") {
        snowAudioCtx.resume().catch(function () {});
      }
    } catch (_) {
      snowAudioLoading = true;
      refreshSnowAudioBtn();
      startFallbackAudio();
      return;
    }

    if (snowAudioBuf) {
      snowAudioPlaying = true;
      refreshSnowAudioBtn();
      startWebAudioLoop(snowAudioBuf);
      return;
    }

    snowAudioLoading = true;
    refreshSnowAudioBtn();
    fetch(SNOW_AUDIO_URL)
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.arrayBuffer();
      })
      .then(function (ab) {
        return snowAudioCtx.decodeAudioData(ab);
      })
      .then(function (decoded) {
        snowAudioBuf = decoded;
        if (!snowAudioLoading || !enabled) {
          snowAudioLoading = false;
          refreshSnowAudioBtn();
          return;
        }
        snowAudioLoading = false;
        snowAudioPlaying = true;
        refreshSnowAudioBtn();
        startWebAudioLoop(decoded);
      })
      .catch(function () {
        if (!snowAudioLoading || !enabled) {
          snowAudioLoading = false;
          refreshSnowAudioBtn();
          return;
        }
        startFallbackAudio();
      });
  }

  function toggleSnowAudio() {
    if (snowAudioPlaying || snowAudioLoading) stopSnowAudio();
    else playSnowAudio();
  }

  var outerSegs = [1, 1, 1, 1, 1];
  var innerSegs = [1, 1, 1, 1, 1];
  var fxPad = 42, fxPadBottom = 56, fxW = 0, fxH = 0, fxCardW = 0, fxCardH = 0;

  function shovelTipText() {
    var l = (document.documentElement.lang || "en").toLowerCase();
    if (shovelMode) {
      if (l.indexOf("zh") === 0) return "点冰柱或雪堆 · 再点放回";
      if (l.indexOf("fr") === 0) return "Touchez la glace ou la neige · Échap";
      if (l.indexOf("es") === 0) return "Toca el hielo o la nieve · Esc";
      return "Tap icicles or snow · Esc to put back";
    }
    if (l.indexOf("zh") === 0) return "拿起铲子铲雪";
    if (l.indexOf("fr") === 0) return "Prendre la pelle à neige";
    if (l.indexOf("es") === 0) return "Tomar la pala de nieve";
    return "Pick up snow shovel";
  }

  function buildShovelSvg(cls) {
    return (
      '<svg class="' + cls + '" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<g transform="rotate(-32 24 24)">' +
          /* Ergonomic D-grip & warm ash-wood shaft */
          '<path d="M18.5 4.5 h11 a1.6 1.6 0 0 1 1.6 1.6 v3.2 a1.6 1.6 0 0 1 -1.6 1.6 h-3.3 v13.5 h-4.4 v-13.5 h-3.3 a1.6 1.6 0 0 1 -1.6 -1.6 v-3.2 a1.6 1.6 0 0 1 1.6 -1.6 z" fill="#E3AA71" stroke="#241409" stroke-width="1.35"/>' +
          '<rect x="20.4" y="6.2" width="7.2" height="1.8" rx=".7" fill="#181512"/>' +
          '<line x1="23.1" y1="11" x2="23.1" y2="22" stroke="#F6D5B0" stroke-width="1" stroke-linecap="round" opacity=".65"/>' +
          /* Brushed steel collar */
          '<rect x="21.2" y="21.5" width="5.6" height="4" rx=".9" fill="#CBD5E1" stroke="#1E293B" stroke-width="1.15"/>' +
          /* Vintage crimson-enamel ribbed snow scoop blade + gleaming steel scraping edge */
          '<path d="M12.2 24.8 h23.6 l-2.2 15.2 a3.8 3.8 0 0 1 -3.8 3.2 h-11.6 a3.8 3.8 0 0 1 -3.8 -3.2 z" fill="#C81E1E" stroke="#260808" stroke-width="1.35"/>' +
          '<path d="M17.4 28 v9 M24 28 v9 M30.6 28 v9" stroke="#881313" stroke-width="1.45" stroke-linecap="round"/>' +
          '<path d="M14.2 39.6 h19.6 l-.5 2.4 a2.4 2.4 0 0 1 -2.3 1.8 h-14 a2.4 2.4 0 0 1 -2.3 -1.8 z" fill="#E2E8F0"/>' +
          /* Little fresh snow tuft clinging to the blade corner */
          '<path d="M13.6 25.4 q4.2 2.4 8.2 .6 q2.4 -.9 4.5 .4 q-2.2 2.6 -6.5 2.5 q-4.4 -.1 -6.2 -3.5 z" fill="#F8FAFC" opacity=".9"/>' +
        "</g>" +
      "</svg>"
    );
  }

  if (season === "christmas") {
    document.documentElement.setAttribute("data-theme", "dark");
    var themeToggleEl = document.getElementById("theme-toggle");
    if (themeToggleEl) themeToggleEl.style.display = "none";

    stageEl = document.querySelector(".b-saul-max-stage, .saul-stage");
    cardEl = document.getElementById("saul-card");
    if (stageEl && cardEl) {
      stageEl.style.position = "relative";
      cardEl.classList.add("xmas-gl-neon-card");

      // 1. WebGL HDR Neon & Refractive Ice Canvas
      billGlCanvas = document.createElement("canvas");
      billGlCanvas.id = "billboard-gl-canvas";
      if (!enabled) billGlCanvas.className = "off";
      billGlCanvas.setAttribute("aria-hidden", "true");
      stageEl.appendChild(billGlCanvas);

      billGl = billGlCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
      if (billGl) {
        billProg = initGLProgram(billGl, QUAD_VS, BILLBOARD_FS);
        if (billProg) {
          bindFullscreenQuad(billGl, billProg);
          billLocs = {
            res: billGl.getUniformLocation(billProg, "u_res"),
            card: billGl.getUniformLocation(billProg, "u_card"),
            snap: billGl.getUniformLocation(billProg, "u_botSnap[0]"),
            bead: billGl.getUniformLocation(billProg, "u_bead"),
            pad: billGl.getUniformLocation(billProg, "u_pad"),
            time: billGl.getUniformLocation(billProg, "u_time"),
            outerSeg: billGl.getUniformLocation(billProg, "u_outerSeg"),
            outerLeft: billGl.getUniformLocation(billProg, "u_outerLeft"),
            innerSeg: billGl.getUniformLocation(billProg, "u_innerSeg"),
            innerLeft: billGl.getUniformLocation(billProg, "u_innerLeft")
          };
        }
      }

      // 2. Procedural WebGL Velvet & Curled-Shearling Santa Hat Canvas (draped directly on billboard corner!)
      hatGlCanvas = document.createElement("canvas");
      hatGlCanvas.id = "hat-gl-canvas";
      if (!enabled) hatGlCanvas.className = "off";
      hatGlCanvas.setAttribute("aria-hidden", "true");
      stageEl.appendChild(hatGlCanvas);

      hatGl = hatGlCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
      if (hatGl) {
        hatProg = initGLProgram(hatGl, QUAD_VS, HAT_FS);
        if (hatProg) {
          bindFullscreenQuad(hatGl, hatProg);
          hatLocs = {
            time: hatGl.getUniformLocation(hatProg, "u_time"),
            wind: hatGl.getUniformLocation(hatProg, "u_wind"),
            neonTop: hatGl.getUniformLocation(hatProg, "u_neonTop"),
            neonLeft: hatGl.getUniformLocation(hatProg, "u_neonLeft")
          };
        }
      }

      // 2b. Tactile Snow Ambient Sound Switch on Billboard (bottom-right)
      if (!document.getElementById("xmas-snow-audio")) {
        snowAudioBtn = document.createElement("button");
        snowAudioBtn.id = "xmas-snow-audio";
        snowAudioBtn.type = "button";
        if (!enabled) snowAudioBtn.className = "off";
        snowAudioBtn.innerHTML =
          '<span class="xsa-icon-wrap">' + buildSpeakerSvg(false) + "</span>" +
          '<span class="xsa-label">' + snowAudioLabel() + "</span>" +
          '<span class="xsa-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '<span class="xsa-track" aria-hidden="true"><span class="xsa-thumb"></span></span>';
        cardEl.appendChild(snowAudioBtn);
        refreshSnowAudioBtn();
        snowAudioBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          toggleSnowAudio();
        });
      }

      // Authentic -15°C intermittent neon tube sputter
      if (!prefersReduced) {
        (function scheduleColdSputter() {
          var delay = 1800 + Math.random() * 4200;
          setTimeout(function () {
            if (!enabled) { scheduleColdSputter(); return; }
            var arr = Math.random() < 0.65 ? outerSegs : innerSegs;
            var idx = Math.floor(Math.random() * arr.length);
            var seq = Math.random() < 0.5
              ? [[0, 0.12], [45, 0.95], [90, 0.06], [150, 1.0], [215, 0.28], [260, 1.0]]
              : [[0, 0.18], [60, 1.0], [125, 0.08], [175, 0.82], [215, 0.14], [270, 1.0]];
            for (var p = 0; p < seq.length; p++) {
              (function (ms, val) {
                setTimeout(function () { arr[idx] = val; }, ms);
              })(seq[p][0], seq[p][1]);
            }
            scheduleColdSputter();
          }, delay);
        })();
      }
    }

    // 3. Unified WebGL Procedural Botanical Fir Tree + 3D Normal-Mapped Snowdrift Canvas
    driftGlCanvas = document.createElement("canvas");
    driftGlCanvas.id = "seasonal-snowdrift-gl";
    if (!enabled) driftGlCanvas.className = "off";
    document.body.appendChild(driftGlCanvas);
    driftGl = driftGlCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    if (driftGl) {
      driftProg = initGLProgram(driftGl, QUAD_VS, SNOWDRIFT_FS);
      if (driftProg) {
        bindFullscreenQuad(driftGl, driftProg);
        driftGl.pixelStorei(driftGl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        heightTex = driftGl.createTexture();
        driftGl.bindTexture(driftGl.TEXTURE_2D, heightTex);
        driftGl.texParameteri(driftGl.TEXTURE_2D, driftGl.TEXTURE_MIN_FILTER, driftGl.NEAREST);
        driftGl.texParameteri(driftGl.TEXTURE_2D, driftGl.TEXTURE_MAG_FILTER, driftGl.NEAREST);
        driftGl.texParameteri(driftGl.TEXTURE_2D, driftGl.TEXTURE_WRAP_S, driftGl.CLAMP_TO_EDGE);
        driftGl.texParameteri(driftGl.TEXTURE_2D, driftGl.TEXTURE_WRAP_T, driftGl.CLAMP_TO_EDGE);

        driftLocs = {
          res: driftGl.getUniformLocation(driftProg, "u_res"),
          heights: driftGl.getUniformLocation(driftProg, "u_heights"),
          treePos: driftGl.getUniformLocation(driftProg, "u_treePos"),
          signCenter: driftGl.getUniformLocation(driftProg, "u_signCenter"),
          neonPwr: driftGl.getUniformLocation(driftProg, "u_neonPwr"),
          wind: driftGl.getUniformLocation(driftProg, "u_wind"),
          storm: driftGl.getUniformLocation(driftProg, "u_storm"),
          course: driftGl.getUniformLocation(driftProg, "u_course"),
          freeze: driftGl.getUniformLocation(driftProg, "u_freeze"),
          time: driftGl.getUniformLocation(driftProg, "u_time")
        };
      }
    }

    // 4. Fixed Top-Right Circular Plants-vs-Zombies Style Snow Shovel Medallion
    shovelBtn = document.createElement("button");
    shovelBtn.id = "xmas-shovel-dock";
    if (prefersReduced) shovelBtn.style.display = "none";
    shovelBtn.type = "button";
    if (!enabled) shovelBtn.className = "off";
    shovelBtn.setAttribute("aria-label", "Snow shovel");
    shovelBtn.setAttribute("aria-pressed", "false");
    shovelBtn.innerHTML =
      buildShovelSvg("shovel-icon-ghost") +
      buildShovelSvg("shovel-icon-live") +
      '<span id="xmas-shovel-tip">' + shovelTipText() + "</span>";
    document.body.appendChild(shovelBtn);

    var langToggleEl = document.getElementById("language-toggle");
    if (langToggleEl) {
      langToggleEl.addEventListener("click", function () {
        setTimeout(function () {
          var tip = document.getElementById("xmas-shovel-tip");
          if (tip) tip.textContent = shovelTipText();
          refreshSnowAudioBtn();
        }, 25);
      });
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

  // Subtle animation pause toggle (accessibility only; does not switch site theme)
  var topControls = document.querySelector(".top-controls");
  var themeBtn = document.getElementById("theme-toggle");
  var toggleBtn = null;
  if (topControls && themeBtn && !document.getElementById("season-toggle")) {
    toggleBtn = document.createElement("button");
    toggleBtn.id = "season-toggle";
    toggleBtn.className = "ctrl-btn" + (enabled ? "" : " off");
    toggleBtn.type = "button";
    toggleBtn.textContent = season === "christmas" ? "❄" : "✨";
    toggleBtn.title = season === "christmas" ? "Toggle winter storm" : "Toggle New Year effects";
    toggleBtn.setAttribute("aria-label", toggleBtn.title);
    toggleBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
    if (season === "christmas") {
      topControls.insertBefore(toggleBtn, themeBtn);
    } else {
      var sep = document.createElement("span");
      sep.className = "ctrl-sep";
      sep.setAttribute("aria-hidden", "true");
      topControls.insertBefore(sep, themeBtn);
      topControls.insertBefore(toggleBtn, sep);
    }
  }

  // Foreground 3D Perspective Snowfall & Spray Canvas
  if (season === "christmas") {
    auroraEl = document.createElement("div");
    auroraEl.id = "xmas-aurora-veil";
    auroraEl.setAttribute("aria-hidden", "true");
    if (!enabled) auroraEl.className = "off";
    document.body.appendChild(auroraEl);

    frostEl = document.createElement("div");
    frostEl.id = "xmas-frost-vignette";
    frostEl.setAttribute("aria-hidden", "true");
    if (!enabled) frostEl.className = "off";
    document.body.appendChild(frostEl);

    var navHost = document.querySelector("header, nav.top-nav, .site-header");
    if (navHost) {
      if (getComputedStyle(navHost).position === "static") navHost.style.position = "relative";
      navSnowEl = document.createElement("div");
      navSnowEl.className = "xmas-nav-snow";
      navSnowEl.setAttribute("aria-hidden", "true");
      navHost.appendChild(navSnowEl);
      navHost.addEventListener("mouseenter", function () {
        if (!enabled || prefersReduced || !W) return;
        var rect = navHost.getBoundingClientRect();
        for (var k = 0; k < 10; k++) {
          puffs.push({
            x: rect.left + Math.random() * rect.width,
            y: rect.top + 4,
            vx: (Math.random() - 0.5) * 1.4,
            vy: 0.4 + Math.random() * 1.3,
            r: 2.0 + Math.random() * 2.4,
            isIce: false,
            life: 0.75
          });
        }
      });
    }
  }

  partCanvas = document.createElement("canvas");
  partCanvas.id = "seasonal-particles-2d";
  if (!enabled) partCanvas.className = "off";
  document.body.appendChild(partCanvas);
  pCtx = partCanvas.getContext("2d");

  var W = 0, H = 0, dpr = 1;
  var flakes3D = [];
  var puffs = [];
  var sparks = [];
  var startTime = performance.now();
  var rafId = null;

  var BINS = 256;
  var frontBank = new Float32Array(BINS);
  var midBank = new Float32Array(BINS);
  var heightTexBytes = new Uint8Array(BINS * 4);
  var boughSnowLevel = 0.22;
  var freezeProgress = 0.0;
  var frostOpacity = 0.0;

  var previewSnap = params.get("snapice") === "1";
  var snapTimes = new Float64Array(bottomIce.length);
  var prevIceTime = 0;
  var iceStep = 1;

  function iceDepth(index) {
    return bottomIce[index][1] * Math.max(0.68, Math.min(1, fxCardW / 920));
  }

  function breakTooth(index, rect) {
    if (botSnap[index] > 0) return false;
    botSnap[index] = 1;
    snapTimes[index] = performance.now();
    var depth = iceDepth(index);
    // Stable preview trajectories without changing the storm's random source.
    var seed = 7919 * (index + 1);
    function random() {
      if (!previewSnap) return Math.random();
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    var count = 5 + Math.floor(random() * 4);
    for (var i = 0; i < count; i++) {
      puffs.push({
        isIcicleShard: true,
        x: rect.left + bottomIce[index][0] * rect.width + random() * 5 - 2.5,
        y: rect.bottom + depth * (0.25 + 0.75 * random()),
        vx: (random() - 0.5) * 3.6, vy: random() * 2 - 0.6,
        r: 2.4 + random() * 3, rot: random() * Math.PI,
        vrot: (random() - 0.5) * 0.42
      });
    }
    return true;
  }

  function updateBottomIce(t) {
    if (prefersReduced) return;
    var nowMs = performance.now();
    for (var i = 0; i < botSnap.length; i++) {
      if (!botSnap[i]) continue;
      var age = Math.min(1, (nowMs - snapTimes[i]) / (fastSnow ? 4000 : 24000));
      botSnap[i] = 1 - age * age * (3 - 2 * age);
    }
    if (previewSnap) {
      // The rim can start below the fold. Keep the one-shot QA burst in view.
      window.scrollBy({ top: cardEl.getBoundingClientRect().bottom - H * 0.48, behavior: "instant" });
      var rect = cardEl.getBoundingClientRect();
      [3, 4, 21].forEach(function (index) { breakTooth(index, rect); });
      previewSnap = false;
    }
    for (var b = 0; b < beadStations.length; b++) {
      var index = beadStations[b];
      var phase = (t / (5.3 + 0.48 * b) + b * 0.26) % 1;
      var pulse = botSnap[index] < 0.05 ? Math.pow(phase, 5) : 0;
      if (beadPulse[b] > 0.72 && pulse < 0.1 && !botSnap[index] && t - prevIceTime < 0.5) {
        var r = cardEl.getBoundingClientRect();
        var y = r.bottom + iceDepth(index);
        if (y > 0 && y < H) {
          puffs.push({ isDrop: true, x: r.left + r.width * bottomIce[index][0], y: y, vx: 0, vy: 0.8 });
        }
      }
      beadPulse[b] = pulse;
    }
    // Keep gravity and spin consistent across refresh rates, even after a pause.
    iceStep = prevIceTime && t - prevIceTime < 0.1 ? (t - prevIceTime) * 60 : 1;
    prevIceTime = t;
  }

  // Intersect the entire sweep segment with each tooth, including skipped frames.
  function sweepIce(x0, y0, x1, y1) {
    var r = cardEl.getBoundingClientRect();
    if (Math.max(y0, y1) < r.bottom - 4 || Math.min(y0, y1) > r.bottom + 45) return;
    var dx = x1 - x0;
    for (var i = 0; i < bottomIce.length; i++) {
      if (botSnap[i]) continue;
      var x = r.left + bottomIce[i][0] * r.width;
      var a = dx ? (x - 10 - x0) / dx : 0;
      var b = dx ? (x + 10 - x0) / dx : 1;
      var enter = Math.max(0, Math.min(a, b)), exit = Math.min(1, Math.max(a, b));
      if (enter > exit || (!dx && Math.abs(x - x0) > 10)) continue;
      var ya = y0 + enter * (y1 - y0), yb = y0 + exit * (y1 - y0);
      if (Math.max(ya, yb) >= r.bottom - 4 && Math.min(ya, yb) <= r.bottom + iceDepth(i) + 10) {
        breakTooth(i, r);
      }
    }
  }

  // Interactive mouse/scroll wind wake & fir-tree shake spring state
  var pointerX = -9999, pointerY = -9999, pointerVx = 0, pointerVy = 0;
  var scrollWindY = 0, lastScrollY = window.scrollY || 0;
  var treeShakeAmp = 0, treeShakePhase = 0;

  if (season === "christmas") {
    var lastMove = null, lastTouch = null;
    function checkSweep(previous, point, time) {
      if (!previous || !billProg || !enabled || prefersReduced || shovelMode || (ski && ski.active)) return;
      var dt = time - previous.time;
      var distance = Math.hypot(point.clientX - previous.x, point.clientY - previous.y);
      if (dt < 180 && distance * 16 / Math.max(16, dt) > 2.4) {
        sweepIce(previous.x, previous.y, point.clientX, point.clientY);
      }
    }

    // Native scrolling cancels the pointer stream. Continue horizontal drags
    // through passive touch events without taking over scrolling or pinch zoom.
    function trackTouch(e) {
      var touch = e.touches.length === 1 ? e.touches[0] : null;
      if (touch && lastTouch && !lastMove && e.type === "touchmove" &&
          Math.abs(touch.clientX - lastTouch.x) > Math.abs(touch.clientY - lastTouch.y)) {
        checkSweep(lastTouch, touch, e.timeStamp);
      }
      lastTouch = touch && { x: touch.clientX, y: touch.clientY, time: e.timeStamp };
    }
    window.addEventListener("touchstart", trackTouch, { passive: true });
    window.addEventListener("touchmove", trackTouch, { passive: true });
    window.addEventListener("touchend", function () { lastTouch = null; });
    window.addEventListener("touchcancel", function () { lastTouch = null; });

    function rememberPointer(e) {
      lastMove = { x: e.clientX, y: e.clientY, time: e.timeStamp, id: e.pointerId };
    }
    window.addEventListener("pointerdown", rememberPointer, { passive: true });
    window.addEventListener("pointercancel", function () { lastMove = null; });
    window.addEventListener("pointerup", function () { lastMove = null; });
    window.addEventListener("pointermove", function (e) {
      if (!enabled) return;
      if (lastMove && e.pointerId === lastMove.id) checkSweep(lastMove, e, e.timeStamp);
      rememberPointer(e);
      if (pointerX > -9000) {
        pointerVx = Math.max(-28, Math.min(28, (e.clientX - pointerX) * 0.65));
        pointerVy = Math.max(-28, Math.min(28, (e.clientY - pointerY) * 0.65));
      }
      pointerX = e.clientX;
      pointerY = e.clientY;
      // Warmth of cursor near screen corners gently melts corner frost
      if (frostOpacity > 0.05 && (e.clientX < 180 || e.clientX > W - 180) && (e.clientY < 180 || e.clientY > H - 180)) {
        frostOpacity = Math.max(0.04, frostOpacity - 0.025);
      }
    }, { passive: true });

    window.addEventListener("scroll", function () {
      if (!enabled) return;
      var sy = window.scrollY || 0;
      scrollWindY = Math.max(-18, Math.min(18, (sy - lastScrollY) * 0.32));
      lastScrollY = sy;
    }, { passive: true });

    // Click the bottom-right fir tree to shake off snow, or click empty space for a subtle spindrift gust
    window.addEventListener("click", function (e) {
      if (!enabled || prefersReduced || shovelMode || (ski && ski.active)) return;
      if (e.target && e.target.closest && e.target.closest("a, button, input, select, textarea, #xmas-shovel-dock, #xmas-snow-audio")) return;
      var tH = W < 560 ? 165 : (W < 768 ? 245 : 365);
      var tCX = W < 560 ? (W - 52) : (W < 768 ? (W - 84) : (W - 150));
      if (Math.abs(e.clientX - tCX) < tH * 0.34 && e.clientY > H - tH * 1.05) {
        treeShakeAmp = Math.min(6.5, treeShakeAmp + 4.2);
        boughSnowLevel = Math.max(0.12, boughSnowLevel - 0.16);
        playSnowCrunch();
        for (var k = 0; k < 36; k++) {
          puffs.push({
            x: tCX + (Math.random() - 0.5) * tH * 0.45,
            y: H - Math.random() * tH * 0.85,
            vx: (Math.random() - 0.5) * 4.5,
            vy: -(0.6 + Math.random() * 2.8),
            r: 2.2 + Math.random() * 3.8,
            isIce: false,
            life: 0.95
          });
        }
        depositSnow(tCX, 1.4);
      }
    }, false);
  }

  function setShovelMode(on) {
    shovelMode = on;
    document.body.classList.toggle("xmas-shovel-mode", on);
    if (shovelBtn) {
      shovelBtn.classList.toggle("active", on);
      shovelBtn.setAttribute("aria-pressed", on ? "true" : "false");
    }
    var tip = document.getElementById("xmas-shovel-tip");
    if (tip) tip.textContent = shovelTipText();
  }

  if (season === "christmas" && shovelBtn) {
    shovelBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (ski && ski.active) ski.exit();
      setShovelMode(!shovelMode);
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && shovelMode) setShovelMode(false);
    });
    window.addEventListener("contextmenu", function (e) {
      if (shovelMode) {
        e.preventDefault();
        setShovelMode(false);
      }
    });
    window.addEventListener("click", function (e) {
      if (!shovelMode || !enabled) return;
      if (e.target.closest && e.target.closest("a, button, input, select, textarea")) return;
      // Resolve the rim first: it can also be in the snowbank zone on short screens.
      if (billProg && !prefersReduced) {
        var rect = cardEl.getBoundingClientRect();
        if (e.clientY >= rect.bottom - 18 && e.clientY <= rect.bottom + 48 &&
            e.clientX >= rect.left - 8 && e.clientX <= rect.right + 8) {
          e.preventDefault();
          e.stopPropagation();
          var snapped = false;
          for (var i = 0; i < bottomIce.length; i++) {
            if (Math.abs(rect.left + rect.width * bottomIce[i][0] - e.clientX) <= 75) {
              if (breakTooth(i, rect)) snapped = true;
            }
          }
          if (snapped) playSnowCrunch(true);
          return;
        }
      }
      var bin = Math.max(0, Math.min(BINS - 1, Math.floor((e.clientX / Math.max(1, W)) * BINS)));
      var bankH = Math.max(frontBank[bin], midBank[bin]);
      // Generous bottom snow-clearing zone (works effortlessly whether drift is thin frost or 200px deep!)
      if (e.clientY >= H - Math.max(bankH + 120, 260)) {
        e.preventDefault();
        e.stopPropagation();
        for (var p = 0; p < 120; p++) {
          var px = (p / 120) * W + (Math.random() - 0.5) * 30;
          var pb = Math.max(0, Math.min(BINS - 1, Math.floor((px / Math.max(1, W)) * BINS)));
          var py = H - Math.random() * Math.max(16, frontBank[pb]);
          var isIceChunk = freezeProgress > 0.12 && py > H - frontBank[pb] * 0.58 && Math.random() < 0.65;
          puffs.push({
            x: px, y: py,
            vx: (Math.random() - 0.5) * 9.2,
            vy: -(3.8 + Math.random() * 7.8),
            r: 2.4 + Math.random() * 5.4,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.18,
            isIce: isIceChunk,
            life: 1
          });
        }
        shovelClearAnim = 1;
        seedSki = false;
        if (ski) ski.sync(0);
        frostOpacity = Math.max(0, frostOpacity * 0.25);
        playSnowCrunch();
        setShovelMode(false);
      }
    }, true);
  }

  // 12 unique organically deformed irregular snowflake sprites
  var uniqueSnowVariants = [];
  if (season === "christmas") {
    for (var v = 0; v < 12; v++) {
      var sz = 32;
      var cv = document.createElement("canvas");
      cv.width = sz; cv.height = sz;
      var cg = cv.getContext("2d");
      var isBokeh = v >= 9;
      var isWarm = v === 11;
      if (isBokeh) {
        var bg = cg.createRadialGradient(16, 16, 1.5, 16, 16, 15);
        bg.addColorStop(0, isWarm ? "rgba(255,240,210,0.34)" : "rgba(242,249,255,0.26)");
        bg.addColorStop(0.72, isWarm ? "rgba(255,190,120,0.30)" : "rgba(225,240,255,0.30)");
        bg.addColorStop(0.9, "rgba(205,228,252,0.14)");
        bg.addColorStop(1, "rgba(195,222,250,0)");
        cg.fillStyle = bg; cg.fillRect(0, 0, sz, sz);
      } else {
        var lobes = 3 + (v % 4);
        for (var lb = 0; lb < lobes; lb++) {
          var ang = (lb / lobes) * Math.PI * 2 + v * 1.37;
          var dist = (v % 3 === 0 ? 1.2 : 2.8) * ((lb % 2) * 0.6 + 0.5);
          var lx = 16 + Math.cos(ang) * dist;
          var ly = 16 + Math.sin(ang) * dist * 0.78;
          var lr = 4.2 + ((v * 7 + lb * 3) % 5) * 1.1;
          var rg = cg.createRadialGradient(lx, ly, 0.3, lx, ly, lr);
          rg.addColorStop(0, "rgba(255,255,255,0.95)");
          rg.addColorStop(0.48, "rgba(232,243,255,0.52)");
          rg.addColorStop(1, "rgba(200,224,250,0)");
          cg.fillStyle = rg;
          cg.beginPath(); cg.arc(lx, ly, lr, 0, Math.PI * 2); cg.fill();
        }
      }
      uniqueSnowVariants.push(cv);
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    partCanvas.width = Math.floor(W * dpr);
    partCanvas.height = Math.floor(H * dpr);
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (driftGlCanvas && driftGl) {
      const driftDpr = Math.min(dpr, 1.5);
      driftGlCanvas.width = Math.floor(W * driftDpr);
      driftGlCanvas.height = Math.floor(H * driftDpr);
      driftGl.viewport(0, 0, driftGlCanvas.width, driftGlCanvas.height);
    }
    if (hatGlCanvas && hatGl) {
      var hRect = hatGlCanvas.getBoundingClientRect();
      var hw = Math.max(150, Math.round(hRect.width || 230));
      var hh = Math.max(138, Math.round(hRect.height || 210));
      hatGlCanvas.width = Math.floor(hw * dpr);
      hatGlCanvas.height = Math.floor(hh * dpr);
      hatGl.viewport(0, 0, hatGlCanvas.width, hatGlCanvas.height);
    }
    resizeBillboard();
  }

  function resizeBillboard() {
    if (billGlCanvas && billGl && cardEl) {
      // Layout dimensions stay stable while the DOM card tilts under the pointer.
      if (cardEl.offsetWidth >= 80) {
        fxCardW = cardEl.offsetWidth;
        fxCardH = cardEl.offsetHeight;
        fxW = fxCardW + fxPad * 2;
        fxH = fxCardH + fxPad + fxPadBottom;
        billGlCanvas.style.left = -fxPad + "px";
        billGlCanvas.style.top = -fxPad + "px";
        billGlCanvas.style.width = fxW + "px";
        billGlCanvas.style.height = fxH + "px";
        billGlCanvas.width = Math.floor(fxW * dpr);
        billGlCanvas.height = Math.floor(fxH * dpr);
        billGl.viewport(0, 0, billGlCanvas.width, billGlCanvas.height);
      }
    }
  }

  function depositSnow(screenX, amount) {
    if (W <= 0 || H <= 0) return;
    var rate = fastSnow ? amount * 14.0 : amount * 1.85;
    boughSnowLevel = Math.min(1.0, boughSnowLevel + rate * 0.0012);
    // Allow snowdrift to build past 50% of viewport height up to ~74% so deep snow slowly freezes into glacier ice!
    var maxFront = Math.min(1400, H * 0.74);
    var maxMid = Math.min(1480, H * 0.78);

    var center = (screenX / W) * (BINS - 1);
    var radius = 15;
    var s = Math.max(0, Math.floor(center - radius));
    var e = Math.min(BINS - 1, Math.ceil(center + radius));
    var treeX = W < 560 ? W - 52 : (W < 768 ? W - 84 : W - 150);
    var treeU = treeX / W;

    for (var i = s; i <= e; i++) {
      var dist = (i - center) / 6.2;
      var w = Math.exp(-dist * dist);
      var u = i / (BINS - 1);
      var bankBias = 0.68 + 0.42 * Math.exp(-Math.pow((u - treeU) / 0.16, 2)) + 0.26 * Math.exp(-Math.pow((u - 0.09) / 0.17, 2));
      var midBias  = 0.72 + 0.38 * Math.exp(-Math.pow((u - treeU + 0.05) / 0.19, 2)) + 0.30 * Math.exp(-Math.pow((u - 0.14) / 0.20, 2));
      frontBank[i] = Math.min(maxFront, frontBank[i] + rate * w * bankBias);
      midBank[i]   = Math.min(maxMid, midBank[i] + rate * 1.12 * w * midBias);
    }
  }

  function diffuseBank(arr) {
    for (var i = 1; i < BINS - 1; i++) {
      arr[i] = arr[i] * 0.94 + (arr[i - 1] + arr[i + 1]) * 0.03;
    }
  }

  function spawnFlake3D(initialRandomY) {
    // 7% ultra-near cinematic bokeh flakes for rich foreground depth
    var isUltraNear = Math.random() < 0.07;
    var z = isUltraNear ? (0.21 + Math.random() * 0.14) : (0.32 + Math.pow(Math.random(), 0.72) * 3.5);
    var spanX = W * z * 0.75;
    var spanY = H * z * 0.75;
    var variant = (isUltraNear || z < 0.58) ? (9 + Math.floor(Math.random() * 2)) : Math.floor(Math.random() * 9);
    return {
      x: (Math.random() * 2 - 1) * spanX,
      y: initialRandomY ? ((Math.random() * 2 - 1) * spanY) : (-spanY - Math.random() * 140),
      z: z,
      vx: 0, vy: 0, vz: 0,
      mass: isUltraNear ? (0.55 + Math.random() * 0.35) : (0.65 + Math.random() * 0.75),
      drag: 0.025 + Math.random() * 0.045,
      physSize: isUltraNear ? (10.5 + Math.random() * 6.5) : (6.5 + Math.random() * 7.5),
      variant: variant,
      seed: Math.random() * 100,
      alpha: isUltraNear ? (0.16 + Math.random() * 0.16) : (z < 0.58 ? (0.22 + Math.random() * 0.24) : Math.min(0.92, 0.35 + (1.4 / z) * 0.35))
    };
  }

  function initScene() {
    flakes3D = [];
    if (season === "christmas") {
      var count = W < 640 ? 150 : 300;
      for (var i = 0; i < count; i++) {
        flakes3D.push(spawnFlake3D(true));
      }
      for (var d = 0; d < 18; d++) {
        depositSnow(Math.random() * W, 0.25);
      }
      if ((deepIcePreview || (seedSki && enabled && !prefersReduced)) && H > 0) {
        if (seedSki && enabled && !prefersReduced) freezeProgress = .68;
        var seedH = H * 0.52;
        for (var bi = 0; bi < BINS; bi++) {
          frontBank[bi] = seedH * (0.94 + Math.sin(bi * 0.08) * 0.04);
          midBank[bi] = seedH * (seedSki && !prefersReduced ? .97 + .03 * Math.cos(bi * .035) : 1.04);
        }
        boughSnowLevel = 0.92;
      }
      diffuseBank(frontBank);
      diffuseBank(midBank);
    } else if (season === "newyear") {
      var colors = ["#F6C52B", "#EA6A38", "#F2EFE9", "#D6A84A", "#FDE68A"];
      var n = W < 640 ? 24 : 44;
      for (var j = 0; j < n; j++) {
        flakes3D.push({
          x: Math.random() * W, y: Math.random() * H,
          w: 3 + Math.random() * 3.5, h: 6 + Math.random() * 5,
          vy: 0.45 + Math.random() * 0.75, vx: -0.25 + Math.random() * 0.5,
          rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.06,
          color: colors[j % colors.length], alpha: 0.45 + Math.random() * 0.4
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
        x: cx, y: cy,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 1, decay: 0.016 + Math.random() * 0.012,
        r: 1.4 + Math.random() * 1.4, color: col
      });
    }
  }

  var frame = 0;
  // Ski Adventure shares the storm's render loop and height texture. Keep the
  // accumulating banks separate so switching tools never destroys real snow.
  function createSkiAdventure() {
    const c = pCtx, gold = "#F6C52B", snow = "#F8FAFC", ink = "#192637";
    const bestKey = "portfolio-xmas-ski-best";
    const copy = {
      en: {
        prop: "Grab snowboard · Ride", hint: "Space / Tap to jump · Hold to backflip · ← → Carve · Esc to exit", tap: "Tap to jump · Hold to backflip",
        kicker: "Ski Adventure", title: "Glacier Snowboard Run", caught: "Caught by Boss Bunny!",
        guide: ["Space / Tap: Jump", "Hold: 360° Grab", "Follow Guide · Outrun Boss"],
        stats: ["Score", "Coins", "Distance", "Backflips", "Best"], badge: "New Best",
        start: "Drop In", cancel: "Put Back", replay: "Ride Again", exit: "Exit"
      },
      fr: {
        prop: "Prendre le snowboard · Glisser", hint: "Espace / Toucher pour sauter · Maintenir pour un salto arrière · ← → Virer · Échap pour quitter", tap: "Toucher pour sauter · Maintenir pour un salto arrière",
        kicker: "Aventure alpine", title: "Descente en Snowboard", caught: "Rattrapé par le Lapin Boss !",
        guide: ["Espace ou toucher pour sauter", "Maintenir pour un grab à 360°", "Suis le guide · Sème le Boss"],
        stats: ["Score", "Pièces", "Distance", "Saltos arrière", "Record"], badge: "Nouveau record",
        start: "S’élancer", cancel: "Reposer", replay: "Rejouer", exit: "Quitter"
      },
      es: {
        prop: "Tomar snowboard · Deslizarse", hint: "Espacio / Toca para saltar · Mantén para girar hacia atrás · ← → Virar · Esc para salir", tap: "Toca para saltar · Mantén para girar hacia atrás",
        kicker: "Aventura alpina", title: "Descenso en Snowboard", caught: "¡Te alcanzó el Conejo Boss!",
        guide: ["Espacio o toque para saltar", "Mantén para un grab de 360°", "Sigue al guía · Escapa del jefe"],
        stats: ["Puntos", "Monedas", "Distancia", "Mortales atrás", "Récord"], badge: "Nuevo récord",
        start: "Lanzarse", cancel: "Devolver", replay: "Volver a jugar", exit: "Salir"
      },
      zh: {
        prop: "拔出单板 · 开滑", hint: "空格 / 轻触跳跃 · 长按后空翻 · ← → 转向 · Esc 退出", tap: "轻触跳跃 · 长按后空翻",
        kicker: "雪山奇遇", title: "冰川单板大冒险", caught: "被兔兔 Boss 追上啦！",
        guide: ["空格 / 轻触跳跃", "长按抓板空翻 360°", "跟紧向导兔 · 甩开兔兔 Boss"],
        stats: ["得分", "金币", "距离", "后空翻", "最佳"], badge: "新纪录",
        start: "开始冲坡", cancel: "放回雪板", replay: "再滑一局", exit: "收起雪板"
      }
    };
    const css = document.createElement("style");
    css.textContent = `
      #xmas-snowboard-prop {
        position:fixed;right:36px;bottom:var(--crest,8px);z-index:54;width:36px;height:114px;
        padding:0;border:0;appearance:none;background:none;cursor:pointer;overflow:visible;
        transition:opacity .2s,transform .25s ease-out
      }
      [data-season="off"] #xmas-snowboard-prop {display:none}
      #xmas-snowboard-prop.is-riding {opacity:0;pointer-events:none;transform:translateY(-20px) scale(.9)}
      #xmas-snowboard-prop .deck {
        display:block;width:100%;height:100%;overflow:visible;transform:rotate(14deg);
        filter:drop-shadow(1px 3px 3px #03102499);transition:transform .25s cubic-bezier(.2,.8,.3,1.4),filter .2s
      }
      #xmas-snowboard-prop:is(:hover,:focus-visible) .deck {
        transform:translateY(-6px) rotate(9deg);filter:drop-shadow(0 0 5px #ffbf40da)
      }
      #xmas-snowboard-prop .powder {position:absolute;width:220%;left:-92%;bottom:-7%;pointer-events:none;overflow:visible}
      #xmas-snowboard-prop .sheen {animation:deck-glint 6s ease-in-out infinite}
      #xmas-snowboard-prop.is-riding .sheen {animation-play-state:paused}
      @keyframes deck-glint {
        0%,86% {transform:translateY(-25px)}
        100% {transform:translateY(132px)}
      }
      #xmas-ski-tip {
        right:calc(100% + 13px);width:max-content;max-width:calc(100vw - 80px);white-space:normal;
        border-radius:24px;padding:7px 12px;background:#10141cde;backdrop-filter:blur(12px);
        border-color:#e2e8f05c;color:#fff8e3;box-shadow:0 4px 14px #070c16a6
      }
      #xmas-snowboard-prop:is(:hover,:focus-visible,.hinting) #xmas-ski-tip {opacity:1;transform:translateY(-50%)}
      #seasonal-snowdrift-gl.ski-course {background:linear-gradient(#0e121a00 10%,#0e121a66 22%,#0b1222ed 40%,#142844 60%)}
      #seasonal-particles-2d.skiing {pointer-events:auto;touch-action:none;user-select:none}
      #xmas-ski-hud {position:fixed;z-index:55;left:50%;transform:translateX(-50%);background:rgba(15,16,20,.86);border:1px solid rgba(246,197,43,.45);color:#f2efe9;font:700 13px/1.2 var(--mono);font-variant-numeric:tabular-nums;backdrop-filter:blur(14px);box-shadow:0 4px 20px #0003}
      #xmas-ski-hud {top:66px;border-radius:32px;padding:3px 6px 3px 14px}
      #xmas-ski-hud:not([hidden]) {display:flex;align-items:center;gap:10px}
      #xmas-ski-hud span {display:flex;align-items:center;gap:4px;white-space:nowrap}
      #xmas-ski-hud span:first-child {color:#f6c52b}
      #xmas-ski-hud span:nth-child(2) {color:#bae6fd}
      #xmas-ski-hud .record {color:#cbd5e1}
      #xmas-ski-hud b {background:#561422;border:1px solid #ea6a38;border-radius:16px;padding:1px 6px;color:#fde68a}
      #xmas-ski-hud small {position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);width:max-content;max-width:70vw;padding:5px 10px;border-radius:14px;background:#101114dc;color:#e2e8f0;text-align:center;pointer-events:none;transition:opacity .5s}
      #xmas-ski-hud button {background:#ffffff1a;border:0;color:inherit;font:inherit;cursor:pointer;border-radius:24px;padding:0}
      #xmas-ski-hud button {width:30px;height:30px;display:grid;place-items:center}
      #xmas-ski-hud button:hover {background:#ffffff36}
      #xmas-ski-scrim {position:fixed;inset:0;z-index:55;background:rgba(4,7,13,.58);touch-action:none;backdrop-filter:blur(3px)}
      html:has(#xmas-ski-scrim:not([hidden])) {overflow:hidden}
      body:has(#xmas-ski-scrim:not([hidden])) :is(.wallet-iphone-pill,.wallet-swipe-hint) {visibility:hidden}
      body:has(#xmas-ski-scrim:not([hidden])) .topbar {pointer-events:none}
      body:has(#xmas-ski-scrim:not([hidden])) #language-toggle {pointer-events:auto}
      .ski-card {
        position:fixed;z-index:56;top:50%;left:50%;transform:translate(-50%,-50%);
        width:min(392px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto;
        --pad:clamp(16px,5.6vw,24px);padding:var(--pad);border-radius:24px;
        background:radial-gradient(ellipse at top,#60472b4d,transparent 65%),rgba(14,16,22,.92);
        border:1.5px solid rgba(246,197,43,.5);box-shadow:0 24px 80px #0009,inset 0 1px #fff2;
        backdrop-filter:blur(18px);color:#fff7df;font:500 14px/1.35 var(--sans);text-align:center
      }
      .ski-card h2 {margin:9px auto 0;font:700 clamp(22px,6.9vw,29px)/1.11 var(--serif);letter-spacing:-.035em;text-wrap:balance;color:inherit}
      .ski-card .kicker,.ski-card .ribbon,.ski-card .stats span {
        font:700 11px/1.3 var(--mono);text-transform:uppercase;letter-spacing:.1em
      }
      .ski-card .kicker {display:flex;justify-content:center;align-items:center;gap:9px;color:#f6c52b;letter-spacing:.16em}
      .ski-card .kicker::before,.ski-card .kicker::after {content:"";width:21px;height:1px;background:#f6c52b88}
      .ski-card .ribbon:not([hidden]) {
        display:inline-block;border-radius:24px;padding:4px 11px;background:#f6c52b;color:#18140c;margin-top:12px
      }
      #xmas-ski-intro .ribbon {margin:0 0 9px;color:#ffe699;background:#f6c52b18;border:1px solid #f6c52b66}
      .ski-card .showcase {position:relative;isolation:isolate;margin:6px calc(-1 * var(--pad)) 12px;padding:8% 4%}
      .ski-card .range {position:absolute;inset:0;width:100%;height:100%;z-index:-1}
      .ski-card .board {position:relative;transform:rotate(-8deg);filter:drop-shadow(0 8px 7px #000b)}
      .ski-card .board img {display:block;width:100%;height:auto;filter:none}
      .ski-card .base {position:relative;backface-visibility:hidden}
      .ski-card .base::after {
        content:"";position:absolute;inset:0;mask:var(--base) center/contain no-repeat;
        background:linear-gradient(115deg,transparent 43%,#fff6 49%,#fff1 50%,#fff4 51%,transparent 56%) 100% 0/260% 100%;
        animation:ski-shine 5s 650ms ease-in-out infinite
      }
      @keyframes ski-shine {0% {background-position:100% 0} 25%,100% {background-position:0 0}}
      #xmas-ski-intro .front {position:absolute;inset:0;width:100%;height:100%;backface-visibility:hidden;transform:rotateX(180deg);animation:ski-front .75s ease-in-out}
      #xmas-ski-intro .base {animation:ski-flip .75s ease-in-out}
      @keyframes ski-front {from {transform:perspective(520px) rotateX(0)} to {transform:perspective(520px) rotateX(180deg)}}
      @keyframes ski-flip {from {transform:perspective(520px) rotateX(-180deg)} to {transform:perspective(520px) rotateX(0)}}
      #xmas-ski-summary .board {width:76%;margin:0 auto 20px;transform:rotate(-5deg)}
      .ski-card .guide {list-style:none;padding:0;margin:0;text-align:left}
      .ski-card .guide li {display:flex;align-items:center;gap:12px;padding:10px 5px;border-top:1px solid #fff2}
      .ski-card .guide svg {flex:none;color:#f6c52b}
      .ski-card .stats {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:18px;font-variant-numeric:tabular-nums}
      .ski-card .stats div {padding:10px 0;background:#ffffff09;border:1px solid #fff1;border-radius:12px}
      .ski-card .stats span {color:#cec9bd;letter-spacing:.05em}
      .ski-card .stats strong {display:block;font:700 23px/1.3 var(--mono)}
      .ski-card .stats div:last-child {grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:8px 16px;background:#f6c52b12;border-color:#f6c52b38}
      .ski-card .stats div:last-child :is(span,strong) {color:#ffdb66}
      .ski-card .stats div:last-child strong {font-size:17px}
      .ski-card .actions {display:flex;gap:10px;margin-top:16px}
      .ski-card button {appearance:none;cursor:pointer;font:650 14px/1.2 var(--sans);padding:0 10px;min-height:46px;border:1px solid #fff3;border-radius:14px;color:inherit;background:#ffffff08}
      .ski-card .primary {flex:1;color:#17130c;border-color:#ffdb66;background:linear-gradient(#ffda62,#f6bd21);box-shadow:0 4px 14px #f6c52b1c}
      .ski-card .secondary {width:39%}
      .ski-card .dismiss {position:absolute;right:8px;top:8px;min-height:36px;width:36px;border:0;border-radius:50%;background:none;color:#ece5d4}
      .ski-card button:hover {background-color:#fff2;filter:brightness(1.12)}
      .ski-card button:focus-visible {outline:2px solid #fff3c4;outline-offset:3px}
      @media (max-width:360px) {
        .ski-card .guide {font-size:13px}
        .ski-card .stats span {font-size:10px}
        .ski-card button {font-size:13px;padding:0 6px}
      }
      @media(max-width:768px) {
        #xmas-snowboard-prop {right:14px;width:28px;height:88px}
        #wallet-iphone-pill.is-visible ~ #xmas-snowboard-prop {bottom:max(var(--crest,8px),calc(74px + env(safe-area-inset-bottom,0px)))}
        #xmas-ski-hud {top:64px;left:12px;transform:none;max-width:calc(100vw - 84px);padding:3px 5px 3px 9px;font-size:11px}
        #xmas-ski-hud:not([hidden]) {gap:5px;flex-wrap:wrap;justify-content:center;border-radius:17px}
        #xmas-ski-hud .record {display:none}
        #xmas-ski-hud small {left:0;transform:none;max-width:calc(100vw - 84px)}
        #xmas-ski-hud b {padding:1px 3px}
        #xmas-ski-hud span {gap:2px}
      }
    `;
    document.head.appendChild(css);
    function mount(tag, id, markup) {
      const node = document.createElement(tag);
      node.id = "xmas-ski-" + id;
      node.innerHTML = markup;
      document.body.appendChild(node);
      return node;
    }
    const prop = document.createElement("button");
    prop.id = "xmas-snowboard-prop";
    prop.type = "button";
    prop.innerHTML = `
      <svg class="deck" viewBox="0 0 36 114" aria-hidden="true">
        <defs>
          <path id="board-cut" d="M18 1Q33 1 33 15C33 31 29 42 29 57S33 83 33 99Q33 113 18 113T3 99C3 83 7 72 7 57S3 31 3 15Q3 1 18 1Z"/>
          <clipPath id="board-mask"><use href="#board-cut"/></clipPath>
          <linearGradient id="board-edge">
            <stop stop-color="#ffb443"/><stop offset=".28" stop-color="#fffad6"/>
            <stop offset=".7" stop-color="#E2E8F0"/><stop offset="1" stop-color="#7DD3FC"/>
          </linearGradient>
          <linearGradient id="board-gold" x2="1" y2=".3">
            <stop stop-color="#ffef8c"/><stop offset=".4" stop-color="#FACC15"/><stop offset="1" stop-color="#F6C52B"/>
          </linearGradient>
          <linearGradient id="board-strap" x2="0" y2="1">
            <stop stop-color="#586273"/><stop offset=".4" stop-color="#252c38"/><stop offset="1" stop-color="#080b12"/>
          </linearGradient>
          <g id="board-binding" stroke-linejoin="round">
            <rect x="-11" y="-6" width="25" height="16" rx="6" fill="#471b0499"/>
            <rect x="-12" y="-7" width="24" height="14" rx="5" fill="#10131c" stroke="#697280"/>
            <path fill="#363f50" d="M-8-5H7Q14 0 7 5H-8Z"/>
            <path d="M-8-6Q-16-1-9 6L-13 4Q-18-3-12-10L-8-9Z" fill="url(#board-strap)" stroke="#060910"/>
            <path d="M-13-5L-12-8L-9-7" fill="none" stroke="#b3c3ce"/>
            <path d="M-6-8L0-7L-2 7H-7ZM6-6H9L8 6H4Z" fill="url(#board-strap)" stroke="#060910" stroke-width="1.5"/>
            <path d="M-6-6L-1-5M6-4H9" stroke="#8d97a5"/>
            <path d="M-5 4H-2M5 3H8" stroke="#dce9f4" stroke-width="2"/>
          </g>
        </defs>
        <g id="board-face">
        <use href="#board-cut" x="1" y="1" stroke="#275377" stroke-width="2"/>
        <g clip-path="url(#board-mask)">
          <use href="#board-cut" fill="url(#board-gold)"/>
          <circle cx="23" cy="14" r="7" fill="#EA6A38"/>
          <path d="M1 25L13 10L21 22L26 16L35 28V36L0 32ZM0 64L36 42V56L0 78ZM0 101L36 81V116H0Z" fill="#141821"/>
          <path d="M7 19L13 10L19 19L14 16L12 18L12 15ZM5 70L31 54V57L5 73Z" fill="#fffde8"/>
          <path d="M4 57L32 40V44L4 61ZM4 73L32 56V62L4 79ZM1 91L34 72V78L1 97Z" fill="#EA6A38"/>
          <path d="M4 49L29 34M9 99L31 86" stroke="#fff2ba" stroke-width="1.4"/>
          <path d="M3 9L8 51L10 9Z" fill="#fff5"/>
          <path class="sheen" d="M0 6L36-8V6L0 20Z" fill="#fff9"/>
        </g>
        <use href="#board-cut" fill="none" stroke="url(#board-edge)" stroke-width="2"/>
        <use href="#board-binding" transform="translate(18 34) rotate(-17)"/>
        <use href="#board-binding" transform="translate(18 80) rotate(15)"/>
        </g>
      </svg>
      <svg class="powder" viewBox="0 0 80 26" aria-hidden="true">
        <defs>
          <linearGradient id="powder-blue" x2=".1" y2="1">
            <stop stop-color="#fff"/><stop offset=".5" stop-color="#e0f5ff"/>
            <stop offset="1" stop-color="#86b7db" stop-opacity=".25"/>
          </linearGradient>
        </defs>
        <ellipse cx="39" cy="21" rx="39" ry="6" fill="#153c6238"/>
        <path fill="url(#powder-blue)" d="M-8 25Q4 19 14 19Q24 7 33 5Q42 3 48 9Q59 0 69 16Q78 18 87 25Q40 33-8 25Z"/>
        <path fill="url(#powder-blue)" d="M0 21Q5 15 14 16Q20 5 28 10Q33 3 41 9Q47 12 52 6Q62 2 66 14Q73 13 80 21Q41 29 0 21Z"/>
        <path fill="#fff" d="M11 18Q19 7 28 10Q34 0 44 7L33 9L28 14Q22 11 11 18ZM41 15Q49 14 52 6Q62 2 66 14Q58 7 54 11Z"/>
        <path fill="#c1e2fb" d="M22 21Q36 11 48 17Q57 12 70 21Q56 18 45 22Z"/>
        <g fill="#fff"><circle cx="23" cy="6" r="1.5"/><circle cx="16" cy="10" r=".8"/><circle cx="59" cy="2" r="1"/></g>
      </svg><span id="xmas-ski-tip"></span>`;
    document.body.appendChild(prop);
    const icon = shape => `<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${shape}</svg>`;
    const hud = mount("div", "hud", `
      <span>${icon('<circle cx="8" cy="8" r="7" stroke="#fff3c4" stroke-width="1.6"/><circle cx="6" cy="5" r="2" fill="#fff3c4"/>')}<strong></strong></span>
      <span>${icon('<path d="M0 14L6 3l3 5 2-3 5 9z"/>')}<strong></strong></span>
      <span>${icon('<path d="M8 0l2 5.4 6 .5-4.5 3.8 1.4 6L8 12.4 3 15.7l1.5-6L0 6l6-.6z"/>')}<strong></strong></span>
      <b hidden></b><span class="record"></span>
      <button>${icon('<path fill="none" stroke="currentColor" stroke-width="1.8" d="M2 2v5h5M2 7a6 6 0 1 1 1 5"/>')}</button>
      <button>${icon('<path fill="none" stroke="currentColor" stroke-width="2" d="M3 3l10 10M13 3L3 13"/>')}</button><small></small>`);
    // One outline master for both close-ups and the rider. Path lettering keeps
    // the cut-outs and spacing identical across fonts, languages and canvas.
    const baseArt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 132" width="640" height="132">
      <title>BORN TO BE WILD</title>
      <defs>
        <path id="cut" d="M5 66Q5 5 68 5C145 5 191 16 320 16S495 5 572 5Q635 5 635 66T572 127C495 127 449 116 320 116S145 127 68 127Q5 127 5 66Z"/>
        <clipPath id="trim"><use href="#cut"/></clipPath>
        <linearGradient id="steel" x2=".38" y2="1">
          <stop stop-color="#fff3c4"/><stop offset=".26" stop-color="#8797a6"/>
          <stop offset=".49" stop-color="white"/><stop offset=".72" stop-color="#61768d"/><stop offset="1" stop-color="#c1eaff"/>
        </linearGradient>
        <g id="racing" transform="scale(.84 1)">
          <path fill="#38BDF8" d="M29 132L85 0H98L42 132Z"/>
          <path fill="#EA6A38" d="M47 132L103 0H127L71 132Z"/>
          <path fill="#F6C52B" d="M76 132L132 0H141L85 132Z"/>
          <path fill="#FFF3C4" d="M23 132L79 0H82L26 132Z"/>
        </g>
        <path id="B" d="M0 0H31L40 9V28L34 34L41 41V63L32 72H0ZM14 12V29H23L26 26V15L23 12ZM14 41V60H24L27 57V44L24 41Z"/>
        <path id="O" d="M9 0H32L41 9V63L32 72H9L0 63V9ZM17 12L14 15V57L17 60H24L27 57V15L24 12Z"/>
      </defs>
      <use href="#cut" y="2" stroke="#476078" stroke-width="6"/>
      <g clip-path="url(#trim)">
        <use href="#cut" fill="#11141B"/>
        <use href="#racing"/><use href="#racing" transform="rotate(180 320 66)"/>
        <path d="M152 19Q320 30 489 19M151 113Q320 102 488 113" fill="none" stroke="#f6c52b" stroke-width="2"/>
        <path fill="#FFF3C4" d="M12 78L32 43L41 60L48 52L54 68L47 63L40 73L32 56L23 78ZM589 68L606 64L616 43L615 64L630 68L613 71L604 91L605 71Z"/>
        <g transform="translate(132 30) skewX(-10) scale(.90 1)" fill-rule="evenodd" fill="#FFF3C4">
          <use href="#B"/><use href="#O" x="47"/>
          <path transform="translate(94)" d="M0 0H32L41 9V36L33 44L44 72H28L19 46H14V72H0ZM14 12V34H24L27 31V15L24 12Z"/>
          <path transform="translate(144)" d="M0 0H14L30 39V0H43V72H29L13 33V72H0Z"/>
          <g transform="translate(199 2) scale(.45)" fill="#F6C52B">
            <path d="M0 0H41V13H28V72H13V13H0ZM48 80H88V93H63V109H84V122H63V139H88V152H48Z"/>
            <use href="#O" x="47"/><use href="#B" y="80"/>
          </g>
          <g transform="translate(251)" fill="#F6C52B">
            <path d="M0 0H15L20 47L27 0H40L47 47L52 0H67L56 72H40L33 34L27 72H11ZM73 0H88V72H73ZM96 0H111V59H133V72H96Z"/>
            <path d="M139 0H170L181 11V61L170 72H139ZM154 13V59H162L166 55V17L162 13Z"/>
          </g>
          <path d="M-1 35H42M46 35H89M93 35H111M391 35H433" stroke="#11141B" stroke-width="3"/>
        </g>
      </g>
      <use href="#cut" fill="none" stroke="url(#steel)" stroke-width="5"/>
    </svg>`;
    const baseURL = "data:image/svg+xml," + encodeURIComponent(baseArt);
    const board = `<div class="board">
      <div class="base"><img lang="en" src="${baseURL}" width="640" height="132" alt="BORN TO BE WILD"></div>
    </div>`;
    const scrim = mount("div", "scrim", "");
    const actions = `<div class="actions"><button class="primary"></button><button class="secondary"></button></div>`;
    const intro = mount("section", "intro", `
      <button class="dismiss">✕</button><div class="kicker"></div><h2></h2>
      <div class="showcase">
        <svg class="range" viewBox="0 0 390 148" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="ski-dusk" x2="0" y2="1">
              <stop stop-color="#e4ab57" stop-opacity=".38"/><stop offset="1" stop-color="#a8dfff" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <circle cx="106" cy="60" r="34" fill="#ea6a38" opacity=".8"/>
          <path fill="url(#ski-dusk)" d="M0 68L54 32L77 52L121 39L149 62L208 14L242 46L272 36L317 80L358 47L390 58V148H0Z"/>
          <path d="M0 68L54 32L77 52L121 39L149 62L208 14L242 46L272 36L317 80L358 47L390 58M4 108L70 63L130 95L183 74L243 100L321 59L390 103" fill="none" stroke="#ffdfa0" opacity=".46"/>
          <path fill="#ffe4a5" opacity=".7" d="M173 43L208 14L232 37L210 26L212 35L202 27ZM23 53L54 32L70 46L55 40L48 46L49 41Z"/>
          <path stroke="#fff3c4" d="M148 14v10m-5-5h10M309 103v12m-6-6h12M342 15v6m-3-3h6M58 17h2M265 17h2M253 114h2M278 124h2"/>
        </svg>
        ${board}
      </div>
      <div class="ribbon" hidden></div>
      <ul class="guide">${[
        "M4 20h16M12 16V3m-6 6 6-6 6 6",
        "M20 10a8 8 0 1 1-3-5M20 3v7h-7",
        "M3 17l8-12 4 6 2-3 5 9H3Zm5-7 3 2 3-2"
      ].map(d => `<li><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg><span></span></li>`).join("")}</ul>
      ${actions}`);
    intro.querySelector(".board").insertAdjacentHTML("afterbegin", `
      <svg class="front" viewBox="0 0 114 36" preserveAspectRatio="none" aria-hidden="true">
        <use href="#board-face" transform="translate(114 0) rotate(90)"/>
      </svg>`);
    const summary = mount("section", "summary", `
      ${board}<h2></h2><div class="ribbon" hidden></div>
      <div class="stats">${"<div><span></span><strong></strong></div>".repeat(5)}</div>
      ${actions}`);
    const riderBase = summary.querySelector(".base img");
    const language = document.getElementById("language-toggle");
    for (const panel of [intro, summary]) {
      panel.className = "ski-card";
      panel.style.setProperty("--base", `url("${baseURL}")`);
      panel.setAttribute("role", "dialog");
      panel.querySelector("h2").id = panel.id + "-title";
      panel.setAttribute("aria-labelledby", panel.id + "-title");
      panel.querySelector(".primary").onclick = start;
      panel.querySelector(".secondary").onclick = exit;
    }
    hud.hidden = scrim.hidden = intro.hidden = summary.hidden = true;
    const metrics = hud.querySelectorAll("strong"), badge = hud.querySelector("b");
    const hint = hud.querySelector("small"), record = hud.querySelector(".record");
    const keys = new Set();
    let run = null, best = 0, preview = enabled && skiPreview;
    try { best = Number(localStorage.getItem(bestKey)) || 0; } catch (_) {}

    function label(node, text) {
      node.setAttribute("aria-label", text);
    }
    function translate() {
      const t = copy[document.documentElement.lang.slice(0, 2)] || copy.en;
      prop.lastElementChild.textContent = t.prop;
      label(prop, t.prop);
      hint.textContent = W <= 768 ? t.tap : t.hint;
      metrics.forEach((node, i) => node.parentNode.title = t.stats[[1, 2, 0][i]]);
      record.textContent = t.stats[4].toUpperCase() + " " + best;
      hud.querySelectorAll("button").forEach((node, i) => {
        node.title = i ? t.exit : t.replay;
        label(node, node.title);
      });
      label(intro.querySelector(".dismiss"), t.cancel);
      intro.querySelector(".kicker").textContent = t.kicker;
      intro.querySelector("h2").textContent = t.title;
      intro.querySelectorAll("li span").forEach((node, i) => node.textContent = t.guide[i]);
      intro.querySelector(".ribbon").hidden = best <= 0;
      intro.querySelector(".ribbon").textContent = record.textContent;
      intro.querySelector(".primary").textContent = t.start;
      intro.querySelector(".secondary").textContent = t.cancel;
      summary.querySelector("h2").textContent = t.caught;
      summary.querySelector(".ribbon").textContent = t.badge.toUpperCase();
      summary.querySelectorAll(".stats span").forEach((node, i) => node.textContent = t.stats[i]);
      summary.querySelector(".primary").textContent = t.replay;
      summary.querySelector(".secondary").textContent = t.exit;
    }
    translate();
    new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    window.addEventListener("resize", translate);

    function saveBest() {
      if (!run || run.score <= best) return;
      best = run.score;
      try { localStorage.setItem(bestKey, String(best)); } catch (_) {}
    }
    // Measure the tail in layout coordinates so lifting the deck never moves the puff.
    const tailX = () => prop.offsetLeft + prop.offsetWidth * .18;
    function powderPuff() {
      const x = tailX(), y = prop.offsetTop + prop.offsetHeight;
      for (let i = 0; i < 14; i++) {
        puffs.push({
          x: x + Math.random() * 22 - 11, y: y - 5,
          vx: (Math.random() - .5) * 4, vy: -1 - Math.random() * 2.5,
          r: 2 + Math.random() * 4, life: .75
        });
      }
    }
    function showPanel(panel) {
      intro.hidden = panel !== intro;
      summary.hidden = panel !== summary;
      scrim.hidden = !panel;
      if (panel) panel.querySelector(".primary").focus({ preventScroll: true });
    }
    function pluck() {
      setShovelMode(false);
      powderPuff();
      prop.classList.remove("hinting");
      prop.classList.add("is-riding");
      prop.disabled = true;
    }
    function openIntro() {
      if (!enabled || run) return;
      pluck();
      showPanel(intro);
    }
    function exit() {
      saveBest();
      keys.clear();
      run = null;
      hud.hidden = true;
      showPanel(null);
      driftGlCanvas.classList.remove("ski-course");
      partCanvas.classList.remove("skiing");
      prop.disabled = false;
      prop.classList.remove("is-riding");
      if (enabled) {
        plantBoard();
        powderPuff();
        prop.focus({ preventScroll: true });
      }
      translate();
    }
    function finish() {
      saveBest();
      keys.clear();
      run.over = true;
      partCanvas.classList.remove("skiing");
      hud.hidden = true;
      translate();
      summary.querySelector(".ribbon").hidden = !(run.score > 0 && run.score >= best);
      const values = [run.score, run.coins, distance(), run.flips, best];
      summary.querySelectorAll("strong").forEach((node, i) => node.textContent = values[i]);
      showPanel(summary);
    }
    function start() {
      if (!enabled) return;
      if (!prop.disabled) pluck();
      saveBest();
      keys.clear();
      showPanel(null);
      run = {
        last: performance.now(), age: 0, x: 0, lane: .34, speed: 285,
        y: surface(0), vy: 0, angle: 0, spin: 0, air: false, grace: 0, buffer: 0,
        score: 0, coins: 0, flips: 0, combo: 1, boost: 0, stumble: 0, danger: 0,
        stride: 0, pounce: 0, wave: 0, caught: false, items: [], next: 0, particles: [], scarf: [], over: false
      };
      driftGlCanvas.classList.add("ski-course");
      partCanvas.classList.add("skiing");
      hud.hidden = false;
      translate();
      updateHud();
    }
    // Pointer language changes should leave Space / Enter ready to ride.
    language?.addEventListener("click", e => {
      if (e.detail && !scrim.hidden) {
        (intro.hidden ? summary : intro).querySelector(".primary").focus({ preventScroll: true });
      }
    });
    prop.onclick = openIntro;
    intro.querySelector(".dismiss").onclick = scrim.onclick = exit;
    const [restart, close] = hud.querySelectorAll("button");
    restart.onclick = start;
    close.onclick = exit;
    const distance = () => Math.floor(run.x / 10) + "m";
    function updateHud() {
      [run.coins, distance(), run.score].forEach((value, i) => {
        if (metrics[i].textContent !== String(value)) metrics[i].textContent = value;
      });
      badge.hidden = run.combo < 2;
      if (badge.textContent !== "×" + run.combo) badge.textContent = "×" + run.combo;
      hint.style.opacity = run.age < 5 ? "1" : "0";
    }

    const jumps = ["Space", "ArrowUp", "KeyW", "pointer"];
    function press(code) {
      keys.add(code);
      if (!jumps.includes(code)) return;
      if (run.stumble > 0) run.stumble = Math.max(0, run.stumble - .35);
      else run.buffer = .14;
    }
    window.addEventListener("keydown", e => {
      if ((!run && intro.hidden) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        e.preventDefault();
        exit();
        return;
      }
      if (!scrim.hidden) {
        const panel = intro.hidden ? summary : intro;
        if (e.key === "Tab") {
          const stops = [...panel.querySelectorAll("button"), language].filter(Boolean);
          const next = stops.indexOf(e.target) + (e.shiftKey ? -1 : 1);
          e.preventDefault();
          stops[(next + stops.length) % stops.length].focus({ preventScroll: true });
        } else if (e.code === "Space" || e.key === "Enter") {
          if (e.target === language || e.target.closest(".secondary,.dismiss")) return;
          e.preventDefault();
          if (!e.repeat) start();
        }
        return;
      }
      if (!jumps.includes(e.code) && !["ArrowLeft", "KeyA", "ArrowRight", "KeyD"].includes(e.code)) return;
      e.preventDefault();
      if (!e.repeat) press(e.code);
    });
    window.addEventListener("keyup", e => keys.delete(e.code));
    window.addEventListener("blur", () => keys.clear());
    partCanvas.addEventListener("pointerdown", e => {
      if (!run || run.over || !e.isPrimary || e.button !== 0) return;
      partCanvas.setPointerCapture(e.pointerId);
      press("pointer");
    });
    partCanvas.addEventListener("lostpointercapture", () => keys.delete("pointer"));

    function tone(from, to, length) {
      if (snowAudioPlaying !== true || !snowAudioCtx || snowAudioCtx.state !== "running") return;
      const ctx = snowAudioCtx, now = ctx.currentTime;
      const oscillator = ctx.createOscillator(), gain = ctx.createGain();
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(to, now + length);
      gain.gain.setValueAtTime(.035, now);
      gain.gain.exponentialRampToValueAtTime(.0001, now + length);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start();
      oscillator.stop(now + length);
    }

    // World units keep airtime and reaction windows independent of viewport width.
    const tau = 2 * Math.PI, period = 1010, lip = 260;
    const scaleX = () => Math.min(1, Math.max(.595, W / 760));
    const scaleY = () => Math.min(W <= 768 ? .8 : 1, H / 540);
    const screenX = x => W * run.lane + (x - run.x) * scaleX();
    const screenY = y => H * .51 + y * scaleY();
    const height = x => screenY(surface(run.x + (x - W * run.lane) / scaleX()));
    function surface(x) {
      const d = x - lip - period * Math.round((x - lip) / period);
      const hill = 21 * Math.sin(x / 119 - 1.5) + 12 * Math.cos(x / 83) + 8 * Math.sin(x / 257);
      const ramp = d < -156 || d > 26 ? 0 : d < 0 ? (1 + d / 156) ** 1.45 : 1 - d / 26;
      return hill - 54 * ramp;
    }
    function slope(x) {
      return Math.atan((surface(x) - surface(x - 5)) * scaleY() / (5 * scaleX()));
    }
    const rockOffsets = [340, 406, 335, 365, 450];
    function populate(r) {
      while (r.next < r.x + W / scaleX() + 200) {
        const base = r.next, ramp = base + lip;
        const rock = ramp + rockOffsets[base / period % rockOffsets.length];
        function ribbon(x, count) {
          for (let i = 0; i < count; i++, x += 38) {
            r.items.push({ x, y: surface(x) - 23, kind: "coin" });
          }
        }
        ribbon(base + 32, 5);
        r.items.push({ x: ramp, kind: "ramp" });
        for (let i = 1; i <= 6; i++) {
          const t = i * .128;
          r.items.push({ x: ramp + t * 296, y: surface(ramp) - 20 - 330 * t + 500 * t * t, kind: "coin" });
        }
        r.items.push({ x: rock, y: surface(rock), kind: "rock" });
        ribbon(rock + 105, 6);
        r.next += period;
      }
      while (r.items.length && screenX(r.items[0].x) < -90) r.items.shift();
    }
    function spray(count, glitter = false, x = run.x, y = run.y) {
      const r = run;
      for (let i = 0; i < count; i++) {
        r.particles.push({
          x: x - (glitter ? 0 : 14), y: y - (glitter ? 18 : 2),
          vx: Math.random() * 160 - (glitter ? -65 : 115), vy: -Math.random() * (count > 1 ? 188 : 86),
          size: 1.5 + Math.random() * 3, life: .25 + Math.random() * .32, glitter
        });
      }
    }
    function bonus(points) {
      const r = run;
      r.score += points;
      r.particles.push({ x: r.x, y: r.y - 46, vx: r.speed * .56, vy: -59, life: .59, text: "+" + points });
      spray(9, true);
      tone(points === 50 ? 660 : 988, 1568, .13);
    }
    function jump(r, passive) {
      r.air = true;
      r.angle = 0;
      r.grace = passive ? .12 : 0;
      r.buffer = r.spin = 0;
      r.vy = passive ? -330 : -460;
      spray(12);
      tone(220, 700, .18);
    }
    function stumble(r) {
      r.caught = r.danger > .44;
      r.danger = r.caught ? 1.5 : .86;
      r.stumble = .95;
      r.speed = 88;
      r.combo = 1;
      r.boost = r.buffer = 0;
      spray(27);
      tone(164, 36, .26);
    }
    function advance(r, dt) {
      r.age += dt;
      const trim = Number(keys.has("ArrowRight") || keys.has("KeyD")) -
        Number(keys.has("ArrowLeft") || keys.has("KeyA"));
      r.lane = Math.min(.42, Math.max(.18, r.lane + trim * dt * .18));
      r.boost = Math.max(0, r.boost - dt);
      r.stumble = Math.max(0, r.stumble - dt);
      const target = (r.stumble || r.caught) ? 94 : (r.boost ? 382 : 285) + trim * 32;
      r.speed += (target - r.speed) * dt * 3;
      const oldX = r.x;
      r.x += r.speed * dt;
      const ground = surface(r.x);
      const atLip = Math.floor((r.x - lip) / period) !== Math.floor((oldX - lip) / period);
      if (!r.air) {
        r.angle = slope(r.x);
        r.y = ground;
        if (atLip && !r.stumble) {
          r.y = surface(lip + period * Math.round((r.x - lip) / period));
          jump(r, !r.buffer);
        } else if (Math.random() < dt * 65) spray(1);
      }
      if (r.buffer > 0 && (!r.air || r.grace > 0) && !r.stumble && !r.caught) jump(r, false);
      r.grace = Math.max(0, r.grace - dt);
      r.buffer = Math.max(0, r.buffer - dt);
      if (r.air) {
        r.vy += 1000 * dt;
        r.y += r.vy * dt;
        // One rotation per hold, with a generous upright landing window.
        if (jumps.some(key => keys.has(key))) {
          r.spin = Math.min(tau, r.spin + (10.3 - trim * 1.25) * dt);
          r.angle = -r.spin;
        } else {
          r.angle += (Math.round(r.angle / tau) * tau - r.angle) * dt * 10;
          if (r.spin > 0) r.spin = Math.abs(r.angle);
        }
        if (r.y >= ground && r.vy > 0) {
          r.air = false;
          r.y = ground;
          r.vy = 0;
          spray(22);
          if (Math.cos(r.angle - slope(r.x)) < .35) stumble(r);
          else if (r.spin >= tau - .001) {
            r.flips++;
            r.combo = Math.min(5, r.combo + 1);
            r.boost = 1.35;
            r.danger = Math.max(0, r.danger - .22);
            bonus(50);
          }
          r.angle = slope(r.x);
        }
      }

      if (!r.stumble && !r.caught) {
        r.danger = Math.max(0, r.danger - .036 * dt);
        for (const item of r.items) {
          if (item.used || Math.abs(item.x - r.x) > 20) continue;
          if (item.kind === "coin" && Math.hypot(item.x - r.x, item.y - r.y + 17) < 21) {
            item.used = true;
            r.coins++;
            r.speed += 5;
            r.danger = Math.max(0, r.danger - .009);
            bonus(10 * r.combo);
          } else if (item.kind === "rock" && r.y > item.y - 37) {
            item.used = true;
            stumble(r);
            break;
          }
        }
      }
      r.wave += (r.danger - r.wave) * dt * 4;
      if (!r.caught) r.stride += dt * (1.38 + .48 * r.wave);
      if (r.caught) {
        r.pounce += dt;
        if (r.pounce >= .55 && r.pounce - dt < .55) {
          spray(48);
          spray(18, true);
        }
        if (r.pounce >= .78) finish();
      }

      for (let i = r.particles.length - 1; i >= 0; i--) {
        const p = r.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (!p.text) p.vy += dt * 420;
        if ((p.life -= dt) <= 0) r.particles.splice(i, 1);
      }
      // Damped scarf links follow the preceding segment in the skier's frame.
      for (let i = 0; i < 9; i++) {
        const link = r.scarf[i] || (r.scarf[i] = { y: 0, v: 0 });
        const wind = Math.sin(r.age * 14 - i * .64) * 2 + r.vy * (r.air ? -.012 : 0);
        const targetY = (i ? r.scarf[i - 1].y : 0) * .84 + wind;
        link.v += ((targetY - link.y) * 930 - 42 * link.v) * dt;
        link.y += link.v * dt;
      }
    }

    let bankWidth, tailBin, lastCrest, hinted = skiPreview === "play";
    function plantBoard() {
      // Only remeasure the fixed prop on a viewport change, never per snowflake.
      if (bankWidth !== W) {
        bankWidth = W;
        tailBin = Math.max(0, Math.min(BINS - 1, Math.round(tailX() / W * (BINS - 1))));
      }
      const crest = Math.max(frontBank[tailBin], midBank[tailBin]) * 1.08;
      const bottom = Math.max(8, Math.min(H * .34, Math.round(crest)));
      if (bottom !== lastCrest) {
        prop.style.setProperty("--crest", bottom + "px");
        lastCrest = bottom;
      }
    }
    function sync(peak) {
      if (!enabled) {
        if (run || !intro.hidden) exit();
        prop.classList.remove("hinting");
        return;
      }
      if (!run && intro.hidden && W && H) {
        plantBoard();
        if (preview === "play" || preview === "intro") {
          if (preview === "play") start();
          else openIntro();
          preview = null;
        } else if (!hinted && !shovelMode && !shovelClearAnim &&
            (skiPreview === "1" || (peak >= H * .50 && freezeProgress >= .15))) {
          hinted = true;
          prop.classList.add("hinting");
          setTimeout(() => prop.classList.remove("hinting"), 3500);
        }
      }
      if (!run || run.over) return;
      const now = performance.now();
      let elapsed = Math.min(.08, (now - run.last) / 1000);
      run.last = now;
      populate(run);
      while (elapsed > 0 && !run.over) {
        const step = Math.min(elapsed, 1 / 120);
        advance(run, step);
        elapsed -= step;
      }
      if (!run.over) updateHud();
    }

    function line(points, color, width) {
      c.beginPath();
      for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
    function disk(x, y, radius, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, radius, 0, tau);
      c.fill();
    }
    function star(x, y, size, color) {
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const radius = i % 2 ? size * .34 : size;
        c.lineTo(x + radius * Math.cos(i * tau / 8), y + radius * Math.sin(i * tau / 8));
      }
      c.fill();
    }
    function skier(r) {
      const x = screenX(r.x), y = screenY(r.y);
      const tuck = r.air && r.spin > .2 && r.spin < tau - .2;
      c.save();
      c.translate(x, screenY(surface(r.x)));
      c.scale(1, .16);
      disk(0, 0, 19, "#1138584d");
      c.restore();
      c.save();
      const size = W <= 768 ? .8 : 1;
      c.translate(x, y - 15 * size);
      const pitch = r.air && !r.spin ? Math.atan2(r.vy, r.speed) * .45 : r.angle;
      const rotation = pitch - (r.caught ? Math.min(1, r.pounce / .68) * (tau + 1.24) : r.stumble * tau);
      c.rotate(rotation);
      c.scale(size, size);
      c.translate(0, 15);
      if (r.boost) {
        c.shadowColor = gold;
        c.shadowBlur = 9;
      }
      const grab = tuck ? Math.sin(r.spin / 2) : 0;
      // Roll the underside into view through inversion and on the final pounce.
      const reveal = Math.max(-Math.cos(rotation), r.caught ? Math.min(1, (r.pounce - .46) * 7) : 0);
      if (reveal > .55 && riderBase.naturalWidth) {
        c.save();
        c.rotate(Math.PI);
        c.drawImage(riderBase, -26, -9 * reveal, 52, 11 * reveal);
        c.restore();
        c.translate(0, -1);
      } else {
        const deck = [-23, -4, -20, -1, -15, 0, 15, 0, 20, -1, 23, -4];
        line(deck, "#183957", 5);
        line(deck, "#38BDF8", 3.6);
        c.translate(0, -1);
        line(deck, snow, 2);
      }
      c.shadowBlur = 0;
      const hip = -15 + grab * 4;
      for (const side of [-1, 1]) {
        const leg = [-2, hip, side * (10 + grab * 3) + 2, -10 - grab * 3, side * 9, -3];
        line(leg, "#99b7ce", 7.4);
        line(leg, "#12151C", 5.8);
        line([side * 9 - 2, -3, side * 9 + 3, -3], ink, 4);
      }
      c.translate(grab * 3, hip);
      let sx = 0, sy = -11;
      r.scarf.forEach((link, i) => {
        const nx = sx - (r.boost ? 5 : 3.6), ny = -11 + link.y;
        line([sx, sy, nx, ny], i === 8 || r.boost ? gold : "#e11235", 3.6 - i * .14);
        sx = nx;
        sy = ny;
      });
      const yellow = "#FACC15";
      line([-1, -8, -10, -4, -16, -6], "#EAB308", 5);
      disk(-17, -6, 2.5, ink);
      line([-2, -2, 1, -10], "#9f5e05", 15);
      line([-2, -3, 1, -10], yellow, 14);
      line([-7, -13, 1, -11], "#EAB308", 8);
      line([-6, -15, 0, -13], "#ffeb80", 2);
      line([2, -9, 1, 1], "#a57409", 1);
      const glove = [16 - grab * 3, -7 + grab * 17];
      const arm = [4, -9, 10, -4 + grab * 3, ...glove];
      line(arm, "#b4760d", 6.5);
      line(arm, yellow, 5);
      disk(...glove, 3, ink);
      disk(4, -18, 7.6, "#b8d5ec");
      disk(4, -18, 6.8, "#171e29");
      line([1, -18, 11, -19], "#07101e", 6);
      line([4, -18, 11, -19], "#38BDF8", 4);
      line([6, -19, 9, -19.5], "#e3fcff", 1.4);
      c.restore();
    }
    function drawItem(item) {
      if (item.used) return;
      const x = screenX(item.x);
      if (x < -30 || x > W + 170) return;
      if (item.kind === "ramp") {
        const edge = [];
        for (let i = -132; i <= 0; i += 4) edge.push(screenX(item.x + i), screenY(surface(item.x + i)));
        line(edge, "#1089c1", 6);
        line(edge, "#79e4ff", 4);
        line(edge.slice(-22), snow, 2);
        return;
      }
      c.save();
      c.translate(x, screenY(item.y));
      const size = W <= 768 ? .8 : 1;
      c.scale(size, size);
      if (item.kind === "rock") {
        for (const [dx, dy] of [[-6, -44], [10, -30]]) {
          c.beginPath();
          c.moveTo(dx - 15, 3);
          c.lineTo(dx, dy);
          c.lineTo(dx + 14, 2);
          c.closePath();
          c.fillStyle = "#1497da";
          c.fill();
          c.strokeStyle = snow;
          c.lineWidth = 2;
          c.stroke();
          c.beginPath();
          c.moveTo(dx, dy + 3);
          c.lineTo(dx + 12, 1);
          c.lineTo(dx - 3, -2);
          c.fillStyle = "#7ddaff";
          c.fill();
          line([dx - 10, -3, dx - 1, dy + 8], "#c8f6ff", 1.5);
        }
      } else {
        c.scale(.34 + .66 * Math.abs(Math.cos(run.age * 4 - item.x * .009)), 1);
        const glow = c.createRadialGradient(-4, -5, 1, 0, 0, 11);
        glow.addColorStop(0, "#fffbe1");
        glow.addColorStop(.48, gold);
        glow.addColorStop(1, "#c26a05");
        disk(0, 1, 12, "#754519");
        disk(0, 0, 11, "#fff3c4");
        disk(0, 0, 9, glow);
        star(0, 0, 5.5, "#fff3c4");
      }
      c.restore();
    }
    // Each atlas rectangle is followed by its position in the neutral
    // running pose. Pivots below are in those same (unscaled) coordinates.
    const rabbits = new Image();
    rabbits.src = "assets/snow-rabbits.webp?v=2";
    const rigs = [{
      body: [0, 0, 355, 231, 109, 120, 646, 420],
      head: [400, 0, 208, 205, 527, 66, 379, 373],
      ear: [614, 0, 174, 97, 318, 147, 317, 176],
      far: [807, 0, 126, 107, 777, 109, 229, 195],
      back: [400, 224, 85, 107, 25, 359, 155, 195],
      hind: [539, 224, 130, 118, 102, 400, 237, 214],
      paw: [675, 224, 175, 114, 535, 412, 319, 208],
      arm: [855, 224, 162, 97, 693, 355, 294, 176],
    }, {
      body: [0, 420, 342, 188, 136, 199, 621, 341],
      head: [360, 420, 181, 162, 629, 135, 329, 295],
      ear: [550, 420, 104, 118, 607, 18, 189, 214],
      far: [670, 420, 105, 103, 770, 11, 190, 187],
      back: [345, 605, 96, 111, 31, 391, 175, 202],
      hind: [499, 605, 136, 117, 132, 427, 247, 212],
      paw: [651, 605, 175, 120, 599, 403, 318, 219],
      arm: [840, 605, 161, 96, 703, 378, 293, 174],
    }];

    function rabbit(guide, phase, time, size, pitch) {
      if (!rabbits.naturalWidth) return;
      const rig = rigs[Number(guide)];
      const cycle = phase * tau;
      const reach = (1 - Math.cos(cycle)) / 2;
      const kick = Math.sin(cycle);
      const fold = 1 - reach;
      const scale = size / (guide ? 625 : 550);
      function joint(x, y, angle, sx = 1, sy = 1) {
        c.translate(x, y);
        c.rotate(angle);
        c.scale(sx, sy);
        c.translate(-x, -y);
      }
      function draw(rect, ...pivot) {
        c.save();
        if (pivot.length) joint(...pivot);
        c.drawImage(rabbits, ...rect);
        c.restore();
      }
      c.save();
      c.scale(scale, scale);
      c.rotate(pitch);
      c.translate(-500, (guide ? -620 : -600) - 24 * fold);
      // Hind feet swing underneath the belly before pushing off together.
      const hips = 39 + 115 * fold;
      c.save();
      c.translate(hips, 0);
      draw(rig.back, 143, 410, -1.36 * fold + .23 * kick, 1, 1 - .12 * fold);
      draw(rig.hind, 258, 456, -1.46 * fold + .39 * kick, 1, 1 - .18 * fold);
      c.restore();
      c.save();
      c.translate(-35 - 45 * fold, -18);
      draw(rig.arm, 775, 438, .92 * fold + .23 * kick, 1 - .25 * fold, 1);
      c.restore();
      draw(rig.body, 590, 485, .045 * kick, 1 - .24 * fold, 1 + .09 * fold - .06 * kick);
      c.save();
      c.translate(-32 * fold, -18 * reach);
      draw(rig.paw, 689, 481, 1.25 * fold + .32 * kick, 1 - .16 * fold, 1);
      c.restore();

      // Counter-rotate the head, with delayed ear motion and a faster twitch.
      c.translate(-48 * fold, 12 + 14 * Math.sin(cycle + .8));
      joint(704, 340, -.40 * pitch - .085 * kick);
      const flap = Math.sin(cycle - .9);
      const twitch = Math.sin(21 * time) * Math.pow(Math.cos(time * 2), 8);
      if (guide) {
        draw(rig.far, 811, 172, -.035 + .21 * flap + .12 * twitch);
        draw(rig.ear, 741, 183, -.17 + .21 * kick - .09 * twitch);
      } else {
        draw(rig.far, 823, 160, .22 * flap + .08 * fold);
      }
      draw(rig.head);
      if (!guide) draw(rig.ear, 588, 200, -.32 * flap - .14 * fold + .04 * twitch);

      const blink = Math.max(0, 1 - Math.abs((time + (guide ? 1 : 0)) % 3.1 - 2) * 14);
      if (blink) {
        c.translate(guide ? 782 : 677, guide ? 282 : 247);
        c.rotate(guide ? -.32 : -.51);
        c.globalAlpha = Math.min(1, blink * 2);
        c.scale(1, blink);
        const lid = c.createRadialGradient(0, 0, 13, 0, 0, 45);
        lid.addColorStop(0, guide ? "#c4beb9" : "#b3a896");
        lid.addColorStop(1, "#ebe4d400");
        disk(0, 0, 45, lid);
        line([-12, 0, -3, 5, 10, 6], "#443831", 4);
      }
      c.restore();
    }

    function bound(guide, x, size, phase, lift) {
      const ground = height(x);
      const span = size * .44;
      const front = height(x + span), rear = height(x - span);
      const angle = Math.max(-.32, Math.min(.32, Math.atan2(front - rear, 2 * span)));
      const flight = Math.min(1, lift / size);
      c.save();
      c.translate(x, ground);
      c.rotate(angle);
      c.scale(size * (.84 - flight * .32), size * .09);
      const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      shadow.addColorStop(0, "#15345c70");
      shadow.addColorStop(1, "#15345c00");
      c.globalAlpha = 1 - flight * .75;
      disk(0, 0, 1, shadow);
      c.restore();
      c.save();
      // Keep a large body from dropping down the vertical face of a ramp.
      const support = guide ? ground : Math.min(ground, (front + rear) / 2);
      c.translate(x, support - lift);
      const arc = Math.sin(phase * tau);
      rabbit(guide, phase, run.age, size, angle * (1 - flight) - .16 * arc);
      c.restore();
    }

    // Use world-space takeoffs so the guide keeps clearing crystals even
    // when the rider boosts, brakes or carves across the screen.
    function guideHop(x) {
      const lap = Math.floor((x - lip) / period);
      const start = lap * period + lip;
      const d = x - start;
      const rock = rockOffsets[(lap + rockOffsets.length) % rockOffsets.length];
      const end = rock + 98;
      let a = 0, b = rock - 98, apex = 86;
      if (d >= end) {
        const stride = (period - end) / 3;
        a = end + Math.floor((d - end) / stride) * stride;
        b = a + stride;
        apex = 28;
      } else if (d >= b) {
        a = b;
        b = end;
        apex = 83;
      }
      const phase = (d - a) / (b - a);
      const chord = (1 - phase) * surface(start + a) + phase * surface(start + b);
      const y = chord - 4 * apex * phase * (1 - phase);
      return { phase, lift: Math.max(0, surface(x) - y) * scaleY() };
    }

    function chase(r) {
      const size = Math.min(180, W * .157, H * .27);
      const rider = W * r.lane;
      const near = Math.max(W * .07, Math.min(W * .27, rider - size * .52 - 15));
      const far = Math.max(W * .06, Math.min(W * .136, rider - size * .68 - 20));
      const pressure = Math.min(1, r.wave / .78);
      const pounce = Math.min(1, r.pounce / .55);
      const x = (far + (near - far) * pressure) * (1 - pounce) + (rider - size * .23) * pounce;
      const stride = r.stride % 1;
      const phase = r.caught ? pounce + stride * Math.max(0, 1 - pounce * 3) : stride;
      const lift = size * (stride * (1 - stride) * (1 - pounce) + 2 * pounce * (1 - pounce));
      bound(false, x, size, phase, lift);
      const ahead = W * .65;
      const gx = r.x + (ahead - rider) / scaleX();
      const hop = guideHop(gx);
      bound(true, ahead, Math.min(68, W * .124), hop.phase, hop.lift);
      if (!r.over) {
        if (phase < r.lastBoss && !r.caught) pawSpray(x, 16);
        if (hop.phase < r.lastGuide - .5) pawSpray(ahead, 7);
        r.lastBoss = phase;
        r.lastGuide = hop.phase;
      }
    }
    function pawSpray(x, count) {
      const world = run.x + (x - W * run.lane) / scaleX();
      spray(count, false, world, surface(world));
    }
    function paint() {
      const r = run;
      if (!r) return;
      c.save();
      c.lineCap = c.lineJoin = "round";
      if (!driftProg) {
        c.beginPath();
        c.moveTo(0, H);
        for (let x = 0; x <= W + 2; x += 2) c.lineTo(x, height(x));
        c.lineTo(W, H);
        c.fillStyle = "#bfdef5";
        c.fill();
      }
      r.items.forEach(drawItem);
      chase(r);
      for (const p of r.particles) {
        const x = screenX(p.x), y = screenY(p.y);
        c.globalAlpha = Math.min(1, p.life * 4);
        if (p.text) {
          c.font = "bold 16px monospace";
          c.lineWidth = 3;
          c.strokeStyle = ink;
          c.strokeText(p.text, x, y);
          c.fillStyle = "#ffec90";
          c.fillText(p.text, x, y);
        } else if (p.glitter) star(x, y, p.size * 1.6, gold);
        else if (p.size < 3) star(x, y, p.size * 2, "#77dcff");
        else disk(x, y, p.size, "#ffffffcc");
      }
      c.globalAlpha = 1;
      skier(r);
      c.restore();
    }
    return { sync, exit, height, paint, get active() { return !!run; }, get playing() { return run && !run.over; } };
  }

  const ski = season === "christmas" && !prefersReduced ? createSkiAdventure() : null;

  let billboardVisible = true;
  if (stageEl && typeof IntersectionObserver !== "undefined") {
    new IntersectionObserver(entries => {
      billboardVisible = entries[entries.length - 1].isIntersecting;
      if (billboardVisible && enabled && prefersReduced) tick();
    }).observe(stageEl);
  }
  let nextStormFrame = 0;
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && enabled && !rafId) tick();
  });
  function tick(now = performance.now()) {
    if (!enabled || document.hidden) { rafId = null; return; }
    if (season === "christmas" && !prefersReduced && !ski?.playing) {
      // Carry fractional time across vsyncs (including 90/144 Hz displays).
      if (now + .5 < nextStormFrame) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      nextStormFrame = (now - nextStormFrame > 16.67 ? now : nextStormFrame) + 1000 / 60;
    } else nextStormFrame = 0;
    frame++;
    var tSec = (performance.now() - startTime) * 0.001;

    if (season === "christmas") {
      // Natural 42-second storm gust breathing cycle (calm snowfall -> gusty flurry -> calm)
      var stormGust = 0.5 + 0.5 * Math.sin(tSec * 0.15 - 0.8) * Math.cos(tSec * 0.06);
      var gustMul = 0.72 + stormGust * 0.78;
      var macroWindX = (-1.15 + perlin3(tSec * 0.14, 1.7, 0.3) * 2.8) * gustMul;
      var macroGustZ = perlin3(tSec * 0.11, 5.2, 1.9) * 0.45 * gustMul;

      // Damped spring physics for clicked fir-tree snow shake
      var treeShakeOffset = 0;
      if (treeShakeAmp > 0.02) {
        treeShakePhase += 0.36;
        treeShakeOffset = Math.sin(treeShakePhase) * treeShakeAmp;
        treeShakeAmp *= 0.94;
      } else {
        treeShakeAmp = 0;
      }

      // Couple Abisko wind audio volume & lowpass brightness to the live storm gust
      if (snowAudioPlaying && snowAudioCtx && snowAudioGain && snowAudioFilter && frame % 12 === 0) {
        var nowAudioT = snowAudioCtx.currentTime;
        var targetVol = SNOW_AUDIO_VOL * (0.78 + stormGust * 0.36);
        var targetHz = 1750 + stormGust * 1950;
        snowAudioGain.gain.setTargetAtTime(targetVol, nowAudioT, 0.4);
        snowAudioFilter.frequency.setTargetAtTime(targetHz, nowAudioT, 0.4);
      }

      // Gently grow subtle viewport corner frost vignette over time
      if (frostEl && frame % 15 === 0) {
        var maxFrost = fastSnow ? 0.88 : 0.62;
        frostOpacity = Math.min(maxFrost, frostOpacity + (fastSnow ? 0.015 : 0.0022));
        frostEl.style.opacity = frostOpacity.toFixed(3);
      }
      if (navSnowEl && frame % 20 === 0) {
        navSnowEl.style.transform = "scaleY(" + (0.6 + boughSnowLevel * 1.35).toFixed(2) + ")";
      }

      // Decay pointer & scroll wind wake smoothly
      pointerVx *= 0.88;
      pointerVy *= 0.88;
      scrollWindY *= 0.86;

      // A. Render WebGL Physical HDR Neon & Snell-Refractive Ice on Billboard
      if (billboardVisible && billGl && billProg && fxW > 0) {
        updateBottomIce(tSec);
        billGl.useProgram(billProg);
        billGl.uniform4fv(billLocs.snap, botSnap);
        billGl.uniform4fv(billLocs.bead, beadPulse);
        billGl.uniform2f(billLocs.res, fxW, fxH);
        billGl.uniform2f(billLocs.card, fxCardW, fxCardH);
        billGl.uniform1f(billLocs.pad, fxPad);
        billGl.uniform1f(billLocs.time, prefersReduced ? 0 : tSec);
        billGl.uniform4f(billLocs.outerSeg, outerSegs[0], outerSegs[1], outerSegs[2], outerSegs[3]);
        billGl.uniform1f(billLocs.outerLeft, outerSegs[4]);
        billGl.uniform4f(billLocs.innerSeg, innerSegs[0], innerSegs[1], innerSegs[2], innerSegs[3]);
        billGl.uniform1f(billLocs.innerLeft, innerSegs[4]);
        billGl.clearColor(0, 0, 0, 0);
        billGl.clear(billGl.COLOR_BUFFER_BIT);
        billGl.drawArrays(billGl.TRIANGLE_STRIP, 0, 4);
      }

      // B. Render Procedural WebGL Velvet & Shearling Santa Hat (coupled live to billboard neon & wind!)
      if (billboardVisible && hatGl && hatProg) {
        hatGl.useProgram(hatProg);
        hatGl.uniform1f(hatLocs.time, tSec);
        hatGl.uniform1f(hatLocs.wind, macroWindX);
        hatGl.uniform1f(hatLocs.neonTop, outerSegs[0]);
        hatGl.uniform1f(hatLocs.neonLeft, outerSegs[4]);
        hatGl.clearColor(0, 0, 0, 0);
        hatGl.clear(hatGl.COLOR_BUFFER_BIT);
        hatGl.drawArrays(hatGl.TRIANGLE_STRIP, 0, 4);
      }

      // C. Update snowbank heightfield & render Unified WebGL Botanical Fir Tree + 3D Normal-Mapped Snowdrift
      if (shovelClearAnim > 0) {
        for (var sc = 0; sc < BINS; sc++) {
          frontBank[sc] *= 0.74;
          midBank[sc] *= 0.74;
          if (frontBank[sc] < 0.25) frontBank[sc] = 0;
          if (midBank[sc] < 0.25) midBank[sc] = 0;
        }
        boughSnowLevel = Math.max(0.18, boughSnowLevel * 0.90);
        freezeProgress *= 0.74;
        if (freezeProgress < 0.005) freezeProgress = 0;
        shovelClearAnim -= 0.05;
        if (shovelClearAnim < 0) shovelClearAnim = 0;
      }
      if (frame % 4 === 0) {
        diffuseBank(frontBank);
        diffuseBank(midBank);
      }

      // Measure effective snow surface height across the page; once > 50% of viewport H, slowly freeze lower snow into ice 🧊
      var peakSurfPx = 0;
      for (var m = 0; m < BINS; m += 4) {
        var estSurf = Math.max(frontBank[m], midBank[m]) * 1.08;
        if (estSurf > peakSurfPx) peakSurfPx = estSurf;
      }
      if (H > 0 && peakSurfPx >= H * 0.50 && shovelClearAnim === 0) {
        var freezeStep = fastSnow ? 0.0055 : 0.0014; // slowly freezes from bottom up over ~10-12s (or ~3s in fastsnow)
        freezeProgress = Math.min(1.0, freezeProgress + freezeStep);
      } else if (H > 0 && peakSurfPx < H * 0.46) {
        freezeProgress = Math.max(0.0, freezeProgress - 0.008);
      }

      if (ski) ski.sync(peakSurfPx);
      var skiing = ski && ski.active;
      var signRect = cardEl ? cardEl.getBoundingClientRect() : null;
      var neonPwr = (outerSegs[0] + outerSegs[1] + outerSegs[2] + outerSegs[3] + outerSegs[4]) * 0.2;
      var treeH = W < 560 ? 165 : (W < 768 ? 245 : 365);
      var treeCX = W < 560 ? (W - 52) : (W < 768 ? (W - 84) : (W - 150));

      if (driftGl && driftProg && heightTex) {
        for (var b = 0; b < BINS; b++) {
          var ridge = skiing ? H - ski.height(b * W / (BINS - 1)) : 0;
          var f16 = Math.min(65535, Math.max(0, Math.round((skiing ? ridge : frontBank[b]) * 16)));
          var m16 = Math.min(65535, Math.max(0, Math.round((skiing ? ridge - 14 : midBank[b]) * 16)));
          heightTexBytes[b * 4]     = (f16 >> 8) & 255;
          heightTexBytes[b * 4 + 1] = (m16 >> 8) & 255;
          heightTexBytes[b * 4 + 2] = f16 & 255;
          heightTexBytes[b * 4 + 3] = m16 & 255;
        }
        driftGl.useProgram(driftProg);
        driftGl.activeTexture(driftGl.TEXTURE0);
        driftGl.bindTexture(driftGl.TEXTURE_2D, heightTex);
        driftGl.texImage2D(driftGl.TEXTURE_2D, 0, driftGl.RGBA, BINS, 1, 0, driftGl.RGBA, driftGl.UNSIGNED_BYTE, heightTexBytes);
        driftGl.uniform1i(driftLocs.heights, 0);
        driftGl.uniform2f(driftLocs.res, W, H);
        driftGl.uniform2f(driftLocs.treePos, treeCX, treeH);
        driftGl.uniform2f(driftLocs.signCenter, signRect ? (signRect.left + signRect.right) * 0.5 : W * 0.5, signRect ? signRect.bottom : 300);
        driftGl.uniform1f(driftLocs.neonPwr, neonPwr);
        driftGl.uniform1f(driftLocs.wind, macroWindX + treeShakeOffset);
        driftGl.uniform1f(driftLocs.storm, boughSnowLevel);
        driftGl.uniform1i(driftLocs.course, skiing || (seedSki && ski && peakSurfPx >= H * .44) ? 1 : 0);
        driftGl.uniform1f(driftLocs.freeze, skiing ? 1 : freezeProgress);
        driftGl.uniform1f(driftLocs.time, tSec);
        driftGl.clearColor(0, 0, 0, 0);
        driftGl.clear(driftGl.COLOR_BUFFER_BIT);
        driftGl.drawArrays(driftGl.TRIANGLE_STRIP, 0, 4);
      }

      // D. True 3D Curl-Noise Perspective Snowfall
      pCtx.clearRect(0, 0, W, H);
      var halfW = W * 0.5, halfH = H * 0.5;

      for (var i = 0; i < flakes3D.length; i++) {
        var f = flakes3D[i];
        var eddy = curlWind3D(f.x * 0.0022, f.y * 0.0022, f.z * 0.65, tSec * 0.28);
        var targetVx = macroWindX + eddy.vx * 2.35;
        var targetVy = (2.15 + f.mass * 1.65) + eddy.vy * 0.95 - scrollWindY * 0.35;
        var targetVz = (macroGustZ + eddy.vz * 0.35) * 0.015;

        // Interactive pointer wind wake: flakes near the cursor swirl in its wake
        if (Math.abs(pointerVx) > 0.25 || Math.abs(pointerVy) > 0.25) {
          var estSx = halfW + f.x / f.z;
          var estSy = halfH + f.y / f.z;
          var dxP = estSx - pointerX, dyP = estSy - pointerY;
          var d2P = dxP * dxP + dyP * dyP;
          if (d2P < 28900) { // within 170px radius
            var wakeInf = (1 - Math.sqrt(d2P) / 170) * 0.55;
            targetVx += pointerVx * wakeInf;
            targetVy += pointerVy * wakeInf;
          }
        }

        f.vx += (targetVx - f.vx) * f.drag;
        f.vy += (targetVy - f.vy) * f.drag;
        f.vz += (targetVz - f.vz) * f.drag;

        f.x += f.vx;
        f.y += f.vy;
        f.z = Math.max(0.26, Math.min(3.9, f.z + f.vz));

        var invZ = 1.0 / f.z;
        var sx = halfW + f.x * invZ;
        var sy = halfH + f.y * invZ;
        var screenVx = f.vx * invZ;
        var screenVy = f.vy * invZ;
        var appSize = f.physSize * invZ;

        var binIdx = Math.max(0, Math.min(BINS - 1, Math.floor((sx / Math.max(1, W)) * BINS)));
        var groundY = skiing ? ski.height(sx) : H - frontBank[binIdx] * 0.92;

        if (sy >= groundY) {
          if (sx >= 0 && sx <= W) {
            depositSnow(sx, 0.085 * f.mass);
          }
          flakes3D[i] = spawnFlake3D(false);
          continue;
        }
        if (sx < -80 || sx > W + 80 || sy > H + 60) {
          var wf = spawnFlake3D(false);
          if (Math.abs(macroWindX) > 1.2 && Math.random() < 0.35) {
            var spanX = W * wf.z * 0.62;
            wf.x = macroWindX < 0 ? spanX : -spanX;
            wf.y = (Math.random() * 1.8 - 0.9) * H * wf.z * 0.6;
          }
          flakes3D[i] = wf;
          continue;
        }

        var warm = 0;
        if (signRect && f.z < 2.2 && sy > signRect.top - 70 && sy < signRect.bottom + 80 &&
            sx > signRect.left - 70 && sx < signRect.right + 70) {
          var dl = Math.max(0, signRect.left - sx, sx - signRect.right);
          var dt = Math.max(0, signRect.top - sy, sy - signRect.bottom);
          warm = Math.max(0, 1 - Math.sqrt(dl * dl + dt * dt) / 80) * 0.65 * neonPwr;
        }

        pCtx.save();
        pCtx.translate(sx, sy);
        if (f.variant < 9) {
          var ang = Math.atan2(screenVy, screenVx);
          var spd = Math.sqrt(screenVx * screenVx + screenVy * screenVy);
          pCtx.rotate(ang);
          pCtx.scale(1 + Math.min(0.85, spd * 0.12), 1);
        }
        pCtx.globalAlpha = f.alpha;
        pCtx.drawImage(uniqueSnowVariants[f.variant], -appSize * 0.5, -appSize * 0.5, appSize, appSize);
        if (warm > 0.1) {
          pCtx.globalAlpha = f.alpha * warm;
          pCtx.drawImage(uniqueSnowVariants[11], -appSize * 0.7, -appSize * 0.7, appSize * 1.4, appSize * 1.4);
        }
        pCtx.restore();
      }

      // Shovel burst snow chunks & shattered glacial ice cubes
      for (var p = puffs.length - 1; p >= 0; p--) {
        var pf = puffs[p];
        // Crystal fragments survive until impact, independent of ordinary puff fade.
        if (pf.isIcicleShard || pf.isDrop) {
          pf.x += pf.vx * iceStep;
          pf.y += (pf.vy + 0.085 * iceStep) * iceStep;
          pf.vy += 0.17 * iceStep;
          var bin = Math.max(0, Math.min(BINS - 1, Math.floor(pf.x / W * BINS)));
          if (pf.y >= H - frontBank[bin] * 0.92) {
            if (pf.isIcicleShard) depositSnow(pf.x, 0.18);
            puffs.splice(p, 1);
            continue;
          }
          pCtx.save();
          pCtx.translate(pf.x, pf.y);
          pCtx.beginPath();
          if (pf.isDrop) {
            pCtx.ellipse(0, 0, 0.9, 1.7, 0, 0, Math.PI * 2);
          } else {
            pf.rot += pf.vrot * iceStep;
            pCtx.rotate(pf.rot);
            pCtx.moveTo(-pf.r * 0.52, -pf.r * 0.72);
            pCtx.lineTo(pf.r * 0.28, -pf.r);
            pCtx.lineTo(pf.r * 0.55, -pf.r * 0.18);
            pCtx.lineTo(-pf.r * 0.22, pf.r);
            pCtx.closePath();
          }
          pCtx.fillStyle = "rgba(186, 234, 255, 0.72)";
          pCtx.strokeStyle = "rgba(247, 253, 255, 0.93)";
          pCtx.lineWidth = 0.85;
          pCtx.fill();
          pCtx.stroke();
          pCtx.restore();
          continue;
        }
        pf.x += pf.vx; pf.y += pf.vy; pf.vy += 0.14; pf.vx *= 0.985; pf.life -= 0.022;
        if (pf.rot !== undefined) pf.rot += pf.vrot || 0;
        if (pf.life <= 0) { puffs.splice(p, 1); continue; }
        pCtx.save();
        if (pf.isIce) {
          pCtx.translate(pf.x, pf.y);
          pCtx.rotate(pf.rot || 0);
          pCtx.globalAlpha = Math.min(1, pf.life * 0.92);
          var sIce = pf.r * 1.45;
          pCtx.fillStyle = "rgba(125, 211, 252, 0.82)";
          pCtx.strokeStyle = "rgba(240, 249, 255, 0.95)";
          pCtx.lineWidth = 1.1;
          pCtx.beginPath();
          pCtx.rect(-sIce * 0.5, -sIce * 0.5, sIce, sIce);
          pCtx.fill();
          pCtx.stroke();
        } else {
          pCtx.globalAlpha = pf.life * 0.85;
          pCtx.drawImage(uniqueSnowVariants[p % 6], pf.x - pf.r, pf.y - pf.r, pf.r * 2, pf.r * 2);
        }
        pCtx.restore();
      }
      if (skiing) ski.paint();
    } else if (season === "newyear") {
      pCtx.clearRect(0, 0, W, H);
      if (frame === 20 || frame % 160 === 0) spawnFirework();
      for (var j = 0; j < flakes3D.length; j++) {
        var c = flakes3D[j];
        c.y += c.vy; c.x += c.vx + perlin3(j * 0.3, tSec * 0.5, 0) * 0.5; c.rot += c.vrot;
        if (c.y > H + 12) { c.y = -12; c.x = Math.random() * W; }
        pCtx.save();
        pCtx.translate(c.x, c.y); pCtx.rotate(c.rot);
        pCtx.globalAlpha = c.alpha; pCtx.fillStyle = c.color;
        pCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        pCtx.restore();
      }
      for (var k = sparks.length - 1; k >= 0; k--) {
        var s = sparks[k];
        s.x += s.vx; s.y += s.vy; s.vy += 0.025; s.vx *= 0.985; s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(k, 1); continue; }
        pCtx.save();
        pCtx.globalAlpha = Math.max(0, s.life * 0.9); pCtx.fillStyle = s.color;
        pCtx.beginPath(); pCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2); pCtx.fill();
        pCtx.restore();
      }
    }

    if (season !== "christmas" || !prefersReduced) rafId = requestAnimationFrame(tick);
  }

  resize();
  initScene();
  window.addEventListener("resize", function () {
    resize();
    if (enabled && prefersReduced && season === "christmas") tick();
  });
  // Translations and late font loads can reflow the card without a window resize.
  if (cardEl && billProg && typeof ResizeObserver !== "undefined") {
    new ResizeObserver(function () {
      if (fxCardW === cardEl.offsetWidth && fxCardH === cardEl.offsetHeight) return;
      resizeBillboard();
      if (enabled && prefersReduced) tick();
    }).observe(cardEl);
  }
  if (enabled) tick();

  function setEffectsEnabled(nextEnabled, persistKey) {
    enabled = Boolean(nextEnabled);
    document.documentElement.setAttribute("data-season", enabled ? season : "off");
    if (toggleBtn) {
      toggleBtn.classList.toggle("off", !enabled);
      toggleBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
    }
    partCanvas.classList.toggle("off", !enabled);
    if (auroraEl) auroraEl.classList.toggle("off", !enabled);
    if (frostEl) frostEl.classList.toggle("off", !enabled);
    if (driftGlCanvas) driftGlCanvas.classList.toggle("off", !enabled);
    if (billGlCanvas) billGlCanvas.classList.toggle("off", !enabled);
    if (hatGlCanvas) hatGlCanvas.classList.toggle("off", !enabled);
    if (shovelBtn) shovelBtn.classList.toggle("off", !enabled);
    if (snowAudioBtn) snowAudioBtn.classList.toggle("off", !enabled);
    if (!enabled && (snowAudioPlaying || snowAudioLoading)) stopSnowAudio();
    if (!enabled && ski) ski.sync(0);
    if (!enabled && shovelMode) setShovelMode(false);
    if (persistKey) {
      try { localStorage.setItem(storageKey, enabled ? "on" : "off"); } catch (_) {}
    }
    if (enabled && !rafId) tick();
  }

  window.__PORTFOLIO_SET_EFFECTS_ENABLED__ = function (on) {
    setEffectsEnabled(on, false);
  };

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      setEffectsEnabled(!enabled, true);
    });
  }
})();
