(function () {
  var st = { tab: "vendor", vendor: "all", rateTarget: "", draftScore: 5, draftTags: [], draftComment: "", root: null };
  var TAG_POOL = ["代码能打", "性价比高", "中文自然", "响应飞快", "长文稳健", "工具调用强", "偶有幻觉", "高峰限流"];
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function cnModels() { var lv = window.LIVE_SYNC ? window.LIVE_SYNC.getData() : (window.OFFICIAL_MODELS_SNAPSHOT || {}); return (lv.officialModels || []).filter(function (m) { return m.cat === "llm-cn"; }); }
  function allRatings() { return window.AUTH_HUB ? window.AUTH_HUB.getRatings() : []; }
  function topTags(list) {
    var cnt = {};
    list.forEach(function (r) { (r.tags || []).forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); });
    return Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 3);
  }
  function calcStats(list) {
    if (!list.length) return { avg: null, count: 0, tags: [] };
    var sum = list.reduce(function (s, r) { return s + (Number(r.score) || 0); }, 0);
    return { avg: Number((sum / list.length).toFixed(2)), count: list.length, tags: topTags(list) };
  }
  function vendorRows() {
    var ms = cnModels(), rs = allRatings(), map = {};
    ms.forEach(function (m) {
      if (!map[m.vendorKey]) map[m.vendorKey] = { vendorKey: m.vendorKey, maker: m.maker, logo: m.logo, models: [] };
      map[m.vendorKey].models.push(m);
    });
    return Object.keys(map).map(function (vk) {
      var v = map[vk], vr = rs.filter(function (r) { return r.vendorKey === vk; });
      var s = calcStats(vr);
      var bestModel = v.models.slice().sort(function (a, b) {
        var sa = calcStats(vr.filter(function (x) { return x.modelId === a.modelId; })).avg || 0;
        var sb = calcStats(vr.filter(function (x) { return x.modelId === b.modelId; })).avg || 0;
        return sb - sa;
      })[0];
      return Object.assign(v, { avg: s.avg, count: s.count, tags: s.tags, bestModel: bestModel });
    }).sort(function (a, b) {
      if ((b.avg || 0) !== (a.avg || 0)) return (b.avg || 0) - (a.avg || 0);
      if (b.count !== a.count) return b.count - a.count;
      return a.maker.localeCompare(b.maker);
    });
  }
  function rateFormHtml(model, inline) {
    var stars = [1, 2, 3, 4, 5].map(function (n) {
      return '<button type="button" class="star-pick' + (st.draftScore >= n ? " on" : "") + '" data-cn-star="' + n + '" aria-label="' + n + ' 星">★</button>';
    }).join("");
    var tags = TAG_POOL.map(function (t) {
      var on = st.draftTags.indexOf(t) !== -1;
      return '<button type="button" class="tag-pick' + (on ? " on" : "") + '" data-cn-tag="' + esc(t) + '">' + esc(t) + '</button>';
    }).join("");
    return '<form class="rate-panel' + (inline ? " inline" : "") + '" data-cn-rate-form="' + esc(model.modelId) + '" data-cn-vk="' + esc(model.vendorKey) + '">' +
      '<div class="rate-row"><span>为 <b>' + esc(model.name) + '</b> 打分：</span><div class="star-picks">' + stars + '</div><strong class="rate-val">' + st.draftScore + ' / 5</strong></div>' +
      '<div class="tag-picks">' + tags + '</div>' +
      '<div class="rate-submit-row"><input id="cnRateComment" maxlength="140" value="' + esc(st.draftComment) + '" placeholder="一句话实测理由（选填，例如：写 Go/Python 很稳，价格便宜）">' +
      '<button type="submit" class="btn btn-primary btn-sm">提交真实评分</button>' +
      (inline ? '<button type="button" class="btn btn-ghost btn-sm" data-cn-cancel>取消</button>' : '') + '</div></form>';
  }
  function ratingWidgetHtml(model) {
    if (!model || model.cat !== "llm-cn") return "";
    var list = allRatings().filter(function (r) { return r.modelId === model.modelId; });
    var s = calcStats(list);
    var summary = s.count ? ('<b class="score-num-lg">' + s.avg + '</b> / 5 · 共 ' + s.count + ' 人实测评分') : '暂无真实用户评分，来投出第一票！';
    var recent = list.slice(0, 4).map(function (r) {
      return '<div class="cn-rev-item"><b>' + esc(r.userName) + '</b><span class="cn-rev-star">' + "★".repeat(r.score) + "☆".repeat(5 - r.score) + '</span>' + (r.tags || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join("") + (r.comment ? '<p>' + esc(r.comment) + '</p>' : '') + '</div>';
    }).join("");
    return '<div class="panel cn-detail-widget"><div class="section-head" style="margin-bottom:8px"><h2 style="margin:0">国模之光 · 用户评分</h2><a href="#/cn-light">查看完整厂家榜/模型榜 →</a></div>' +
      '<p class="official-note">' + summary + '</p>' + rateFormHtml(model, false) + (recent ? '<div class="cn-rev-list">' + recent + '</div>' : '') + '</div>';
  }
  function render(container) {
    st.root = container || st.root; if (!st.root) return;
    var rs = allRatings(), hub = window.AUTH_HUB, u = hub ? hub.getUser() : null;
    var cloudPill = (hub && hub.isCloudReady()) ? '<span class="live-badge"><i class="live-dot"></i>全网实时同步</span>' : '<span class="live-badge"><i class="live-dot syncing"></i>本地预览评分</span>';
    var bodyHtml = "";
    if (st.tab === "vendor") {
      var vRows = vendorRows();
      bodyHtml = '<div class="cn-vendor-grid">' + vRows.map(function (v, idx) {
        var scoreHtml = v.avg != null ? ('<div class="score-big">' + v.avg.toFixed(1) + '<small>/5</small></div><div class="mini-bar"><i style="width:' + (v.avg / 5 * 100) + '%"></i></div><span class="metric-sub">' + v.count + ' 人评分</span>') : ('<div class="score-empty">暂无评分</div><span class="metric-sub">0 人投票</span>');
        var tagsHtml = v.tags.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join("");
        return '<div class="vendor-rank-card card-stagger"><div class="vr-rank' + (idx < 3 ? (" r" + (idx + 1)) : "") + '">' + String(idx + 1).padStart(2, "0") + '</div>' +
          '<img class="vr-logo" src="' + esc(v.logo) + '" alt="' + esc(v.maker) + '" width="36" height="36">' +
          '<div class="vr-info"><h3>' + esc(v.maker) + '</h3><small>收录 ' + v.models.length + ' 个在售版本' + (v.bestModel ? (' · 代表：' + esc(v.bestModel.name)) : '') + '</small>' + (tagsHtml ? '<div class="vr-tags">' + tagsHtml + '</div>' : '') + '</div>' +
          '<div class="vr-score">' + scoreHtml + '</div>' +
          '<div class="vr-act"><button type="button" class="btn btn-ghost btn-sm" data-cn-goto-vendor="' + esc(v.vendorKey) + '">给旗下模型打分 →</button></div></div>';
      }).join("") + '</div>';
    } else {
      var vSet = [{ k: "all", n: "全部厂商" }], seen = {};
      cnModels().forEach(function (m) { if (!seen[m.vendorKey]) { seen[m.vendorKey] = true; vSet.push({ k: m.vendorKey, n: m.maker }); } });
      var list = cnModels().filter(function (m) { return st.vendor === "all" || m.vendorKey === st.vendor; }).map(function (m) {
        return { m: m, s: calcStats(rs.filter(function (r) { return r.modelId === m.modelId; })) };
      }).sort(function (a, b) {
        if ((b.s.avg || 0) !== (a.s.avg || 0)) return (b.s.avg || 0) - (a.s.avg || 0);
        if (b.s.count !== a.s.count) return b.s.count - a.s.count;
        return (b.m.created || 0) - (a.m.created || 0);
      });
      bodyHtml = '<div class="tabs">' + vSet.map(function (v) { return '<button type="button" class="tab' + (st.vendor === v.k ? " active" : "") + '" data-cn-v="' + esc(v.k) + '">' + esc(v.n) + '</button>'; }).join("") + '</div>' +
        '<div class="cn-model-list">' + list.map(function (item, idx) {
          var m = item.m, s = item.s, open = st.rateTarget === m.modelId;
          return '<div class="cn-model-row card-stagger"><div class="vr-rank' + (idx < 3 ? (" r" + (idx + 1)) : "") + '">' + String(idx + 1).padStart(2, "0") + '</div>' +
            '<img class="vr-logo" src="' + esc(m.logo) + '" alt="' + esc(m.maker) + '" width="32" height="32">' +
            '<div class="vr-info"><h3><a href="#/tool/' + esc(m.id) + '">' + esc(m.name) + '</a></h3><small>' + esc(m.maker) + ' · ' + esc(m.modelId) + '</small>' + (s.tags.length ? '<div class="vr-tags">' + s.tags.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join("") + '</div>' : '') + '</div>' +
            '<div class="vr-score">' + (s.avg != null ? ('<div class="score-big">' + s.avg.toFixed(1) + '<small>/5</small></div><span class="metric-sub">' + s.count + ' 票</span>') : '<div class="score-empty">暂无评分</div><span class="metric-sub">投出第一票</span>') + '</div>' +
            '<div class="vr-act"><button type="button" class="btn btn-primary btn-sm" data-cn-open-rate="' + esc(m.modelId) + '">' + (open ? "收起" : "立即评分") + '</button></div>' +
            (open ? '<div class="cn-inline-box">' + rateFormHtml(m, true) + '</div>' : '') + '</div>';
        }).join("") + '</div>';
    }
    st.root.innerHTML = '<div class="wrap" style="padding-top:26px;padding-bottom:60px"><div class="crumb"><a href="#/">首页</a> / 国模之光</div>' +
      '<div class="cn-light-hero"><div><span class="hero-eyebrow">100% 真实用户投票驱动 · 绝无虚构刷分</span><h1>国模之光 · 用户口碑榜</h1><p>由真实开发者对国产大模型厂商及具体在售版本进行 1–5 星评分与标签评价，支持 GitHub / Google 账号登录后实时共享。</p></div>' +
      '<div class="cn-hero-stats"><div><b>' + rs.length + '</b><span>累计真实评分</span></div><div><b>' + cnModels().length + '</b><span>在售国产版本</span></div>' + cloudPill + (u ? '' : '<button type="button" class="btn btn-primary btn-sm" data-open-auth>登录参与评分</button>') + '</div></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin:20px 0 16px"><div class="lb-tabs">' +
        '<button type="button" class="lb-tab' + (st.tab === "vendor" ? " active" : "") + '" data-cn-tab="vendor">厂家榜</button>' +
        '<button type="button" class="lb-tab' + (st.tab === "model" ? " active" : "") + '" data-cn-tab="model">模型榜</button></div>' +
        '<a class="btn btn-ghost btn-sm" href="#/chat">去「# 国模实测与打分」频道聊聊 →</a></div>' + bodyHtml + '</div>';
  }
  function bindEvents() {
    document.addEventListener("click", function (e) {
      var tb = e.target.closest("[data-cn-tab]"); if (tb) { st.tab = tb.getAttribute("data-cn-tab"); st.rateTarget = ""; render(); return; }
      var vf = e.target.closest("[data-cn-v]"); if (vf) { st.vendor = vf.getAttribute("data-cn-v"); render(); return; }
      var gv = e.target.closest("[data-cn-goto-vendor]"); if (gv) { st.tab = "model"; st.vendor = gv.getAttribute("data-cn-goto-vendor"); render(); return; }
      var or = e.target.closest("[data-cn-open-rate]"); if (or) {
        var mid = or.getAttribute("data-cn-open-rate");
        if (st.rateTarget === mid) { st.rateTarget = ""; render(); return; }
        st.rateTarget = mid;
        var curU = window.AUTH_HUB && window.AUTH_HUB.getUser();
        var prev = curU ? allRatings().find(function (x) { return x.modelId === mid && x.userId === curU.id; }) : null;
        st.draftScore = prev ? prev.score : 5;
        st.draftTags = prev && prev.tags ? prev.tags.slice() : [];
        st.draftComment = prev ? (prev.comment || "") : "";
        render(); return;
      }
      if (e.target.closest("[data-cn-cancel]")) { st.rateTarget = ""; render(); return; }
      var sb = e.target.closest("[data-cn-star]"); if (sb) { st.draftScore = Number(sb.getAttribute("data-cn-star")); var box = sb.closest(".rate-panel"); if (box) { box.querySelectorAll(".star-pick").forEach(function (x) { x.classList.toggle("on", Number(x.getAttribute("data-cn-star")) <= st.draftScore); }); var rv = box.querySelector(".rate-val"); if (rv) rv.textContent = st.draftScore + " / 5"; } return; }
      var tg = e.target.closest("[data-cn-tag]"); if (tg) { var v = tg.getAttribute("data-cn-tag"), i = st.draftTags.indexOf(v); if (i === -1 && st.draftTags.length < 3) st.draftTags.push(v); else if (i !== -1) st.draftTags.splice(i, 1); tg.classList.toggle("on", st.draftTags.indexOf(v) !== -1); return; }
    });
    document.addEventListener("input", function (e) { if (e.target.id === "cnRateComment") st.draftComment = e.target.value; });
    document.addEventListener("submit", function (e) {
      var form = e.target.closest("[data-cn-rate-form]"); if (!form) return;
      e.preventDefault();
      if (!window.CHAT_UI || !window.CHAT_UI.ensureAuth()) return;
      var mid = form.getAttribute("data-cn-rate-form"), vk = form.getAttribute("data-cn-vk");
      window.AUTH_HUB.submitRating({ modelId: mid, vendorKey: vk, score: st.draftScore, tags: st.draftTags.slice(), comment: st.draftComment }).then(function (res) {
        if (res && res.ok) {
          if (window.MJ_TOAST) window.MJ_TOAST(res.localOnly ? "评分已保存在本地（登录 GitHub/Google 可全网共享）" : "真实评分已同步到云端！");
          st.rateTarget = ""; st.draftTags = []; st.draftComment = "";
          if (location.hash.indexOf("#/cn-light") === 0) render(); else window.dispatchEvent(new HashChangeEvent("hashchange"));
        } else {
          if (window.MJ_TOAST) window.MJ_TOAST("评分提交失败：" + ((res && res.error && res.error.message) || "请先登录后重试"));
        }
      });
    });
    window.addEventListener("mj:ratings-updated", function () { if (location.hash.indexOf("#/cn-light") === 0) render(); });
    window.addEventListener("mj:auth-changed", function () { if (location.hash.indexOf("#/cn-light") === 0) render(); });
  }
  window.CN_LIGHT_UI = { render: render, ratingWidgetHtml: ratingWidgetHtml, bindEvents: bindEvents };
  bindEvents();
})();
