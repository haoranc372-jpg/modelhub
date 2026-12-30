(function () {
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rafId = 0, canvasEl = null, fgEl = null, fCtx = null, canvasVis = true, heroIO = null, countIO = null, activeResize = null;
  var orreryRaf = 0, orreryEl = null, orreryPlanets = [], orreryResume = null;
  var orreryCenter = { x: 0, y: 0, ready: false };
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function stopCanvas() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }

  function mountHeroCanvas() {
    var next = document.getElementById("rbHeroCanvas");
    if (!next) { stopCanvas(); canvasEl = null; fgEl = null; fCtx = null; activeResize = null; return; }
    if (canvasEl === next && rafId) return;
    stopCanvas(); canvasEl = next; canvasVis = true;
    fgEl = document.getElementById("rbHeroFgCanvas");
    fCtx = fgEl ? fgEl.getContext("2d") : null;
    var ctx = next.getContext("2d"); if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = 0, h = 0, t = 0, lastTs = 0;
    function rand(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    // Uniform stratified 8x4 starfield: exact equal density (16 upper, 16 lower)
    var stars = Array.from({ length: 32 }, function (_, i) {
      var col = i % 8, row = Math.floor(i / 8);
      var anchor = (i === 5 || i === 10 || i === 18 || i === 29); // 2 upper, 2 lower
      return {
        x: (col + 0.14 + rand(i * 3.7 + 1.2) * 0.72) / 8,
        y: (row + 0.14 + rand(i * 7.1 + 2.3) * 0.72) / 4,
        r: anchor ? 1.55 : (0.65 + rand(i * 9.3) * 0.8),
        ph: rand(i * 11.4) * Math.PI * 2,
        sp: 0.6 + rand(i * 4.9) * 1.15,
        warm: i % 4 === 0,
        anchor: anchor
      };
    });
    var glUpper = { x0: 0.04, y0: 0.13, cx: 0.5, cy: 0.08, x1: 0.94, y1: 0.16, off: 0.12, tail: 0.19, rgb: [186, 230, 253] };
    var cnUpper = { x0: 0.02, y0: 0.3, cx: 0.44, cy: 0.19, x1: 0.86, y1: 0.14, off: 0.56, tail: 0.19, rgb: [253, 230, 138] };
    function bez(p0, p1, p2, u) { var m = 1 - u; return m * m * p0 + 2 * m * u * p1 + u * u * p2; }

    // Gravitational homing wisps: warm-gold -> CN models, silver-blue -> GL models
    var rrIdx = { cn: 0, gl: 0 };
    var absorptions = [];
    var spawnFlip = 0;
    var wisps = [
      { region: "cn", rgb: [253, 230, 138], active: false, wait: 0.3 },
      { region: "gl", rgb: [186, 230, 253], active: false, wait: 1.3 },
      { region: "cn", rgb: [251, 191, 36], active: false, wait: 2.3 },
      { region: "gl", rgb: [147, 197, 253], active: false, wait: 3.4 }
    ];
    function pickPlanet(region) {
      var pool = orreryPlanets.filter(function (p) { return p.region === region; });
      if (!pool.length) return null;
      var chosen = pool[rrIdx[region] % pool.length];
      rrIdx[region] = (rrIdx[region] + 1) % pool.length;
      return chosen;
    }
    function spawnWisp(wp) {
      var tgt = pickPlanet(wp.region);
      wp.target = tgt;
      wp.active = true;
      wp.age = 0;
      wp.trail = [];
      var fromUpper = (spawnFlip++ % 2 === 0);
      wp.x = w * (0.04 + Math.random() * 0.34);
      wp.y = h * (fromUpper ? (0.08 + Math.random() * 0.22) : (0.74 + Math.random() * 0.2));
      var ang = fromUpper ? (0.28 + (Math.random() - 0.5) * 0.26) : (-0.42 + (Math.random() - 0.5) * 0.28);
      wp.vx = Math.cos(ang) * 195;
      wp.vy = Math.sin(ang) * 195;
    }
    function triggerAbsorb(wp, tx, ty) {
      var sparks = [];
      for (var si = 0; si < 4; si++) {
        var sa = (Math.PI * 2 * si) / 4 + Math.random() * 0.65;
        var sp = 28 + Math.random() * 28;
        sparks.push({ ang: sa, spd: sp });
      }
      absorptions.push({ x: tx, y: ty, rgb: wp.rgb, age: 0, dur: 0.72, sparks: sparks });
      var el = wp.target && wp.target.el;
      if (el) {
        el.classList.remove("is-absorbing");
        void el.offsetWidth;
        el.classList.add("is-absorbing");
        clearTimeout(el._absTimer);
        el._absTimer = setTimeout(function () { el.classList.remove("is-absorbing"); }, 540);
      }
      wp.active = false;
      wp.target = null;
      wp.trail = [];
      wp.wait = 1.45 + Math.random() * 1.1;
    }

    function resize() {
      if (!canvasEl || !canvasEl.parentNode) return;
      var rect = canvasEl.parentNode.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width)); h = Math.max(1, Math.floor(rect.height));
      canvasEl.width = Math.floor(w * dpr); canvasEl.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    activeResize = function () { resize(); if (REDUCED) drawBg(0.5); };
    if (!window._rbResizeBound) { window._rbResizeBound = true; window.addEventListener("resize", function () { if (activeResize) activeResize(); }, { passive: true }); }

    function drawSimpleTrail(ptAt, u, tailLen, rgb, alpha) {
      var segs = 28;
      for (var s = 0; s < segs; s++) {
        var uA = Math.max(0, u - tailLen * (1 - s / segs)), uB = Math.max(0, u - tailLen * (1 - (s + 1) / segs));
        if (uB <= uA) continue;
        var a = ptAt(uA), b = ptAt(uB), f = (s + 1) / segs;
        ctx.strokeStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (f * f * 0.58 * alpha).toFixed(3) + ")";
        ctx.lineWidth = 0.45 + f * 1.1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      var hd = ptAt(u);
      var glow = ctx.createRadialGradient(hd.x, hd.y, 0, hd.x, hd.y, 8);
      glow.addColorStop(0, "rgba(255,255,255," + (0.9 * alpha).toFixed(3) + ")");
      glow.addColorStop(0.4, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (0.42 * alpha).toFixed(3) + ")");
      glow.addColorStop(1, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hd.x, hd.y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255," + (0.92 * alpha).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(hd.x, hd.y, 1.15, 0, Math.PI * 2); ctx.fill();
    }
    function drawBg(phase) {
      ctx.clearRect(0, 0, w, h);
      var hx = orreryCenter.ready ? orreryCenter.x : (w * 0.72);
      var hy = orreryCenter.ready ? orreryCenter.y : (h * 0.5);
      var hazeR = Math.max(w * 0.4, 340);
      var haze = ctx.createRadialGradient(hx, hy, 24, hx, hy, hazeR);
      haze.addColorStop(0, "rgba(186,230,253,0.08)");
      haze.addColorStop(0.42, "rgba(251,191,36,0.036)");
      haze.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = haze; ctx.fillRect(0, 0, w, h);
      stars.forEach(function (st) {
        var tw = 0.44 + 0.56 * (0.5 + 0.5 * Math.sin(phase * st.sp * 5.2 + st.ph));
        var sx = st.x * w, sy = st.y * h, col = st.warm ? "253,230,138" : "226,232,240";
        if (st.anchor) {
          var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 9);
          sg.addColorStop(0, "rgba(" + col + "," + (tw * 0.34).toFixed(3) + ")");
          sg.addColorStop(1, "rgba(" + col + ",0)");
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 9, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "rgba(" + col + "," + (tw * (st.anchor ? 0.92 : 0.54)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(sx, sy, st.r, 0, Math.PI * 2); ctx.fill();
        if (st.anchor) {
          var arm = 5.5 + tw * 5;
          ctx.strokeStyle = "rgba(" + col + "," + (tw * 0.36).toFixed(3) + ")"; ctx.lineWidth = 0.75;
          ctx.beginPath(); ctx.moveTo(sx - arm, sy); ctx.lineTo(sx + arm, sy); ctx.moveTo(sx, sy - arm); ctx.lineTo(sx, sy + arm); ctx.stroke();
        }
      });
      // One calm silver frontier comet + one calm gold rising comet in upper sky
      var ug = (phase * 0.75 + glUpper.off) % 1;
      var ag = (ug < 0.1 ? ug / 0.1 : (ug > 0.9 ? (1 - ug) / 0.1 : 1)) * 0.72;
      drawSimpleTrail(function (uu) { return { x: bez(glUpper.x0, glUpper.cx, glUpper.x1, uu) * w, y: bez(glUpper.y0, glUpper.cy, glUpper.y1, uu) * h }; }, ug, glUpper.tail, glUpper.rgb, ag);
      var uc = (phase * 0.92 + cnUpper.off) % 1;
      var ac = (uc < 0.1 ? uc / 0.1 : (uc > 0.9 ? (1 - uc) / 0.1 : 1)) * 0.78;
      drawSimpleTrail(function (uu) { return { x: bez(cnUpper.x0, cnUpper.cx, cnUpper.x1, uu) * w, y: bez(cnUpper.y0, cnUpper.cy, cnUpper.y1, uu) * h }; }, uc, cnUpper.tail, cnUpper.rgb, ac);
    }
    function stepFg(dt) {
      if (!fgEl || !fCtx) return;
      if (fgEl.width !== canvasEl.width || fgEl.height !== canvasEl.height) {
        fgEl.width = canvasEl.width; fgEl.height = canvasEl.height; fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      fCtx.clearRect(0, 0, w, h);
      wisps.forEach(function (wp) {
        if (!wp.active) { wp.wait -= dt; if (wp.wait <= 0 && orreryPlanets.length) spawnWisp(wp); return; }
        if (!wp.target) { wp.target = pickPlanet(wp.region); if (!wp.target) return; }
        wp.age += dt;
        var tx = wp.target.x, ty = wp.target.y;
        var dx = tx - wp.x, dy = ty - wp.y, dist = Math.hypot(dx, dy);
        if (dist < 20 || wp.age > 5.4) { triggerAbsorb(wp, tx, ty); return; }
        // Gravity curve: gentle pull far away, strong snapping pull near target planet
        var nx = dx / Math.max(1, dist), ny = dy / Math.max(1, dist);
        var desiredSpd = 210 + Math.min(260, 44000 / Math.max(60, dist));
        var pull = Math.min(1, dt * (2.6 + Math.max(0, (240 - dist) / 240) * 8.5));
        wp.vx += (nx * desiredSpd - wp.vx) * pull;
        wp.vy += (ny * desiredSpd - wp.vy) * pull;
        wp.x += wp.vx * dt; wp.y += wp.vy * dt;
        wp.trail.push({ x: wp.x, y: wp.y });
        if (wp.trail.length > 26) wp.trail.shift();
        var fade = Math.min(1, wp.age / 0.25);
        for (var i = 1; i < wp.trail.length; i++) {
          var f = i / wp.trail.length;
          fCtx.strokeStyle = "rgba(" + wp.rgb[0] + "," + wp.rgb[1] + "," + wp.rgb[2] + "," + (f * f * 0.78 * fade).toFixed(3) + ")";
          fCtx.lineWidth = 0.5 + f * 1.25;
          fCtx.beginPath(); fCtx.moveTo(wp.trail[i - 1].x, wp.trail[i - 1].y); fCtx.lineTo(wp.trail[i].x, wp.trail[i].y); fCtx.stroke();
        }
        var hg = fCtx.createRadialGradient(wp.x, wp.y, 0, wp.x, wp.y, 8.5);
        hg.addColorStop(0, "rgba(255,255,255," + (0.95 * fade).toFixed(3) + ")");
        hg.addColorStop(0.4, "rgba(" + wp.rgb[0] + "," + wp.rgb[1] + "," + wp.rgb[2] + "," + (0.5 * fade).toFixed(3) + ")");
        hg.addColorStop(1, "rgba(" + wp.rgb[0] + "," + wp.rgb[1] + "," + wp.rgb[2] + ",0)");
        fCtx.fillStyle = hg; fCtx.beginPath(); fCtx.arc(wp.x, wp.y, 8.5, 0, Math.PI * 2); fCtx.fill();
        fCtx.fillStyle = "rgba(255,255,255," + fade.toFixed(3) + ")";
        fCtx.beginPath(); fCtx.arc(wp.x, wp.y, 1.35, 0, Math.PI * 2); fCtx.fill();
      });
      // Expanding double-ring optical ripple + micro-sparks on model capture
      for (var k = absorptions.length - 1; k >= 0; k--) {
        var ab = absorptions[k]; ab.age += dt;
        var p = ab.age / ab.dur;
        if (p >= 1) { absorptions.splice(k, 1); continue; }
        var ease = 1 - Math.pow(1 - p, 2.5), rad = 14 + ease * 38;
        fCtx.strokeStyle = "rgba(" + ab.rgb[0] + "," + ab.rgb[1] + "," + ab.rgb[2] + "," + ((1 - p) * 0.76).toFixed(3) + ")";
        fCtx.lineWidth = 1.6 * (1 - p * 0.5);
        fCtx.beginPath(); fCtx.arc(ab.x, ab.y, rad, 0, Math.PI * 2); fCtx.stroke();
        if (p > 0.14) {
          var p2 = (p - 0.14) / 0.86, rad2 = 10 + (1 - Math.pow(1 - p2, 2.2)) * 24;
          fCtx.strokeStyle = "rgba(255,255,255," + ((1 - p2) * 0.42).toFixed(3) + ")";
          fCtx.lineWidth = 0.9;
          fCtx.beginPath(); fCtx.arc(ab.x, ab.y, rad2, 0, Math.PI * 2); fCtx.stroke();
        }
        var fl = fCtx.createRadialGradient(ab.x, ab.y, 0, ab.x, ab.y, 28 * (1 - p * 0.35));
        fl.addColorStop(0, "rgba(255,255,255," + ((1 - p) * 0.68).toFixed(3) + ")");
        fl.addColorStop(0.5, "rgba(" + ab.rgb[0] + "," + ab.rgb[1] + "," + ab.rgb[2] + "," + ((1 - p) * 0.34).toFixed(3) + ")");
        fl.addColorStop(1, "rgba(" + ab.rgb[0] + "," + ab.rgb[1] + "," + ab.rgb[2] + ",0)");
        fCtx.fillStyle = fl; fCtx.beginPath(); fCtx.arc(ab.x, ab.y, 28, 0, Math.PI * 2); fCtx.fill();
        if (ab.sparks) {
          for (var si = 0; si < ab.sparks.length; si++) {
            var sk = ab.sparks[si], sd = 14 + ease * sk.spd;
            var px = ab.x + Math.cos(sk.ang) * sd, py = ab.y + Math.sin(sk.ang) * sd;
            fCtx.fillStyle = "rgba(" + ab.rgb[0] + "," + ab.rgb[1] + "," + ab.rgb[2] + "," + ((1 - p) * 0.82).toFixed(3) + ")";
            fCtx.beginPath(); fCtx.arc(px, py, 1.3 * (1 - p * 0.4), 0, Math.PI * 2); fCtx.fill();
          }
        }
      }
    }
    if (REDUCED) { drawBg(0.5); return; }
    if ("IntersectionObserver" in window) {
      if (heroIO) heroIO.disconnect();
      heroIO = new IntersectionObserver(function (es) {
        canvasVis = es[0].isIntersecting;
        if (canvasVis && !document.hidden) {
          if (!rafId) { lastTs = 0; draw(performance.now()); }
          if (orreryResume) orreryResume();
        }
      });
      heroIO.observe(next);
    }
    function draw(ts) {
      if (!canvasEl || !canvasEl.isConnected || !canvasVis || document.hidden) { rafId = 0; return; }
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts; t += dt * 0.14;
      drawBg(t); stepFg(dt);
      rafId = requestAnimationFrame(draw);
    }
    rafId = requestAnimationFrame(draw);
  }

  function runCountUp() {
    var els = document.querySelectorAll("[data-countup]");
    if (!els.length) return;
    function anim(el) {
      var target = Number(el.getAttribute("data-countup")) || 0;
      if (REDUCED || el.getAttribute("data-cu-done") === String(target)) { el.textContent = String(target); return; }
      el.setAttribute("data-cu-done", String(target));
      var st = performance.now(), dur = 680;
      function step(now) {
        var p = Math.min(1, (now - st) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * e));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!("IntersectionObserver" in window)) { els.forEach(anim); return; }
    if (countIO) countIO.disconnect();
    countIO = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { anim(en.target); countIO.unobserve(en.target); } }); }, { threshold: 0.2 });
    els.forEach(function (el) { countIO.observe(el); });
  }

  function mountOrrery() {
    var stage = document.getElementById("heroOrrery");
    if (!stage) { if (orreryRaf) { cancelAnimationFrame(orreryRaf); orreryRaf = 0; } orreryEl = null; orreryPlanets = []; orreryResume = null; return; }
    if (orreryEl === stage && (orreryRaf || document.hidden || !canvasVis)) return;
    if (orreryRaf) { cancelAnimationFrame(orreryRaf); orreryRaf = 0; }
    orreryEl = stage;
    var band = document.getElementById("heroBand");
    var nodes = Array.prototype.slice.call(stage.querySelectorAll(".planet-node")).map(function (el) {
      return {
        el: el,
        region: el.classList.contains("cn") ? "cn" : "gl",
        rx: parseFloat(el.getAttribute("data-rx")) || 0.35,
        ry: parseFloat(el.getAttribute("data-ry")) || 0.14,
        tilt: (parseFloat(el.getAttribute("data-tilt")) || 0) * Math.PI / 180,
        speed: parseFloat(el.getAttribute("data-speed")) || 0.35,
        angle: parseFloat(el.getAttribute("data-phase")) || 0,
        x: 0, y: 0, depth: 0
      };
    });
    orreryPlanets = nodes;
    var paused = false, speedMul = 1, lastTs = 0;
    stage.addEventListener("pointerenter", function () { paused = true; });
    stage.addEventListener("pointerleave", function () { paused = false; });
    function place() {
      var rect = stage.getBoundingClientRect();
      var bRect = band ? band.getBoundingClientRect() : rect;
      var cx = (rect.left - bRect.left) + rect.width * 0.5;
      var cy = (rect.top - bRect.top) + rect.height * 0.5;
      orreryCenter.x = cx; orreryCenter.y = cy; orreryCenter.ready = true;
      var sz = Math.max(1, rect.width);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i], ca = Math.cos(n.angle), sa = Math.sin(n.angle);
        var x0 = n.rx * sz * ca, y0 = n.ry * sz * sa;
        var ct = Math.cos(n.tilt), st = Math.sin(n.tilt);
        var dx = x0 * ct - y0 * st, dy = x0 * st + y0 * ct;
        var depth = sa;
        var sc = 0.78 + (depth + 1) * 0.17;
        var op = 0.56 + (depth + 1) * 0.22;
        var z3d = n.rx * sa;
        var zIdx = sa < 0
          ? Math.max(3, Math.min(9, Math.round(4 + (0.5 + z3d) * 8)))
          : Math.max(14, Math.min(24, Math.round(14 + z3d * 20)));
        n.x = cx + dx; n.y = cy + dy; n.depth = depth;
        n.el.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) translate(-50%,-50%) scale(" + sc.toFixed(3) + ")";
        n.el.style.opacity = op.toFixed(3);
        n.el.style.zIndex = String(zIdx);
        n.el.classList.toggle("is-front", depth > 0.25);
      }
    }
    place();
    if (REDUCED) return;
    function tick(ts) {
      if (!orreryEl || !orreryEl.isConnected || document.hidden || !canvasVis) {
        orreryRaf = 0; lastTs = 0;
        if (!orreryEl || !orreryEl.isConnected) { orreryPlanets = []; orreryResume = null; }
        return;
      }
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      var target = paused ? 0 : 1;
      speedMul += (target - speedMul) * 0.08;
      if (speedMul > 0.002) {
        for (var i = 0; i < nodes.length; i++) nodes[i].angle += nodes[i].speed * dt * speedMul;
      }
      place();
      orreryRaf = requestAnimationFrame(tick);
    }
    orreryResume = function () {
      if (!orreryEl || !orreryEl.isConnected || orreryRaf || document.hidden || !canvasVis || REDUCED) return;
      lastTs = 0;
      orreryRaf = requestAnimationFrame(tick);
    };
    if (!document.hidden && canvasVis) orreryRaf = requestAnimationFrame(tick);
  }

  function bindHeroOrbitLens() {
    var stage = document.getElementById("heroOrrery") || document.querySelector(".hero-nexus-stage");
    if (!stage || stage.getAttribute("data-lens-bound") === "1") return;
    stage.setAttribute("data-lens-bound", "1");
    var core = document.getElementById("heroCoreLens"), body = document.getElementById("heroLensBody");
    if (!core || !body) return;
    var defaultHtml = body.innerHTML;
    function showNode(node) {
      var v = node.getAttribute("data-orbit-vendor") || "";
      var m = node.getAttribute("data-orbit-model") || "";
      var meta = node.getAttribute("data-orbit-meta") || "";
      var logo = node.getAttribute("data-orbit-logo") || "";
      core.classList.add("is-preview");
      body.innerHTML = '<div class="nexus-preview">' +
        (logo ? '<span class="nexus-pv-logo"><img src="' + esc(logo) + '" alt="" width="20" height="20"></span>' : '') +
        '<span class="nexus-pv-vendor">' + esc(v) + '</span>' +
        '<b class="nexus-pv-model">' + esc(m) + '</b>' +
        '<span class="nexus-pv-meta">' + esc(meta) + '</span></div>';
    }
    function reset() { core.classList.remove("is-preview"); body.innerHTML = defaultHtml; }
    stage.addEventListener("pointerover", function (e) { var n = e.target.closest && e.target.closest(".orbit-node"); if (n) showNode(n); });
    stage.addEventListener("focusin", function (e) { var n = e.target.closest && e.target.closest(".orbit-node"); if (n) showNode(n); });
    stage.addEventListener("pointerout", function (e) {
      var n = e.target.closest && e.target.closest(".orbit-node");
      if (n && (!e.relatedTarget || !n.contains(e.relatedTarget))) reset();
    });
    stage.addEventListener("focusout", function (e) { if (!stage.contains(e.relatedTarget)) reset(); });
  }

  function refresh() { mountOrrery(); mountHeroCanvas(); runCountUp(); bindHeroOrbitLens(); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { mountHeroCanvas(); if (orreryResume) orreryResume(); } });
  window.RB_FX = { refresh: refresh };
})();
