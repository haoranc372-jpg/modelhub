(function () {
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SPOT_SEL = ".tool-card,.quick-card,.rail-panel,.panel,.bento-kpi,.chat-bento-card,.oss-card,.vendor-rank-card,.cn-model-row,.empty-compact";
  var TILT_SEL = ".tool-card,.quick-card,.bento-kpi,.chat-bento-card";
  var rafId = 0, canvasEl = null, canvasVis = true, heroIO = null, countIO = null;
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function stopCanvas() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
  function mountHeroCanvas() {
    var next = document.getElementById("rbHeroCanvas");
    if (!next) { stopCanvas(); canvasEl = null; return; }
    if (canvasEl === next && rafId) return;
    stopCanvas(); canvasEl = next;
    var ctx = next.getContext("2d"); if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = 0, h = 0, t = 0;
    function rand(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    var stars = Array.from({ length: 68 }, function (_, i) {
      var upper = i < 48;
      return {
        x: rand(i * 3.1),
        y: upper ? (0.02 + rand(i * 7.3) * 0.44) : (0.44 + rand(i * 5.7) * 0.52),
        r: i < 6 ? (1.45 + rand(i * 2.3) * 0.55) : (0.5 + rand(i * 9.1) * 1.05),
        ph: rand(i * 11.4) * Math.PI * 2,
        sp: 0.7 + rand(i * 4.9) * 1.6,
        warm: i % 5 === 0,
        anchor: i < 6
      };
    });
    var glStreams = [
      { y0: 0.14, y1: 0.18, x0: 0.04, x1: 0.96, spd: 0.00145, off: 0.0, tail: 0.17, color: [186, 230, 253] },
      { y0: 0.21, y1: 0.25, x0: 0.02, x1: 0.98, spd: 0.00118, off: 0.52, tail: 0.14, color: [224, 242, 254] }
    ];
    var cnStreams = [
      { x0: 0.02, y0: 0.44, cx: 0.42, cy: 0.26, x1: 0.88, y1: 0.17, spd: 0.00182, off: 0.14, tail: 0.2, color: [253, 230, 138] },
      { x0: 0.08, y0: 0.5, cx: 0.48, cy: 0.3, x1: 0.93, y1: 0.21, spd: 0.00166, off: 0.48, tail: 0.18, color: [251, 191, 36] },
      { x0: 0.0, y0: 0.38, cx: 0.36, cy: 0.21, x1: 0.79, y1: 0.155, spd: 0.00195, off: 0.78, tail: 0.16, color: [254, 243, 199] }
    ];
    function bez(p0, p1, p2, u) { var m = 1 - u; return m * m * p0 + 2 * m * u * p1 + u * u * p2; }
    function easePursuit(u) { return u < 0.75 ? Math.pow(u / 0.75, 1.45) * 0.78 : (0.78 + (u - 0.75) / 0.25 * 0.22); }
    function resize() {
      if (!canvasEl || !canvasEl.parentNode) return;
      var rect = canvasEl.parentNode.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width)); h = Math.max(1, Math.floor(rect.height));
      canvasEl.width = Math.floor(w * dpr); canvasEl.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    if (!window._rbResizeBound) { window._rbResizeBound = true; window.addEventListener("resize", function () { resize(); if (REDUCED) renderFrame(0.62); }, { passive: true }); }
    function drawTrail(ptAt, u, tailLen, rgb, alphaMul) {
      var segs = 26;
      for (var s = 0; s < segs; s++) {
        var uA = Math.max(0, u - tailLen * (1 - s / segs));
        var uB = Math.max(0, u - tailLen * (1 - (s + 1) / segs));
        if (uB <= uA) continue;
        var a = ptAt(uA), b = ptAt(uB), f = (s + 1) / segs;
        ctx.strokeStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (f * f * 0.78 * alphaMul).toFixed(3) + ")";
        ctx.lineWidth = 0.6 + f * 1.55;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      var head = ptAt(u);
      var glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 16);
      glow.addColorStop(0, "rgba(255,255,255," + (0.92 * alphaMul).toFixed(3) + ")");
      glow.addColorStop(0.28, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (0.62 * alphaMul).toFixed(3) + ")");
      glow.addColorStop(1, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(head.x, head.y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255," + (0.95 * alphaMul).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(head.x, head.y, 1.85, 0, Math.PI * 2); ctx.fill();
      return head;
    }
    function renderFrame(phase) {
      ctx.clearRect(0, 0, w, h);
      // Soft atmospheric horizon glow
      var haze = ctx.createRadialGradient(w * 0.56, h * 0.16, 10, w * 0.56, h * 0.16, Math.max(w * 0.5, 420));
      haze.addColorStop(0, "rgba(186,230,253,0.065)");
      haze.addColorStop(0.42, "rgba(251,191,36,0.025)");
      haze.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = haze; ctx.fillRect(0, 0, w, h);
      // Subtle constellation hairlines in upper sky
      ctx.strokeStyle = "rgba(226,232,240,0.055)"; ctx.lineWidth = 0.65;
      for (var i = 0; i < 20; i++) {
        for (var j = i + 1; j < 22; j++) {
          var dx = (stars[i].x - stars[j].x) * w, dy = (stars[i].y - stars[j].y) * h;
          if (dx * dx + dy * dy < 15000) {
            ctx.beginPath(); ctx.moveTo(stars[i].x * w, stars[i].y * h); ctx.lineTo(stars[j].x * w, stars[j].y * h); ctx.stroke();
          }
        }
      }
      // Twinkling stars & delicate optical cross-flares
      stars.forEach(function (st) {
        var tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(phase * st.sp * 6.2 + st.ph));
        var sx = st.x * w, sy = st.y * h;
        var col = st.warm ? "253,230,138" : "226,232,240";
        ctx.fillStyle = "rgba(" + col + "," + (tw * (st.anchor ? 0.92 : 0.62)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(sx, sy, st.r, 0, Math.PI * 2); ctx.fill();
        if (st.anchor) {
          var arm = 5 + tw * 5;
          ctx.strokeStyle = "rgba(" + col + "," + (tw * 0.34).toFixed(3) + ")";
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(sx - arm, sy); ctx.lineTo(sx + arm, sy); ctx.moveTo(sx, sy - arm); ctx.lineTo(sx, sy + arm); ctx.stroke();
        }
      });
      // Faint guide arcs for overseas frontier & Chinese pursuit trajectories
      ctx.setLineDash([2, 9]); ctx.lineWidth = 0.75;
      glStreams.forEach(function (tr) {
        ctx.strokeStyle = "rgba(186,230,253,0.11)";
        ctx.beginPath(); ctx.moveTo(tr.x0 * w, tr.y0 * h); ctx.quadraticCurveTo(0.5 * w, (tr.y0 - 0.05) * h, tr.x1 * w, tr.y1 * h); ctx.stroke();
      });
      cnStreams.forEach(function (tr) {
        ctx.strokeStyle = "rgba(253,230,138,0.11)";
        ctx.beginPath(); ctx.moveTo(tr.x0 * w, tr.y0 * h); ctx.quadraticCurveTo(tr.cx * w, tr.cy * h, tr.x1 * w, tr.y1 * h); ctx.stroke();
      });
      ctx.setLineDash([]);
      // Animated comets: cool silver frontier stream
      glStreams.forEach(function (tr) {
        var u = (phase * (tr.spd / 0.00145) + tr.off) % 1;
        var fade = u < 0.08 ? u / 0.08 : (u > 0.9 ? (1 - u) / 0.1 : 1);
        drawTrail(function (uu) {
          return { x: bez(tr.x0, 0.5, tr.x1, uu) * w, y: bez(tr.y0, tr.y0 - 0.05, tr.y1, uu) * h };
        }, u, tr.tail, tr.color, fade * 0.88);
      });
      // Animated comets: accelerating warm dawn-gold catch-up stream + convergence bloom
      cnStreams.forEach(function (tr) {
        var raw = (phase * (tr.spd / 0.00145) + tr.off) % 1;
        var u = easePursuit(raw);
        var fade = raw < 0.08 ? raw / 0.08 : (raw > 0.88 ? (1 - raw) / 0.12 : 1);
        var head = drawTrail(function (uu) {
          return { x: bez(tr.x0, tr.cx, tr.x1, uu) * w, y: bez(tr.y0, tr.cy, tr.y1, uu) * h };
        }, u, tr.tail, tr.color, fade);
        if (u > 0.72) {
          var burst = Math.sin(Math.min(1, (u - 0.72) / 0.28) * Math.PI);
          var bg = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 34);
          bg.addColorStop(0, "rgba(255,251,235," + (0.28 * burst).toFixed(3) + ")");
          bg.addColorStop(0.5, "rgba(251,191,36," + (0.14 * burst).toFixed(3) + ")");
          bg.addColorStop(1, "rgba(186,230,253,0)");
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(head.x, head.y, 34, 0, Math.PI * 2); ctx.fill();
        }
      });
      if (canvasEl && canvasEl.parentNode) {
        var fg = document.getElementById("rbHeroFgCanvas");
        if (fg) {
          var fCtx = fg.getContext("2d");
          if (fCtx) {
            if (fg.width !== canvasEl.width || fg.height !== canvasEl.height) {
              fg.width = canvasEl.width; fg.height = canvasEl.height;
              fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            fCtx.clearRect(0, 0, w, h);
            var fgStreams = [
              { x0: 0.14, y0: 0.72, cx: 0.54, cy: 0.28, x1: 0.96, y1: 0.24, spd: 1.24, off: 0.18, tail: 0.22, rgb: [253, 230, 138] },
              { x0: 0.36, y0: 0.86, cx: 0.68, cy: 0.44, x1: 0.99, y1: 0.54, spd: 1.06, off: 0.64, tail: 0.19, rgb: [186, 230, 253] }
            ];
            fgStreams.forEach(function (fs) {
              var raw = (phase * fs.spd + fs.off) % 1;
              var u = easePursuit(raw);
              var alpha = (raw < 0.08 ? raw / 0.08 : (raw > 0.86 ? (1 - raw) / 0.14 : 1)) * 0.92;
              var ptAt = function (uu) { return { x: bez(fs.x0, fs.cx, fs.x1, uu) * w, y: bez(fs.y0, fs.cy, fs.y1, uu) * h }; };
              for (var s = 0; s < 24; s++) {
                var uA = Math.max(0, u - fs.tail * (1 - s / 24));
                var uB = Math.max(0, u - fs.tail * (1 - (s + 1) / 24));
                if (uB <= uA) continue;
                var a = ptAt(uA), b = ptAt(uB), f = (s + 1) / 24;
                fCtx.strokeStyle = "rgba(" + fs.rgb[0] + "," + fs.rgb[1] + "," + fs.rgb[2] + "," + (f * f * 0.85 * alpha).toFixed(3) + ")";
                fCtx.lineWidth = 0.7 + f * 1.9;
                fCtx.beginPath(); fCtx.moveTo(a.x, a.y); fCtx.lineTo(b.x, b.y); fCtx.stroke();
              }
              var hd = ptAt(u);
              var hg = fCtx.createRadialGradient(hd.x, hd.y, 0, hd.x, hd.y, 20);
              hg.addColorStop(0, "rgba(255,255,255," + (0.95 * alpha).toFixed(3) + ")");
              hg.addColorStop(0.32, "rgba(" + fs.rgb[0] + "," + fs.rgb[1] + "," + fs.rgb[2] + "," + (0.65 * alpha).toFixed(3) + ")");
              hg.addColorStop(1, "rgba(" + fs.rgb[0] + "," + fs.rgb[1] + "," + fs.rgb[2] + ",0)");
              fCtx.fillStyle = hg; fCtx.beginPath(); fCtx.arc(hd.x, hd.y, 20, 0, Math.PI * 2); fCtx.fill();
              fCtx.fillStyle = "rgba(255,255,255," + alpha.toFixed(3) + ")";
              fCtx.beginPath(); fCtx.arc(hd.x, hd.y, 2.0, 0, Math.PI * 2); fCtx.fill();
            });
          }
        }
      }
    }
    if (REDUCED) { renderFrame(0.62); return; }
    if ("IntersectionObserver" in window) {
      if (heroIO) heroIO.disconnect();
      heroIO = new IntersectionObserver(function (es) { canvasVis = es[0].isIntersecting; if (canvasVis && !rafId && !document.hidden) draw(); });
      heroIO.observe(next);
    }
    function draw() {
      if (!canvasEl || !canvasEl.isConnected || !canvasVis || document.hidden) { rafId = 0; return; }
      t += 0.0024;
      renderFrame(t);
      rafId = requestAnimationFrame(draw);
    }
    draw();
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

  var orreryRaf = 0, orreryEl = null;
  function mountOrrery() {
    var stage = document.getElementById("heroOrrery");
    if (!stage) { if (orreryRaf) { cancelAnimationFrame(orreryRaf); orreryRaf = 0; } orreryEl = null; return; }
    if (orreryEl === stage && orreryRaf) return;
    if (orreryRaf) { cancelAnimationFrame(orreryRaf); orreryRaf = 0; }
    orreryEl = stage;
    var nodes = Array.prototype.slice.call(stage.querySelectorAll(".planet-node")).map(function (el) {
      return {
        el: el,
        rx: parseFloat(el.getAttribute("data-rx")) || 0.35,
        ry: parseFloat(el.getAttribute("data-ry")) || 0.14,
        tilt: (parseFloat(el.getAttribute("data-tilt")) || 0) * Math.PI / 180,
        speed: parseFloat(el.getAttribute("data-speed")) || 0.35,
        angle: parseFloat(el.getAttribute("data-phase")) || 0
      };
    });
    var paused = false, speedMul = 1, lastTs = 0;
    stage.addEventListener("pointerenter", function () { paused = true; });
    stage.addEventListener("pointerleave", function () { paused = false; });
    function place() {
      var rect = stage.getBoundingClientRect();
      var sz = Math.max(1, rect.width);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i], ca = Math.cos(n.angle), sa = Math.sin(n.angle);
        var x0 = n.rx * sz * ca, y0 = n.ry * sz * sa;
        var ct = Math.cos(n.tilt), st = Math.sin(n.tilt);
        var dx = x0 * ct - y0 * st, dy = x0 * st + y0 * ct;
        var depth = sa; // -1 back (behind Sun), +1 front (in front of Sun)
        var sc = 0.72 + (depth + 1) * 0.25;
        var op = 0.52 + (depth + 1) * 0.24;
        n.el.style.transform = "translate(-50%,-50%) translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ")";
        n.el.style.opacity = op.toFixed(3);
        n.el.style.zIndex = depth >= 0 ? "16" : "6";
        n.el.classList.toggle("is-front", depth > 0.25);
      }
    }
    place();
    if (REDUCED) return;
    function tick(ts) {
      if (!orreryEl || !orreryEl.isConnected) { orreryRaf = 0; return; }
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

  function tagSpotCards() {
    document.querySelectorAll(SPOT_SEL).forEach(function (el) { el.classList.add("rb-spot"); });
  }
  function bindPointerFx() {
    if (REDUCED) return;
    var activeTilt = null, activeMag = null;
    document.addEventListener("pointermove", function (e) {
      var x = e.clientX, y = e.clientY;
      var spots = document.querySelectorAll(".rb-spot");
      for (var i = 0; i < spots.length; i++) {
        var el = spots[i], r = el.getBoundingClientRect();
        if (r.bottom < -120 || r.top > window.innerHeight + 120) continue;
        var near = x > r.left - 110 && x < r.right + 110 && y > r.top - 110 && y < r.bottom + 110;
        if (near) {
          el.style.setProperty("--rx", (x - r.left).toFixed(1) + "px");
          el.style.setProperty("--ry", (y - r.top).toFixed(1) + "px");
          el.style.setProperty("--rop", "1");
        } else if (el.style.getPropertyValue("--rop") === "1") {
          el.style.setProperty("--rop", "0");
        }
      }
      var tilt = e.target.closest && e.target.closest(TILT_SEL);
      if (activeTilt && activeTilt !== tilt) { activeTilt.style.transform = ""; activeTilt = null; }
      if (tilt) {
        activeTilt = tilt;
        var tr = tilt.getBoundingClientRect();
        var nx = ((x - tr.left) / Math.max(1, tr.width) - 0.5) * 2;
        var ny = ((y - tr.top) / Math.max(1, tr.height) - 0.5) * 2;
        tilt.style.transform = "perspective(1000px) rotateX(" + (-ny * 1.5).toFixed(2) + "deg) rotateY(" + (nx * 1.6).toFixed(2) + "deg) translateY(-1.5px)";
      }
      var mag = e.target.closest && e.target.closest(".btn-primary,[data-rb-magnet]");
      if (activeMag && activeMag !== mag) { activeMag.style.transform = ""; activeMag = null; }
      if (mag) {
        activeMag = mag;
        var mr = mag.getBoundingClientRect();
        var dx = ((x - mr.left) / Math.max(1, mr.width) - 0.5) * 4;
        var dy = ((y - mr.top) / Math.max(1, mr.height) - 0.5) * 3;
        mag.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
      }
    }, { passive: true });
    document.addEventListener("pointerleave", function () {
      if (activeTilt) { activeTilt.style.transform = ""; activeTilt = null; }
      if (activeMag) { activeMag.style.transform = ""; activeMag = null; }
    });
  }

  function refresh() { tagSpotCards(); mountHeroCanvas(); mountOrrery(); runCountUp(); bindHeroOrbitLens(); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) mountHeroCanvas(); });
  bindPointerFx();
  window.RB_FX = { refresh: refresh };
})();
