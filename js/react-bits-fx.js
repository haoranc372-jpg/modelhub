(function () {
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SPOT_SEL = ".tool-card,.quick-card,.rail-panel,.panel,.bento-kpi,.chat-bento-card,.oss-card,.vendor-rank-card,.cn-model-row,.empty-compact";
  var TILT_SEL = ".tool-card,.quick-card,.bento-kpi,.chat-bento-card";
  var rafId = 0, canvasEl = null, canvasVis = true, heroIO = null, countIO = null;
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function stopCanvas() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
  function mountHeroCanvas() {
    var next = document.getElementById("rbHeroCanvas");
    if (!next || REDUCED) { stopCanvas(); canvasEl = null; return; }
    if (canvasEl === next && rafId) return;
    stopCanvas(); canvasEl = next;
    var ctx = next.getContext("2d"); if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = 0, h = 0, t = 0;
    function resize() {
      if (!canvasEl || !canvasEl.parentNode) return;
      var rect = canvasEl.parentNode.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width)); h = Math.max(1, Math.floor(rect.height));
      canvasEl.width = Math.floor(w * dpr); canvasEl.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    if (!window._rbResizeBound) { window._rbResizeBound = true; window.addEventListener("resize", resize, { passive: true }); }
    if ("IntersectionObserver" in window) {
      if (heroIO) heroIO.disconnect();
      heroIO = new IntersectionObserver(function (es) { canvasVis = es[0].isIntersecting; if (canvasVis && !rafId && !document.hidden) draw(); });
      heroIO.observe(next);
    }
    function draw() {
      if (!canvasEl || !canvasEl.isConnected || !canvasVis || document.hidden) { rafId = 0; return; }
      t += 0.0045; ctx.clearRect(0, 0, w, h);
      var cx = w * 0.72 + Math.sin(t * 0.9) * 18, cy = h * 0.44 + Math.cos(t * 0.7) * 12;
      var g = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.46);
      g.addColorStop(0, "rgba(219,234,254,0.065)");
      g.addColorStop(0.45, "rgba(148,163,184,0.025)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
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

  function bindHeroOrbitLens() {
    var stage = document.querySelector(".hero-nexus-stage");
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

  function refresh() { tagSpotCards(); mountHeroCanvas(); runCountUp(); bindHeroOrbitLens(); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) mountHeroCanvas(); });
  bindPointerFx();
  window.RB_FX = { refresh: refresh };
})();
