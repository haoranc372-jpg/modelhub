(function () {
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rafId = 0, canvasEl = null, canvasVis = true, heroIO = null, countIO = null;
  var orreryRaf = 0, orreryEl = null, orreryPlanets = [];
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function stopCanvas() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }

  function mountHeroCanvas() {
    var next = document.getElementById("rbHeroCanvas");
    if (!next) { stopCanvas(); canvasEl = null; return; }
    if (canvasEl === next && rafId) return;
    stopCanvas(); canvasEl = next;
    var ctx = next.getContext("2d"); if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = 0, h = 0, t = 0, lastTs = 0;
    function rand(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    // Uniform stratified 6x4 starfield: exact equal density (12 upper, 12 lower)
    var stars = Array.from({ length: 24 }, function (_, i) {
      var col = i % 6, row = Math.floor(i / 6);
      var anchor = (i === 4 || i === 19); // 1 upper, 1 lower
      return {
        x: (col + 0.15 + rand(i * 3.7 + 1.2) * 0.7) / 6,
        y: (row + 0.15 + rand(i * 7.1 + 2.3) * 0.7) / 4,
        r: anchor ? 1.45 : (0.6 + rand(i * 9.3) * 0.75),
        ph: rand(i * 11.4) * Math.PI * 2,
        sp: 0.65 + rand(i * 4.9) * 1.1,
        warm: i % 4 === 0,
        anchor: anchor
      };
    });
    var glUpper = { x0: 0.06, y0: 0.14, cx: 0.5, cy: 0.1, x1: 0.92, y1: 0.17, off: 0.12, tail: 0.16, rgb: [186, 230, 253] };
    var cnUpper = { x0: 0.04, y0: 0.3, cx: 0.42, cy: 0.19, x1: 0.84, y1: 0.155, off: 0.56, tail: 0.16, rgb: [253, 230, 138] };
    function bez(p0, p1, p2, u) { var m = 1 - u; return m * m * p0 + 2 * m * u * p1 + u * u * p2; }

    // Gravitational homing wisps: warm-gold -> CN models, silver-blue -> GL models
    var rrIdx = { cn: 0, gl: 0 };
    var absorptions = [];
    var wisps = [
      { region: "cn", rgb: [253, 230, 138], active: false, wait: 0.4 },
      { region: "gl", rgb: [186, 230, 253], active: false, wait: 1.5 },
      { region: "cn", rgb: [251, 191, 36], active: false, wait: 2.6 }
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
      wp.x = w * (wp.region === "cn" ? (0.08 + Math.random() * 0.24) : (0.18 + Math.random() * 0.24));
      wp.y = h * (0.86 + Math.random() * 0.12);
      var ang = (-0.52 + (Math.random() - 0.5) * 0.34);
      wp.vx = Math.cos(ang) * 190;
      wp.vy = Math.sin(ang) * 190;
    }
    function triggerAbsorb(wp, tx, ty) {
      absorptions.push({ x: tx, y: ty, rgb: wp.rgb, age: 0, dur: 0.65 });
      var el = wp.target && wp.target.el;
      if (el) {
        el.classList.remove("is-absorbing");
        void el.offsetWidth;
        el.classList.add("is-absorbing");
        clearTimeout(el._absTimer);
        el._absTimer = setTimeout(function () { el.classList.remove("is-absorbing"); }, 520);
      }
      wp.active = false;
      wp.target = null;
      wp.trail = [];
      wp.wait = 1.6 + Math.random() * 1.1;
    }

    function resize() {
      if (!canvasEl || !canvasEl.parentNode) return;
      var rect = canvasEl.parentNode.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width)); h = Math.max(1, Math.floor(rect.height));
      canvasEl.width = Math.floor(w * dpr); canvasEl.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    if (!window._rbResizeBound) { window._rbResizeBound = true; window.addEventListener("resize", function () { resize(); if (REDUCED) drawBg(0.5); }, { passive: true }); }

    function drawSimpleTrail(ptAt, u, tailLen, rgb, alpha) {
      var segs = 20;
      for (var s = 0; s < segs; s++) {
        var uA = Math.max(0, u - tailLen * (1 - s / segs)), uB = Math.max(0, u - tailLen * (1 - (s + 1) / segs));
        if (uB <= uA) continue;
        var a = ptAt(uA), b = ptAt(uB), f = (s + 1) / segs;
        ctx.strokeStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (f * f * 0.52 * alpha).toFixed(3) + ")";
        ctx.lineWidth = 0.4 + f * 0.95;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      var hd = ptAt(u);
      var glow = ctx.createRadialGradient(hd.x, hd.y, 0, hd.x, hd.y, 7);
      glow.addColorStop(0, "rgba(255,255,255," + (0.85 * alpha).toFixed(3) + ")");
      glow.addColorStop(0.4, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (0.38 * alpha).toFixed(3) + ")");
      glow.addColorStop(1, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hd.x, hd.y, 7, 0, Math.PI * 2); ctx.fill();
    }
    function drawBg(phase) {
      ctx.clearRect(0, 0, w, h);
      var haze = ctx.createRadialGradient(w * 0.68, h * 0.36, 20, w * 0.68, h * 0.36, Math.max(w * 0.42, 340));
      haze.addColorStop(0, "rgba(186,230,253,0.045)");
      haze.addColorStop(0.5, "rgba(251,191,36,0.018)");
      haze.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = haze; ctx.fillRect(0, 0, w, h);
      stars.forEach(function (st) {
        var tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(phase * st.sp * 5.2 + st.ph));
        var sx = st.x * w, sy = st.y * h, col = st.warm ? "253,230,138" : "226,232,240";
        ctx.fillStyle = "rgba(" + col + "," + (tw * (st.anchor ? 0.85 : 0.48)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(sx, sy, st.r, 0, Math.PI * 2); ctx.fill();
        if (st.anchor) {
          var arm = 4.5 + tw * 4.2;
          ctx.strokeStyle = "rgba(" + col + "," + (tw * 0.28).toFixed(3) + ")"; ctx.lineWidth = 0.7;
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
      var fg = document.getElementById("rbHeroFgCanvas"); if (!fg) return;
      var fCtx = fg.getContext("2d"); if (!fCtx) return;
      if (fg.width !== canvasEl.width || fg.height !== canvasEl.height) {
        fg.width = canvasEl.width; fg.height = canvasEl.height; fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      fCtx.clearRect(0, 0, w, h);
      wisps.forEach(function (wp) {
        if (!wp.active) { wp.wait -= dt; if (wp.wait <= 0 && orreryPlanets.length) spawnWisp(wp); return; }
        if (!wp.target) { wp.target = pickPlanet(wp.region); if (!wp.target) return; }
        wp.age += dt;
        var tx = wp.target.x, ty = wp.target.y;
        var dx = tx - wp.x, dy = ty - wp.y, dist = Math.hypot(dx, dy);
        if (dist < 17 || wp.age > 5.2) { triggerAbsorb(wp, tx, ty); return; }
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
      // Expanding optical absorption rings on model capture
      for (var k = absorptions.length - 1; k >= 0; k--) {
        var ab = absorptions[k]; ab.age += dt;
        var p = ab.age / ab.dur;
        if (p >= 1) { absorptions.splice(k, 1); continue; }
        var ease = 1 - Math.pow(1 - p, 2.5), rad = 12 + ease * 34;
        fCtx.strokeStyle = "rgba(" + ab.rgb[0] + "," + ab.rgb[1] + "," + ab.rgb[2] + "," + ((1 - p) * 0.72).toFixed(3) + ")";
        fCtx.lineWidth = 1.6 * (1 - p * 0.5);
        fCtx.beginPath(); fCtx.arc(ab.x, ab.y, rad, 0, Math.PI * 2); fCtx.stroke();
        var fl = fCtx.createRadialGradient(ab.x, ab.y, 0, ab.x, ab.y, 26 * (1 - p * 0.35));
        fl.addColorStop(0, "rgba(255,255,255," + ((1 - p) * 0.65).toFixed(3) + ")");
        fl.addColorStop(0.5, "rgba(" + ab.rgb[0] + "," + ab.rgb[1] + "," + ab.rgb[2] + "," + ((1 - p) * 0.32).toFixed(3) + ")");
        fl.addColorStop(1, "rgba(" + ab.rgb[0] + "," + ab.rgb[1] + "," + ab.rgb[2] + ",0)");
        fCtx.fillStyle = fl; fCtx.beginPath(); fCtx.arc(ab.x, ab.y, 26, 0, Math.PI * 2); fCtx.fill();
      }
    }
    if (REDUCED) { drawBg(0.5); return; }
    if ("IntersectionObserver" in window) {
      if (heroIO) heroIO.disconnect();
      heroIO = new IntersectionObserver(function (es) { canvasVis = es[0].isIntersecting; if (canvasVis && !rafId && !document.hidden) { lastTs = 0; draw(performance.now()); } });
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
    if (!stage) { if (orreryRaf) { cancelAnimationFrame(orreryRaf); orreryRaf = 0; } orreryEl = null; orreryPlanets = []; return; }
    if (orreryEl === stage && orreryRaf) return;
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
      var sz = Math.max(1, rect.width);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i], ca = Math.cos(n.angle), sa = Math.sin(n.angle);
        var x0 = n.rx * sz * ca, y0 = n.ry * sz * sa;
        var ct = Math.cos(n.tilt), st = Math.sin(n.tilt);
        var dx = x0 * ct - y0 * st, dy = x0 * st + y0 * ct;
        var depth = sa;
        var sc = 0.72 + (depth + 1) * 0.25;
        var op = 0.52 + (depth + 1) * 0.24;
        n.x = cx + dx; n.y = cy + dy; n.depth = depth;
        n.el.style.transform = "translate(-50%,-50%) translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ")";
        n.el.style.opacity = op.toFixed(3);
        n.el.style.zIndex = depth >= 0 ? "16" : "6";
        n.el.classList.toggle("is-front", depth > 0.25);
      }
    }
    place();
    if (REDUCED) return;
    function tick(ts) {
      if (!orreryEl || !orreryEl.isConnected) { orreryRaf = 0; orreryPlanets = []; return; }
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      var target = (paused || document.hidden) ? 0 : 1;
      speedMul += (target - speedMul) * 0.08;
      if (speedMul > 0.002) {
        for (var i = 0; i < nodes.length; i++) nodes[i].angle += nodes[i].speed * dt * speedMul;
      }
      place();
      orreryRaf = requestAnimationFrame(tick);
    }
    orreryRaf = requestAnimationFrame(tick);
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

  function bindBorderGlow() {
    if (REDUCED || window._rbGlowBound) return;
    window._rbGlowBound = true;
    var lastT = 0;
    document.addEventListener("pointermove", function (e) {
      var now = performance.now(); if (now - lastT < 16) return; lastT = now;
      var els = document.querySelectorAll(".rb-glow-card"); if (!els.length) return;
      var px = e.clientX, py = e.clientY;
      for (var i = 0; i < els.length; i++) {
        var el = els[i], r = el.getBoundingClientRect();
        if (r.bottom < -120 || r.top > window.innerHeight + 120) continue;
        var dx = Math.max(r.left - px, 0, px - r.right), dy = Math.max(r.top - py, 0, py - r.bottom);
        var outDist = Math.hypot(dx, dy);
        if (outDist > 140) { if (el.getAttribute("data-bg-on")) { el.removeAttribute("data-bg-on"); el.style.setProperty("--bg-edge", "0"); } continue; }
        var cx = r.left + r.width * 0.5, cy = r.top + r.height * 0.5;
        var rx = px - cx, ry = py - cy;
        var ang = Math.atan2(ry, rx) * 180 / Math.PI + 90;
        var edge = 0;
        if (outDist > 0) edge = Math.max(0, 1 - outDist / 140) * 0.55;
        else {
          var kx = r.width ? Math.abs(rx) / (r.width * 0.5) : 0;
          var ky = r.height ? Math.abs(ry) / (r.height * 0.5) : 0;
          edge = Math.min(1, Math.max(0, (Math.max(kx, ky) - 0.35) / 0.65));
        }
        el.setAttribute("data-bg-on", "1");
        el.style.setProperty("--bg-angle", ang.toFixed(1) + "deg");
        el.style.setProperty("--bg-edge", edge.toFixed(3));
        el.style.setProperty("--bg-x", (((px - r.left) / Math.max(1, r.width)) * 100).toFixed(1) + "%");
        el.style.setProperty("--bg-y", (((py - r.top) / Math.max(1, r.height)) * 100).toFixed(1) + "%");
      }
    }, { passive: true });
  }

  function bindMagicBento() {
    if (REDUCED || window._rbBentoBound) return;
    window._rbBentoBound = true;
    document.addEventListener("pointerenter", function (e) {
      var card = e.target && e.target.closest && e.target.closest(".rb-bento-card");
      if (!card || card._rbSpecks) return;
      var box = document.createElement("span"); box.className = "rb-specks"; box.setAttribute("aria-hidden", "true");
      for (var i = 0; i < 5; i++) {
        var sp = document.createElement("i"); sp.className = "rb-speck";
        sp.style.left = (12 + Math.random() * 76).toFixed(1) + "%";
        sp.style.top = (25 + Math.random() * 62).toFixed(1) + "%";
        sp.style.animationDelay = (i * 0.14).toFixed(2) + "s";
        box.appendChild(sp);
      }
      card.appendChild(box); card._rbSpecks = box;
    }, true);
    document.addEventListener("pointerleave", function (e) {
      var card = e.target && e.target.closest && e.target.closest(".rb-bento-card");
      if (!card || !card._rbSpecks || (e.relatedTarget && card.contains(e.relatedTarget))) return;
      card._rbSpecks.remove(); card._rbSpecks = null;
    }, true);
    document.addEventListener("pointerdown", function (e) {
      var card = e.target && e.target.closest && e.target.closest(".rb-bento-card");
      if (!card) return;
      var r = card.getBoundingClientRect(), rp = document.createElement("span");
      rp.className = "rb-ripple"; rp.setAttribute("aria-hidden", "true");
      rp.style.left = (e.clientX - r.left).toFixed(1) + "px";
      rp.style.top = (e.clientY - r.top).toFixed(1) + "px";
      card.appendChild(rp); setTimeout(function () { rp.remove(); }, 580);
    }, { passive: true });
  }

  function refresh() { mountOrrery(); mountHeroCanvas(); runCountUp(); bindHeroOrbitLens(); bindBorderGlow(); bindMagicBento(); if (window.RB_VERBATIM) window.RB_VERBATIM.mount(); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) mountHeroCanvas(); });
  window.RB_FX = { refresh: refresh };
})();
