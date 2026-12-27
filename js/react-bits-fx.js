(function () {
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SPOT_SEL = ".tool-card,.quick-card,.rail-panel,.panel,.bento-kpi,.chat-bento-card,.oss-card,.vendor-rank-card,.cn-model-row,.empty-compact";
  var TILT_SEL = ".tool-card,.quick-card,.bento-kpi,.chat-bento-card";
  var rafId = 0, canvasEl = null, canvasVis = true, heroIO = null, countIO = null;

  function stopCanvas() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
  function mountHeroCanvas() {
    var next = document.getElementById("rbHeroCanvas");
    if (!next || REDUCED) { stopCanvas(); canvasEl = null; return; }
    if (canvasEl === next && rafId) return;
    stopCanvas(); canvasEl = next;
    var ctx = next.getContext("2d"); if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = 0, h = 0, t = 0;
    var pts = Array.from({ length: 28 }, function (_, i) {
      return { x: (i * 0.137) % 1, y: (i * 0.293) % 1, r: 0.7 + (i % 3) * 0.45, vx: ((i % 2 ? 1 : -1) * (0.00018 + (i % 5) * 0.00004)), vy: -0.00012 - (i % 4) * 0.00003, a: 0.18 + (i % 5) * 0.06 };
    });
    function resize() {
      if (!canvasEl || !canvasEl.parentNode) return;
      var rect = canvasEl.parentNode.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width)); h = Math.max(1, Math.floor(rect.height));
      canvasEl.width = Math.floor(w * dpr); canvasEl.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    if (!window._rbResizeBound) { window._rbResizeBound = true; window.addEventListener("resize", function () { if (canvasEl) { var r = canvasEl.parentNode && canvasEl.parentNode.getBoundingClientRect(); if (r) { w = Math.max(1, Math.floor(r.width)); h = Math.max(1, Math.floor(r.height)); canvasEl.width = Math.floor(w * dpr); canvasEl.height = Math.floor(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); } } }, { passive: true }); }
    if ("IntersectionObserver" in window) {
      if (heroIO) heroIO.disconnect();
      heroIO = new IntersectionObserver(function (es) { canvasVis = es[0].isIntersecting; if (canvasVis && !rafId && !document.hidden) draw(); });
      heroIO.observe(next);
    }
    function draw() {
      if (!canvasEl || !canvasEl.isConnected || !canvasVis || document.hidden) { rafId = 0; return; }
      t += 0.008; ctx.clearRect(0, 0, w, h);
      for (var k = 0; k < 3; k++) {
        ctx.beginPath();
        var base = h * (0.28 + k * 0.22), amp = 28 + k * 14, freq = 0.0022 + k * 0.0005;
        ctx.moveTo(0, base);
        for (var x = 0; x <= w; x += 24) {
          var y = base + Math.sin(x * freq + t * (1 + k * 0.3) + k * 1.9) * amp + Math.cos(x * freq * 0.6 - t * 0.7) * (amp * 0.45);
          ctx.lineTo(x, y);
        }
        var g = ctx.createLinearGradient(0, base - 40, w, base + 40);
        g.addColorStop(0, "rgba(148,163,184,0)");
        g.addColorStop(0.45, k === 1 ? "rgba(147,197,253,0.11)" : "rgba(226,232,240,0.065)");
        g.addColorStop(0.75, k === 2 ? "rgba(110,231,183,0.055)" : "rgba(186,230,253,0.05)");
        g.addColorStop(1, "rgba(148,163,184,0)");
        ctx.strokeStyle = g; ctx.lineWidth = k === 1 ? 1.5 : 1.1; ctx.stroke();
      }
      pts.forEach(function (p) {
        p.x = (p.x + p.vx + 1) % 1; p.y = (p.y + p.vy + 1) % 1;
        ctx.fillStyle = "rgba(226,232,240," + p.a + ")";
        ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); ctx.fill();
      });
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
      var st = performance.now(), dur = 760;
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

  var CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-_.";
  function bindDecryptedText() {
    document.addEventListener("pointerenter", function (e) {
      if (REDUCED || !e.target || !e.target.closest) return;
      var el = e.target.closest(".model-ver-id");
      if (!el || el.getAttribute("data-dec-busy") === "1") return;
      var orig = el.getAttribute("data-orig") || el.textContent;
      if (!orig || orig.length > 48) return;
      el.setAttribute("data-orig", orig); el.setAttribute("data-dec-busy", "1");
      var f = 0, total = 9;
      var iv = setInterval(function () {
        f++; var lock = Math.floor((f / total) * orig.length);
        var s = "";
        for (var i = 0; i < orig.length; i++) s += (i < lock || orig[i] === " " || orig[i] === "·") ? orig[i] : CHARS[Math.floor(Math.random() * CHARS.length)];
        el.textContent = s;
        if (f >= total) { clearInterval(iv); el.textContent = orig; el.setAttribute("data-dec-busy", "0"); }
      }, 24);
    }, true);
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
        var near = x > r.left - 120 && x < r.right + 120 && y > r.top - 120 && y < r.bottom + 120;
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
        tilt.style.transform = "perspective(900px) rotateX(" + (-ny * 2.8).toFixed(2) + "deg) rotateY(" + (nx * 3.2).toFixed(2) + "deg) translateY(-2px)";
      }
      var mag = e.target.closest && e.target.closest(".btn-primary,[data-rb-magnet]");
      if (activeMag && activeMag !== mag) { activeMag.style.transform = ""; activeMag = null; }
      if (mag) {
        activeMag = mag;
        var mr = mag.getBoundingClientRect();
        var dx = ((x - mr.left) / Math.max(1, mr.width) - 0.5) * 6;
        var dy = ((y - mr.top) / Math.max(1, mr.height) - 0.5) * 4.5;
        mag.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
      }
    }, { passive: true });
    document.addEventListener("pointerleave", function () {
      if (activeTilt) { activeTilt.style.transform = ""; activeTilt = null; }
      if (activeMag) { activeMag.style.transform = ""; activeMag = null; }
    });
  }

  var DOCK_ITEMS = [
    { key: "home", href: "#/", label: "首页", icon: "M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1z" },
    { key: "chat", href: "#/chat", label: "聊天广场", icon: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" },
    { key: "cn-light", href: "#/cn-light", label: "国模之光", icon: "M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" },
    { key: "models", href: "#/models", label: "最新模型", icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5" },
    { key: "plugins", href: "#/plugins", label: "插件开源", icon: "M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" },
    { key: "compare", href: "#/compare", label: "模型对比", icon: "M4 19h16M7 15V9M12 15V5M17 15v-4" },
    { key: "top", href: "#top", label: "回到顶部", icon: "M12 19V5M5 12l7-7 7 7" }
  ];
  function mountDock() {
    if (document.getElementById("rbDock")) return;
    var dock = document.createElement("nav");
    dock.id = "rbDock"; dock.className = "rb-dock"; dock.setAttribute("aria-label", "快捷导航栏");
    dock.innerHTML = DOCK_ITEMS.map(function (it) {
      var svg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + it.icon + '"/></svg>';
      return it.key === "top"
        ? '<button type="button" class="rb-dock-item" data-dock-key="top" aria-label="回到顶部">' + svg + '<span class="rb-dock-tip">' + it.label + '</span></button>'
        : '<a class="rb-dock-item" data-dock-key="' + it.key + '" href="' + it.href + '" aria-label="' + it.label + '">' + svg + '<span class="rb-dock-tip">' + it.label + '</span></a>';
    }).join("");
    document.body.appendChild(dock);
    dock.addEventListener("click", function (e) { if (e.target.closest("[data-dock-key='top']")) window.scrollTo({ top: 0, behavior: "smooth" }); });
    if (!REDUCED) {
      dock.addEventListener("pointermove", function (e) {
        dock.querySelectorAll(".rb-dock-item").forEach(function (btn) {
          var r = btn.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2));
          var sc = 1 + Math.max(0, 0.36 * Math.exp(-(d * d) / 4800));
          btn.style.setProperty("--dock-scale", sc.toFixed(3));
        });
      }, { passive: true });
      dock.addEventListener("pointerleave", function () {
        dock.querySelectorAll(".rb-dock-item").forEach(function (btn) { btn.style.setProperty("--dock-scale", "1"); });
      });
    }
  }
  function syncDock() {
    var h = location.hash || "#/", isChat = /^#\/chat/.test(h);
    document.body.classList.toggle("is-chat", isChat);
    var cur = (h === "#/" || h === "#" || h === "") ? "home" : (h.indexOf("#/chat") === 0 ? "chat" : (h.indexOf("#/cn-light") === 0 ? "cn-light" : ((h.indexOf("#/models") === 0 || h.indexOf("#/radar") === 0) ? "models" : (h.indexOf("#/plugins") === 0 ? "plugins" : (h.indexOf("#/compare") === 0 ? "compare" : "")))));
    document.querySelectorAll("#rbDock .rb-dock-item").forEach(function (el) {
      el.classList.toggle("active", el.getAttribute("data-dock-key") === cur);
    });
  }
  function refresh() { tagSpotCards(); mountHeroCanvas(); runCountUp(); mountDock(); syncDock(); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) mountHeroCanvas(); });
  bindDecryptedText(); bindPointerFx();
  window.RB_FX = { refresh: refresh };
})();
