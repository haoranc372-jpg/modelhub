/* Lightweight 3D Planetary Orrery Controller (for compact light-mode hero accent) */
(function () {
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var orreryRaf = 0, orreryEl = null;
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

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
        var depth = sa;
        var sc = 0.78 + (depth + 1) * 0.18;
        var op = 0.62 + (depth + 1) * 0.19;
        n.el.style.transform = "translate(-50%,-50%) translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ")";
        n.el.style.opacity = op.toFixed(3);
        n.el.style.zIndex = depth >= 0 ? "16" : "6";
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
    var stage = document.getElementById("heroOrrery");
    if (!stage || stage.getAttribute("data-lens-bound") === "1") return;
    stage.setAttribute("data-lens-bound", "1");
    var core = document.getElementById("heroCoreLens"), body = document.getElementById("heroLensBody");
    if (!core || !body) return;
    var defaultHtml = body.innerHTML;
    function showNode(node) {
      var v = node.getAttribute("data-orbit-vendor") || "";
      var m = node.getAttribute("data-orbit-model") || "";
      var logo = node.getAttribute("data-orbit-logo") || "";
      core.classList.add("is-preview");
      body.innerHTML = '<div class="nexus-preview">' +
        (logo ? '<span class="nexus-pv-logo"><img src="' + esc(logo) + '" alt="" width="14" height="14"></span>' : '') +
        '<span class="nexus-pv-vendor">' + esc(v) + '</span>' +
        '<b class="nexus-pv-model">' + esc(m) + '</b></div>';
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

  function refresh() { mountOrrery(); bindHeroOrbitLens(); }
  window.RB_FX = { refresh: refresh };
})();
