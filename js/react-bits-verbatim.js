/* Verbatim Vanilla-JS Port of Official React Bits Components
 * Source: DavidHDev/react-bits (BorderGlow.jsx, SpotlightCard.jsx, ChromaGrid)
 */
(function () {
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // === BorderGlow (verbatim formulas) ===
  function parseHSL(hslStr) {
    var match = String(hslStr || "").match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);
    if (!match) return { h: 40, s: 80, l: 80 };
    return { h: parseFloat(match[1]), s: parseFloat(match[2]), l: parseFloat(match[3]) };
  }
  function buildGlowVars(glowColor, intensity) {
    var p = parseHSL(glowColor), base = p.h + "deg " + p.s + "% " + p.l + "%";
    var opacities = [100, 60, 50, 40, 30, 20, 10];
    var keys = ["", "-60", "-50", "-40", "-30", "-20", "-10"];
    var vars = {};
    for (var i = 0; i < opacities.length; i++) {
      vars["--glow-color" + keys[i]] = "hsl(" + base + " / " + Math.min(opacities[i] * intensity, 100) + "%)";
    }
    return vars;
  }
  var GRAD_POS = ["80% 55%", "69% 34%", "8% 6%", "41% 38%", "86% 85%", "82% 18%", "51% 4%"];
  var GRAD_KEYS = ["--gradient-one", "--gradient-two", "--gradient-three", "--gradient-four", "--gradient-five", "--gradient-six", "--gradient-seven"];
  var COLOR_MAP = [0, 1, 2, 0, 1, 2, 1];
  function buildGradientVars(colors) {
    var vars = {};
    for (var i = 0; i < 7; i++) {
      var c = colors[Math.min(COLOR_MAP[i], colors.length - 1)];
      vars[GRAD_KEYS[i]] = "radial-gradient(at " + GRAD_POS[i] + ", " + c + " 0px, transparent 50%)";
    }
    vars["--gradient-base"] = "linear-gradient(" + colors[0] + " 0 100%)";
    return vars;
  }
  function getEdgeProximity(el, x, y) {
    var r = el.getBoundingClientRect(), cx = r.width / 2, cy = r.height / 2;
    var dx = x - cx, dy = y - cy;
    var kx = dx !== 0 ? cx / Math.abs(dx) : Infinity;
    var ky = dy !== 0 ? cy / Math.abs(dy) : Infinity;
    return Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);
  }
  function getCursorAngle(el, x, y) {
    var r = el.getBoundingClientRect(), cx = r.width / 2, cy = r.height / 2;
    var dx = x - cx, dy = y - cy;
    if (dx === 0 && dy === 0) return 0;
    var deg = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (deg < 0) deg += 360;
    return deg;
  }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function easeInCubic(x) { return x * x * x; }
  function animateValue(opts) {
    var start = opts.start || 0, end = opts.end != null ? opts.end : 100;
    var duration = opts.duration || 1000, delay = opts.delay || 0, ease = opts.ease || easeOutCubic;
    var t0 = performance.now() + delay;
    function tick() {
      var t = Math.min((performance.now() - t0) / duration, 1);
      opts.onUpdate(start + (end - start) * ease(t));
      if (t < 1) requestAnimationFrame(tick);
      else if (opts.onEnd) opts.onEnd();
    }
    setTimeout(function () { requestAnimationFrame(tick); }, delay);
  }
  function mountBorderGlow() {
    var cards = document.querySelectorAll(".border-glow-card");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute("data-rb-bg") === "1") continue;
      card.setAttribute("data-rb-bg", "1");
      var rawCols = card.getAttribute("data-bg-colors");
      var colors = rawCols ? rawCols.split(",") : ["#c084fc", "#f472b6", "#38bdf8"];
      var glowColor = card.getAttribute("data-bg-glow") || "40 80 80";
      var vars = Object.assign({
        "--card-bg": "#120F17",
        "--edge-sensitivity": "30",
        "--glow-padding": "40px",
        "--cone-spread": "25",
        "--fill-opacity": "0.5"
      }, buildGlowVars(glowColor, 1.0), buildGradientVars(colors));
      Object.keys(vars).forEach(function (k) { card.style.setProperty(k, vars[k]); });
      if (!card.querySelector(":scope > .edge-light")) {
        var el = document.createElement("span");
        el.className = "edge-light";
        el.setAttribute("aria-hidden", "true");
        card.insertBefore(el, card.firstChild);
      }
      (function (c) {
        c.addEventListener("pointermove", function (e) {
          var rect = c.getBoundingClientRect();
          var x = e.clientX - rect.left, y = e.clientY - rect.top;
          c.style.setProperty("--edge-proximity", (getEdgeProximity(c, x, y) * 100).toFixed(3));
          c.style.setProperty("--cursor-angle", getCursorAngle(c, x, y).toFixed(3) + "deg");
        }, { passive: true });
        if (!REDUCED && c.getAttribute("data-bg-animated") === "1" && !window._rbBgSwept) {
          window._rbBgSwept = true;
          var angleStart = 110, angleEnd = 465;
          c.classList.add("sweep-active");
          c.style.setProperty("--cursor-angle", angleStart + "deg");
          animateValue({ duration: 500, onUpdate: function (v) { c.style.setProperty("--edge-proximity", v); } });
          animateValue({ ease: easeInCubic, duration: 1500, end: 50, onUpdate: function (v) { c.style.setProperty("--cursor-angle", ((angleEnd - angleStart) * (v / 100) + angleStart) + "deg"); } });
          animateValue({ ease: easeOutCubic, delay: 1500, duration: 2250, start: 50, end: 100, onUpdate: function (v) { c.style.setProperty("--cursor-angle", ((angleEnd - angleStart) * (v / 100) + angleStart) + "deg"); } });
          animateValue({ ease: easeInCubic, delay: 2500, duration: 1500, start: 100, end: 0, onUpdate: function (v) { c.style.setProperty("--edge-proximity", v); }, onEnd: function () { c.classList.remove("sweep-active"); } });
        }
      })(card);
    }
  }

  // === SpotlightCard (verbatim 14-stop Gaussian + neighbor bleed) ===
  var NOISE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  function falloff(color, softness) {
    var soft = Math.min(1, Math.max(0, softness));
    var core = Math.pow(1 - soft, 1.5) * 0.85;
    function stop(alpha, at) { return "color-mix(in srgb, " + color + " " + (alpha * 100).toFixed(2) + "%, transparent) " + (at * 100).toFixed(2) + "%"; }
    var list = [stop(1, 0)];
    for (var i = 0; i <= 14; i++) {
      var t = core + ((1 - core) * i) / 14;
      var g = (t - core) / (1 - core);
      var smooth = 1 - g * g * (3 - 2 * g);
      var glow = Math.exp(-4.6 * g * g) * (1 - Math.pow(g, 6));
      list.push(stop(smooth + (glow - smooth) * soft, t));
    }
    return list.join(", ");
  }
  var SPOT_FILL = falloff("#ffffff", 0.7);
  var SPOT_EDGE = falloff("#ffffff", 1);
  var spotPointer = { x: -9999, y: -9999, active: false };
  var spotInstances = [];
  function ensureSpotListener() {
    if (window._rbSpotBound) return;
    window._rbSpotBound = true;
    document.addEventListener("pointermove", function (e) {
      spotPointer.x = e.clientX; spotPointer.y = e.clientY; spotPointer.active = true;
      for (var i = spotInstances.length - 1; i >= 0; i--) {
        if (!spotInstances[i].root.isConnected) { spotInstances.splice(i, 1); continue; }
        spotInstances[i].wake();
      }
    }, { passive: true });
    document.addEventListener("pointerleave", function () {
      spotPointer.active = false;
      for (var i = 0; i < spotInstances.length; i++) spotInstances[i].wake();
    });
  }
  function mountSpotlightCards() {
    ensureSpotListener();
    var cards = document.querySelectorAll(".spotlight-card");
    for (var i = 0; i < cards.length; i++) {
      var root = cards[i];
      if (root.getAttribute("data-rb-spot") === "1") continue;
      root.setAttribute("data-rb-spot", "1");
      var light = document.createElement("span"); light.className = "spotlight-card__light"; light.setAttribute("aria-hidden", "true");
      var grain = document.createElement("span"); grain.className = "spotlight-card__grain"; grain.setAttribute("aria-hidden", "true"); grain.style.backgroundImage = NOISE;
      var border = document.createElement("span"); border.className = "spotlight-card__border"; border.setAttribute("aria-hidden", "true");
      var edge = document.createElement("span"); edge.className = "spotlight-card__edge"; edge.setAttribute("aria-hidden", "true");
      root.insertBefore(edge, root.firstChild);
      root.insertBefore(border, root.firstChild);
      root.insertBefore(grain, root.firstChild);
      root.insertBefore(light, root.firstChild);

      (function (r, l, g, ed) {
        var st = { x: 0, y: 0, presence: 0, flare: 0, pressed: false };
        var raf = 0, last = 0;
        var size = 240, intensity = 0.15, borderGlow = 0.6, proximity = 80, smoothing = 0.3, grainAmt = 0.08;
        function paint() {
          var sz = size * (1 + 0.2 * st.flare), boost = 1 + 0.7 * st.flare;
          var fillGrad = "radial-gradient(circle " + sz.toFixed(1) + "px at " + st.x.toFixed(1) + "px " + st.y.toFixed(1) + "px, " + SPOT_FILL + ")";
          var rimGrad = "radial-gradient(circle " + (sz * 0.6).toFixed(1) + "px at " + st.x.toFixed(1) + "px " + st.y.toFixed(1) + "px, " + SPOT_EDGE + ")";
          var grainMask = "radial-gradient(circle " + sz.toFixed(1) + "px at " + st.x.toFixed(1) + "px " + st.y.toFixed(1) + "px, #000 0%, transparent 100%)";
          l.style.background = fillGrad;
          ed.style.background = rimGrad;
          l.style.opacity = String(Math.min(1, st.presence * intensity * boost));
          ed.style.opacity = String(Math.min(1, st.presence * borderGlow * boost));
          g.style.webkitMaskImage = grainMask; g.style.maskImage = grainMask;
          g.style.opacity = String(st.presence * grainAmt);
        }
        function tick(now) {
          raf = 0;
          if (!r.isConnected) return;
          var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
          var rect = r.getBoundingClientRect();
          var tx = st.x, ty = st.y, target = 0;
          if (spotPointer.active) {
            tx = spotPointer.x - rect.left; ty = spotPointer.y - rect.top;
            var gap = Math.hypot(Math.max(0, -tx, tx - rect.width), Math.max(0, -ty, ty - rect.height));
            if (gap === 0) target = 1;
            else if (proximity > 0) target = Math.pow(Math.max(0, 1 - gap / proximity), 2);
          }
          if (st.presence < 0.02 && target > 0) { st.x = tx; st.y = ty; }
          var follow = REDUCED ? 1 : 1 - Math.exp(-dt / (0.015 + smoothing * 0.22));
          st.x += (tx - st.x) * follow; st.y += (ty - st.y) * follow;
          var fade = REDUCED ? 1 : 1 - Math.exp(-dt / (target > st.presence ? 0.1 : 0.32));
          st.presence += (target - st.presence) * fade;
          if (Math.abs(target - st.presence) < 0.002) st.presence = target;
          var press = st.pressed && !REDUCED ? 1 : 0;
          st.flare += (press - st.flare) * (1 - Math.exp(-dt / (press ? 0.05 : 0.28)));
          if (Math.abs(press - st.flare) < 0.002) st.flare = press;
          paint();
          var settled = Math.abs(tx - st.x) <= 0.1 && Math.abs(ty - st.y) <= 0.1 && st.presence === target && st.flare === press;
          if (!settled) raf = requestAnimationFrame(tick);
        }
        function wake() { if (raf || !r.isConnected) return; last = performance.now(); raf = requestAnimationFrame(tick); }
        r.addEventListener("pointerdown", function () { st.pressed = true; wake(); }, { passive: true });
        r.addEventListener("pointerup", function () { st.pressed = false; wake(); }, { passive: true });
        r.addEventListener("pointercancel", function () { st.pressed = false; wake(); }, { passive: true });
        spotInstances.push({ root: r, wake: wake });
      })(root, light, grain, edge);
    }
  }

  // === ChromaGrid (smooth radial optical spotlight across neighboring cards) ===
  function mountChromaGrids() {
    var grids = document.querySelectorAll(".chroma-grid");
    for (var i = 0; i < grids.length; i++) {
      var grid = grids[i];
      if (grid.getAttribute("data-rb-chroma") === "1") continue;
      grid.setAttribute("data-rb-chroma", "1");
      (function (g) {
        var cards = g.querySelectorAll(".chroma-card");
        var st = { x: 0, y: 0, tx: 0, ty: 0, p: 0, tp: 0, raf: 0, last: 0 };
        function measure() {
          var gr = g.getBoundingClientRect();
          for (var k = 0; k < cards.length; k++) {
            var cr = cards[k].getBoundingClientRect();
            cards[k].style.setProperty("--chroma-ox", (cr.left - gr.left).toFixed(1) + "px");
            cards[k].style.setProperty("--chroma-oy", (cr.top - gr.top).toFixed(1) + "px");
          }
        }
        function tick(now) {
          st.raf = 0;
          if (!g.isConnected) return;
          var dt = Math.min(0.05, Math.max(0.001, (now - st.last) / 1000)); st.last = now;
          var f = REDUCED ? 1 : 1 - Math.exp(-dt / 0.08);
          st.x += (st.tx - st.x) * f; st.y += (st.ty - st.y) * f;
          st.p += (st.tp - st.p) * (REDUCED ? 1 : 1 - Math.exp(-dt / 0.14));
          if (Math.abs(st.tp - st.p) < 0.003) st.p = st.tp;
          g.style.setProperty("--chroma-x", st.x.toFixed(1) + "px");
          g.style.setProperty("--chroma-y", st.y.toFixed(1) + "px");
          g.style.setProperty("--chroma-power", st.p.toFixed(3));
          if (Math.abs(st.tx - st.x) > 0.2 || Math.abs(st.ty - st.y) > 0.2 || st.p !== st.tp) {
            st.raf = requestAnimationFrame(tick);
          }
        }
        function wake() { if (!st.raf && g.isConnected) { st.last = performance.now(); st.raf = requestAnimationFrame(tick); } }
        g.addEventListener("pointerenter", function (e) {
          cards = g.querySelectorAll(".chroma-card"); measure();
          var r = g.getBoundingClientRect();
          st.tx = e.clientX - r.left; st.ty = e.clientY - r.top;
          if (st.p < 0.02) { st.x = st.tx; st.y = st.ty; }
          st.tp = 1; wake();
        }, { passive: true });
        g.addEventListener("pointermove", function (e) {
          var r = g.getBoundingClientRect();
          st.tx = e.clientX - r.left; st.ty = e.clientY - r.top; st.tp = 1; wake();
        }, { passive: true });
        g.addEventListener("pointerleave", function () { st.tp = 0; wake(); }, { passive: true });
      })(grid);
    }
  }

  function mountAll() { mountBorderGlow(); mountSpotlightCards(); mountChromaGrids(); }
  window.RB_VERBATIM = { mount: mountAll };
})();
