(function () {
  var st = { tab: "vendor", vendor: "all", mediaCat: "all", q: "", rateTarget: "", draftScore: 5, draftTags: [], draftDims: { code: 0, zh: 0, doc: 0, agent: 0, value: 0 }, draftComment: "", submitting: false, confirmDelId: "", confirmDelTimer: null, detailInitId: "", root: null };
  var T = function (zh, en) { return window.MJ_I18N ? window.MJ_I18N.t(zh, en) : zh; };
  var VND = function (n) { return window.MJ_I18N ? window.MJ_I18N.vendor(n) : n; };
  var DIMS = [["code", "代码", "Coding"], ["zh", "中文", "Chinese"], ["doc", "长文档", "Long Doc"], ["agent", "Agent", "Agent"], ["value", "性价比", "Value"]];
  function dimLabel(d) { return T(d[1], d[2]); }
  var TAG_EN = { "代码能打": "Strong coding", "性价比高": "Great value", "中文自然": "Natural Chinese", "响应飞快": "Fast", "长文稳健": "Solid long-ctx", "工具调用强": "Strong tools", "偶有幻觉": "Occasional hallucination", "高峰限流": "Peak rate-limit" };
  var TAG_POOL = Object.keys(TAG_EN);
  function tagLabel(t) { return T(t, TAG_EN[t] || t); }
  function emptyDims() { return { code: 0, zh: 0, doc: 0, agent: 0, value: 0 }; }
  function parseTagsAndDims(rawTags) {
    var tags = [], dims = emptyDims();
    (rawTags || []).forEach(function (t) {
      var m = String(t || "").match(/^dim:(code|zh|doc|agent|value)=([1-5])$/);
      if (m) dims[m[1]] = Number(m[2]);
      else if (t) tags.push(String(t));
    });
    return { tags: tags, dims: dims };
  }
  function encodeTagsAndDims(tags, dims) {
    var out = (tags || []).filter(function (t) { return !/^dim:/.test(String(t || "")); }).slice(0, 3);
    DIMS.forEach(function (d) { var v = Number(dims && dims[d[0]]) || 0; if (v >= 1 && v <= 5) out.push("dim:" + d[0] + "=" + v); });
    return out;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function cnModels() {
    var lv = window.LIVE_SYNC ? window.LIVE_SYNC.getData() : (window.OFFICIAL_MODELS_SNAPSHOT || {});
    var llms = (lv.officialModels || []).filter(function (m) { return m.cat === "llm-cn"; });
    var medias = (window.MEDIA_MODELS || []).filter(function (m) { return m.region === "国产"; });
    return llms.concat(medias);
  }
  function mTypeLabel(m) { return m.mediaType === "video" ? T("视频", "Video") : (m.mediaType === "image" ? T("生图", "Image") : T("语言", "LLM")); }
  function logoImgHtml(src, alt) {
    var ch = esc(String(alt || "?").charAt(0));
    if (!src) return '<span class="vr-logo vr-logo-fb" aria-hidden="true">' + ch + '</span>';
    var fb = "this.outerHTML='<span class=&quot;vr-logo vr-logo-fb&quot; aria-hidden=&quot;true&quot;>" + ch + "</span>'";
    return '<img class="vr-logo" src="' + esc(src) + '" alt="' + esc(alt) + '" width="34" height="34" loading="lazy" onerror="' + fb + '">';
  }
  function allRatings() { return window.AUTH_HUB ? window.AUTH_HUB.getRatings() : []; }
  function topTags(list) {
    var cnt = {};
    list.forEach(function (r) { parseTagsAndDims(r.tags).tags.forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); });
    return Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 3);
  }
  function calcStats(list) {
    var dist = [0, 0, 0, 0, 0], dSum = emptyDims(), dCnt = emptyDims(), dimCount = 0;
    if (!list.length) return { avg: null, count: 0, tags: [], dist: dist, dims: { code: null, zh: null, doc: null, agent: null, value: null }, dimCount: 0, lowSample: false };
    var sum = 0;
    list.forEach(function (r) {
      var sc = Math.max(1, Math.min(5, Math.round(Number(r.score) || 0)));
      sum += Number(r.score) || 0;
      dist[5 - sc]++;
      var pd = parseTagsAndDims(r.tags).dims;
      DIMS.forEach(function (d) { if (pd[d[0]] >= 1 && pd[d[0]] <= 5) { dSum[d[0]] += pd[d[0]]; dCnt[d[0]]++; dimCount++; } });
    });
    var dims = {};
    DIMS.forEach(function (d) { var k = d[0]; dims[k] = dCnt[k] ? Number((dSum[k] / dCnt[k]).toFixed(1)) : null; });
    return { avg: Number((sum / list.length).toFixed(2)), count: list.length, tags: topTags(list), dist: dist, dims: dims, dimCount: dimCount, lowSample: list.length < 5 };
  }
  function statsDetailHtml(s) {
    if (!s || !s.count) return "";
    var bars = [5, 4, 3, 2, 1].map(function (star, i) {
      var c = s.dist[i] || 0, pct = Math.round((c / s.count) * 100);
      return '<div class="cn-dist-row"><span>' + star + T('星', '★') + '</span><div class="cn-dist-bar"><i class="cn-dist-fill" style="width:' + pct + '%"></i></div><em>' + c + '</em></div>';
    }).join("");
    var dimsHtml = DIMS.map(function (d) {
      var val = s.dims[d[0]];
      return '<div class="cn-dim-item"><span>' + dimLabel(d) + '</span><b>' + (val != null ? val.toFixed(1) : T("待评", "—")) + '</b></div>';
    }).join("");
    return '<div class="cn-stats-panel"><div class="cn-dist-bars">' + bars + '</div><div class="cn-dim-grid">' + dimsHtml + '</div></div>';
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
      return Object.assign(v, { avg: s.avg, count: s.count, tags: s.tags, lowSample: s.lowSample, bestModel: bestModel });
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
    var dimInputs = DIMS.map(function (d) {
      var cur = Number(st.draftDims && st.draftDims[d[0]]) || 0;
      var btns = [1, 2, 3, 4, 5].map(function (n) {
        return '<button type="button" class="cn-dim-btn' + (cur === n ? " on" : "") + '" data-cn-dim="' + d[0] + '" data-cn-dval="' + n + '">' + n + '</button>';
      }).join("");
      return '<div class="cn-dim-row"><span>' + dimLabel(d) + '</span><div class="cn-dim-btns">' + btns + '</div></div>';
    }).join("");
    var tags = TAG_POOL.map(function (t) {
      var on = st.draftTags.indexOf(t) !== -1;
      return '<button type="button" class="tag-pick' + (on ? " on" : "") + '" data-cn-tag="' + esc(t) + '">' + esc(tagLabel(t)) + '</button>';
    }).join("");
    var curU = window.AUTH_HUB && window.AUTH_HUB.getUser();
    var hasMine = !!(curU && allRatings().some(function (x) { return x.modelId === model.modelId && x.userId === curU.id; }));
    var isDelConfirm = st.confirmDelId === model.modelId;
    var delBtn = hasMine ? '<button type="button" class="btn btn-ghost btn-sm' + (isDelConfirm ? " btn-del-confirm" : "") + '" data-cn-del-rate="' + esc(model.modelId) + '">' + (isDelConfirm ? T("确认撤回?", "Confirm?") : T("撤回评分", "Remove")) + '</button>' : '';
    var cLen = String(st.draftComment || "").length;
    return '<form class="rate-panel' + (inline ? " inline" : "") + '" data-cn-rate-form="' + esc(model.modelId) + '" data-cn-vk="' + esc(model.vendorKey) + '">' +
      '<div class="rate-row"><span>' + T('为 ', 'Rate ') + '<b>' + esc(model.name) + '</b>' + T(' 打分：', ':') + '</span><div class="star-picks">' + stars + '</div><strong class="rate-val">' + st.draftScore + ' / 5</strong></div>' +
      '<div class="cn-dim-inputs">' + dimInputs + '</div>' +
      '<div class="tag-picks">' + tags + '</div>' +
      '<div class="rate-submit-row"><input id="cnRateComment" maxlength="140" value="' + esc(st.draftComment) + '" placeholder="' + T('一句话评价（选填）', 'Short comment (optional)') + '">' +
      '<span class="cn-comment-cnt' + (cLen >= 120 ? " warn" : "") + '" id="cnCommentCnt">' + cLen + ' / 140</span>' +
      '<button type="submit" class="btn btn-primary btn-sm"' + (st.submitting ? " disabled" : "") + '>' + (st.submitting ? T('提交中…', 'Saving...') : T('提交真实评分', 'Submit Rating')) + '</button>' + delBtn +
      (inline ? '<button type="button" class="btn btn-ghost btn-sm" data-cn-cancel>' + T('取消', 'Cancel') + '</button>' : '') + '</div></form>';
  }
  function loadDraftFor(modelId) {
    var curU = window.AUTH_HUB && window.AUTH_HUB.getUser();
    var prev = curU ? allRatings().find(function (x) { return x.modelId === modelId && x.userId === curU.id; }) : null;
    var prevPd = prev ? parseTagsAndDims(prev.tags) : { tags: [], dims: emptyDims() };
    st.draftScore = prev ? prev.score : 5;
    st.draftTags = prevPd.tags.slice();
    st.draftDims = prevPd.dims;
    st.draftComment = prev ? (prev.comment || "") : "";
  }
  function ratingWidgetHtml(model) {
    if (!model || (model.cat !== "llm-cn" && model.region !== "国产")) return "";
    if (st.detailInitId !== model.modelId) {
      st.detailInitId = model.modelId;
      loadDraftFor(model.modelId);
    }
    var list = allRatings().filter(function (r) { return r.modelId === model.modelId; });
    var s = calcStats(list);
    var lowBadge = s.lowSample ? ' <span class="cn-low-sample">' + T("样本较少，仅供参考", "Low sample") + '</span>' : '';
    var summary = s.count ? ('<b class="score-num-lg">' + s.avg + '</b> / 5 · ' + T('共 ' + s.count + ' 人实测评分', s.count + ' user ratings') + lowBadge) : T('暂无真实用户评分，来投出第一票！', 'No ratings yet — be the first to rate!');
    var recent = list.slice(0, 4).map(function (r) {
      var pd = parseTagsAndDims(r.tags);
      var dimChips = DIMS.filter(function (d) { return pd.dims[d[0]] >= 1; }).map(function (d) { return '<span class="chip cn-dim-chip">' + dimLabel(d) + ' ' + pd.dims[d[0]] + '</span>'; }).join("");
      return '<div class="cn-rev-item"><b>' + esc(r.userName) + '</b><span class="cn-rev-star">' + "★".repeat(r.score) + "☆".repeat(5 - r.score) + '</span>' + pd.tags.map(function (t) { return '<span class="chip">' + esc(tagLabel(t)) + '</span>'; }).join("") + dimChips + (r.comment ? '<p>' + esc(r.comment) + '</p>' : '') + '</div>';
    }).join("");
    return '<div class="panel cn-detail-widget"><div class="section-head" style="margin-bottom:8px"><h2 style="margin:0">' + T('国模之光 · 用户评分', 'CN Models · User Ratings') + '</h2><a href="#/cn-light">' + T('完整榜单 →', 'Full ranking →') + '</a></div>' +
      '<p class="official-note">' + summary + '</p>' + statsDetailHtml(s) + rateFormHtml(model, false) + (recent ? '<div class="cn-rev-list">' + recent + '</div>' : '') + '</div>';
  }
  function rankBadgeHtml(idx) {
    if (idx > 2) return '<div class="vr-rank">' + String(idx + 1).padStart(2, "0") + '</div>';
    var palettes = [
      { id: "mjMedalG1", label: T("第 1 名 · 金牌", "#1 · Gold"), cls: "r1", num: "1", c0: "#fef08a", c1: "#eab308", c2: "#a16207", ring: "#fde047", rib: "#2563eb", rib2: "#1d4ed8", txt: "#422006" },
      { id: "mjMedalG2", label: T("第 2 名 · 银牌", "#2 · Silver"), cls: "r2", num: "2", c0: "#f8fafc", c1: "#cbd5e1", c2: "#64748b", ring: "#e2e8f0", rib: "#475569", rib2: "#334155", txt: "#1e293b" },
      { id: "mjMedalG3", label: T("第 3 名 · 铜牌", "#3 · Bronze"), cls: "r3", num: "3", c0: "#f3c69f", c1: "#b87344", c2: "#6b3e20", ring: "#e2ad84", rib: "#52525b", rib2: "#3f3f46", txt: "#2b1407" }
    ];
    var p = palettes[idx];
    return '<div class="vr-rank is-medal ' + p.cls + '" title="' + p.label + '" aria-label="' + p.label + '">' +
      '<svg viewBox="0 0 30 32" fill="none" aria-hidden="true">' +
        '<defs><linearGradient id="' + p.id + '" x1="5" y1="9" x2="25" y2="29" gradientUnits="userSpaceOnUse">' +
          '<stop offset="0%" stop-color="' + p.c0 + '"/><stop offset="52%" stop-color="' + p.c1 + '"/><stop offset="100%" stop-color="' + p.c2 + '"/>' +
        '</linearGradient></defs>' +
        '<path d="M9 1h5.2L15 10.5h-3.4z" fill="' + p.rib + '"/>' +
        '<path d="M21 1h-5.2L15 10.5h3.4z" fill="' + p.rib2 + '"/>' +
        '<circle cx="15" cy="19.5" r="10.2" fill="url(#' + p.id + ')" stroke="' + p.ring + '" stroke-width="0.9"/>' +
        '<circle cx="15" cy="19.5" r="7.4" stroke="rgba(255,255,255,0.45)" stroke-width="0.7" fill="none"/>' +
        '<text x="15" y="23.2" text-anchor="middle" font-size="10.5" font-weight="700" font-family="Segoe UI, Microsoft YaHei UI, sans-serif" fill="' + p.txt + '">' + p.num + '</text>' +
      '</svg></div>';
  }
  function rankBodyHtml() {
    var rs = allRatings(), cns = cnModels();
    if (st.tab === "vendor") {
      var vRows = vendorRows();
      return '<div class="rank-sheet">' + vRows.map(function (v, idx) {
        var scoreHtml = v.avg != null ? ('<b class="score-num">' + v.avg.toFixed(1) + '</b><small>/5 · ' + T(v.count + ' 票', v.count + ' votes') + '</small>' + (v.lowSample ? '<span class="cn-low-sample">' + T("样本较少，仅供参考", "Low sample") + '</span>' : '')) : ('<span class="score-none">' + T("暂无评分", "No ratings") + '</span>');
        var tagsHtml = v.tags.map(function (t) { return '<span class="chip">' + esc(tagLabel(t)) + '</span>'; }).join("");
        return '<div class="rank-row">' + rankBadgeHtml(idx) +
          logoImgHtml(v.logo, v.maker) +
          '<div class="vr-info"><h3>' + esc(VND(v.maker)) + '</h3><small>' + T(v.models.length + ' 个版本', v.models.length + ' versions') + (v.bestModel ? (' · ' + esc(v.bestModel.name)) : '') + '</small>' + (tagsHtml ? '<div class="vr-tags">' + tagsHtml + '</div>' : '') + '</div>' +
          '<div class="vr-score">' + scoreHtml + '</div>' +
          '<div class="vr-act"><button type="button" class="btn btn-ghost btn-sm" data-cn-goto-vendor="' + esc(v.vendorKey) + '">' + T("查看模型 →", "Models →") + '</button></div></div>';
      }).join("") + '</div>';
    }
    var q = st.q.trim().toLowerCase();
    var list = cns.filter(function (m) {
      if (st.vendor !== "all" && m.vendorKey !== st.vendor) return false;
      if (st.mediaCat !== "all" && (m.mediaType || "llm") !== st.mediaCat) return false;
      if (!q) return true;
      return [m.name, m.modelId, m.maker, m.vendorKey].join(" ").toLowerCase().indexOf(q) !== -1;
    }).map(function (m) {
      return { m: m, s: calcStats(rs.filter(function (r) { return r.modelId === m.modelId; })) };
    }).sort(function (a, b) {
      if ((b.s.avg || 0) !== (a.s.avg || 0)) return (b.s.avg || 0) - (a.s.avg || 0);
      if (b.s.count !== a.s.count) return b.s.count - a.s.count;
      return (b.m.created || 0) - (a.m.created || 0);
    });
    if (!list.length) {
      return '<div class="empty-line"><span>' + T("当前筛选下暂无匹配的国产模型。", "No matching Chinese models.") + '</span><button type="button" class="btn btn-ghost btn-sm" data-cn-reset>' + T("重置筛选", "Reset filters") + '</button></div>';
    }
    return '<div class="rank-sheet">' + list.map(function (item, idx) {
      var m = item.m, s = item.s, open = st.rateTarget === m.modelId;
      var scoreHtml = s.avg != null ? ('<b class="score-num">' + s.avg.toFixed(1) + '</b><small>/5 · ' + T(s.count + ' 票', s.count + ' votes') + '</small>' + (s.lowSample ? '<span class="cn-low-sample">' + T("样本较少，仅供参考", "Low sample") + '</span>' : '')) : ('<span class="score-none">' + T("暂无评分", "No ratings") + '</span>');
      return '<div class="rank-row">' + rankBadgeHtml(idx) +
        logoImgHtml(m.logo, m.maker) +
        '<div class="vr-info"><h3><a href="#/tool/' + esc(m.id) + '">' + esc(m.name) + '</a> <span class="chip cn-mtype">' + mTypeLabel(m) + '</span></h3><small>' + esc(VND(m.maker)) + ' · ' + esc(m.modelId) + '</small>' + (s.tags.length ? '<div class="vr-tags">' + s.tags.map(function (t) { return '<span class="chip">' + esc(tagLabel(t)) + '</span>'; }).join("") + '</div>' : '') + '</div>' +
        '<div class="vr-score">' + scoreHtml + '</div>' +
        '<div class="vr-act"><button type="button" class="btn ' + (open ? "btn-ghost" : "btn-primary") + ' btn-sm" data-cn-open-rate="' + esc(m.modelId) + '">' + (open ? T("收起", "Close") : T("评分", "Rate")) + '</button></div>' +
        (open ? '<div class="rank-row-inline">' + statsDetailHtml(s) + rateFormHtml(m, true) + '</div>' : '') + '</div>';
    }).join("") + '</div>';
  }
  function render(container, opts) {
    st.root = container || st.root; if (!st.root) return;
    var oldCmt = document.getElementById("cnRateComment");
    var wasCmtFocus = document.activeElement === oldCmt;
    var c0 = (oldCmt && oldCmt.selectionStart != null) ? oldCmt.selectionStart : null;
    var c1 = (oldCmt && oldCmt.selectionEnd != null) ? oldCmt.selectionEnd : null;
    if (oldCmt) st.draftComment = oldCmt.value;
    if (opts && opts.vendor) { st.vendor = opts.vendor; st.tab = "model"; st.q = ""; }
    if (opts && (opts.tab === "vendor" || opts.tab === "model")) st.tab = opts.tab;
    var rs = allRatings(), hub = window.AUTH_HUB, u = hub ? hub.getUser() : null;
    var cns = cnModels(), vendorSelHtml = "", searchHtml = "";
    if (st.tab === "model") {
      var vSet = [{ k: "all", n: T("全部厂商", "All Vendors") }], seen = {};
      cns.forEach(function (m) { if (!seen[m.vendorKey]) { seen[m.vendorKey] = true; vSet.push({ k: m.vendorKey, n: VND(m.maker) }); } });
      vendorSelHtml = '<select id="cnVendorSel" class="sub-select" aria-label="' + T("筛选国产厂商", "Filter vendor") + '">' + vSet.map(function (v) { return '<option value="' + esc(v.k) + '"' + (st.vendor === v.k ? " selected" : "") + '>' + esc(v.n) + '</option>'; }).join("") + '</select>';
      searchHtml = '<input id="cnModelSearch" class="cn-search-input" type="search" aria-label="' + T("搜索国产模型", "Search CN models") + '" value="' + esc(st.q) + '" placeholder="' + T("搜模型名或厂商...", "Search model or vendor...") + '" autocomplete="off">';
    }
    var bodyHtml = rankBodyHtml();
    st.root.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><h1>' + T("国模之光", "CN Models Ranking") + '</h1><p>' + T("真实用户多维打分 · 评分仅供参考", "Multi-dimension community ratings · Reference only") + '</p></div>' +
      '<div class="sub-meta-row"><span class="mono-val">' + T(rs.length + ' 条评分', rs.length + ' ratings') + '</span><span class="eyebrow-sep">·</span><span class="mono-val">' + T(cns.length + ' 个版本', cns.length + ' versions') + '</span>' + (u ? '' : '<button type="button" class="btn btn-primary btn-sm" data-open-auth>' + T("登录评分", "Sign in to rate") + '</button>') + '</div></header>' +
      '<div class="sub-bar"><div class="sub-bar-row"><div class="lb-tabs">' +
        '<button type="button" class="lb-tab' + (st.tab === "vendor" ? " active" : "") + '" data-cn-tab="vendor">' + T("厂家榜", "Vendors") + '</button>' +
        '<button type="button" class="lb-tab' + (st.tab === "model" ? " active" : "") + '" data-cn-tab="model">' + T("模型榜", "Models") + '</button></div>' +
        (st.tab === "model" ? '<div class="tabs cn-mcat-bar" style="margin:0">' + [["all", T("全部", "All")], ["llm", T("语言", "LLM")], ["image", T("生图", "Image")], ["video", T("视频", "Video")]].map(function (c) { return '<button type="button" class="tab' + (st.mediaCat === c[0] ? " active" : "") + '" data-cn-mcat="' + c[0] + '">' + c[1] + '</button>'; }).join("") + '</div>' : '') +
        searchHtml + vendorSelHtml +
        '<a class="sub-right-link" href="#/chat?ch=cn-models">' + T("国模频道 →", "CN Chat →") + '</a></div></div>' +
      '<details class="rules-disclosure"><summary>' + T("评分与排序规则（公开透明 · 零付费干预）", "Ranking & Rating Rules (Transparent · No Paid Boost)") + '</summary>' +
        '<ul><li>' + T("每人每款模型限 1 条有效评分，可随时修改或撤回。", "One active rating per user per model; editable and removable anytime.") + '</li>' +
        '<li>' + T("厂家榜为该厂商全部有效用户评分的等权均值；同分按票数、版本数/发布时间排序。", "Vendor rank uses unweighted mean of all valid ratings; ties break by votes, versions/date.") + '</li>' +
        '<li>' + T("少于 5 票自动标注「样本较少，仅供参考」；赞助位与榜单严格隔离。", "Under 5 votes displays a low-sample badge; sponsorships never affect rankings.") + '</li></ul></details><div id="cnRankBody">' + bodyHtml + '</div></div>';
    if (wasCmtFocus) {
      var nc = document.getElementById("cnRateComment");
      if (nc) { nc.focus(); if (c0 != null && c1 != null) { try { nc.setSelectionRange(Math.min(c0, nc.value.length), Math.min(c1, nc.value.length)); } catch (e) {} } }
    }
  }
  function bindEvents() {
    document.addEventListener("click", function (e) {
      var tb = e.target.closest("[data-cn-tab]"); if (tb) {
        st.tab = tb.getAttribute("data-cn-tab"); st.rateTarget = ""; st.confirmDelId = "";
        if (window.history && history.replaceState) history.replaceState(null, "", "#/cn-light?tab=" + encodeURIComponent(st.tab));
        render(); return;
      }
      var mc = e.target.closest("[data-cn-mcat]"); if (mc) { st.mediaCat = mc.getAttribute("data-cn-mcat"); st.rateTarget = ""; st.confirmDelId = ""; render(); return; }
      var rst = e.target.closest("[data-cn-reset]"); if (rst) { st.vendor = "all"; st.mediaCat = "all"; st.q = ""; st.rateTarget = ""; st.confirmDelId = ""; render(); return; }
      var gv = e.target.closest("[data-cn-goto-vendor]"); if (gv) {
        st.tab = "model"; st.vendor = gv.getAttribute("data-cn-goto-vendor"); st.q = "";
        if (window.history && history.replaceState) history.replaceState(null, "", "#/cn-light?tab=model");
        render(); return;
      }
      var or = e.target.closest("[data-cn-open-rate]"); if (or) {
        var mid = or.getAttribute("data-cn-open-rate");
        if (st.rateTarget === mid) { st.rateTarget = ""; st.confirmDelId = ""; render(); return; }
        st.rateTarget = mid; st.confirmDelId = "";
        loadDraftFor(mid);
        render(); return;
      }
      if (e.target.closest("[data-cn-cancel]")) { st.rateTarget = ""; st.confirmDelId = ""; render(); return; }
      var dr = e.target.closest("[data-cn-del-rate]"); if (dr && window.AUTH_HUB && window.AUTH_HUB.deleteRating) {
        var dMid = dr.getAttribute("data-cn-del-rate");
        if (st.confirmDelId !== dMid) {
          st.confirmDelId = dMid; clearTimeout(st.confirmDelTimer);
          dr.classList.add("btn-del-confirm"); dr.textContent = T("确认撤回?", "Confirm?");
          st.confirmDelTimer = setTimeout(function () {
            if (st.confirmDelId === dMid) {
              st.confirmDelId = "";
              dr.classList.remove("btn-del-confirm"); dr.textContent = T("撤回评分", "Remove");
            }
          }, 3500);
          return;
        }
        st.confirmDelId = ""; clearTimeout(st.confirmDelTimer);
        window.AUTH_HUB.deleteRating(dMid).then(function (r) {
          if (r && r.ok) {
            if (window.MJ_TOAST) window.MJ_TOAST(T("已撤回你的评分", "Rating removed"));
            st.rateTarget = ""; st.detailInitId = ""; st.draftScore = 5; st.draftTags = []; st.draftDims = emptyDims(); st.draftComment = "";
            if (location.hash.indexOf("#/cn-light") === 0) render(); else window.dispatchEvent(new HashChangeEvent("hashchange"));
          } else if (window.MJ_TOAST) window.MJ_TOAST(T("撤回失败，请稍后重试", "Failed to remove rating"));
        });
        return;
      }
      var sb = e.target.closest("[data-cn-star]"); if (sb) { st.draftScore = Number(sb.getAttribute("data-cn-star")); var box = sb.closest(".rate-panel"); if (box) { box.querySelectorAll(".star-pick").forEach(function (x) { x.classList.toggle("on", Number(x.getAttribute("data-cn-star")) <= st.draftScore); }); var rv = box.querySelector(".rate-val"); if (rv) rv.textContent = st.draftScore + " / 5"; } return; }
      var dm = e.target.closest("[data-cn-dim]"); if (dm) {
        var dk = dm.getAttribute("data-cn-dim"), dv = Number(dm.getAttribute("data-cn-dval"));
        st.draftDims[dk] = (st.draftDims[dk] === dv) ? 0 : dv;
        var dRow = dm.closest(".cn-dim-row");
        if (dRow) dRow.querySelectorAll(".cn-dim-btn").forEach(function (x) { x.classList.toggle("on", Number(x.getAttribute("data-cn-dval")) === st.draftDims[dk]); });
        return;
      }
      var tg = e.target.closest("[data-cn-tag]"); if (tg) {
        var v = tg.getAttribute("data-cn-tag"), i = st.draftTags.indexOf(v);
        if (i === -1 && st.draftTags.length < 3) st.draftTags.push(v);
        else if (i === -1) { if (window.MJ_TOAST) window.MJ_TOAST(T("最多选择 3 个标签", "Up to 3 tags max")); return; }
        else st.draftTags.splice(i, 1);
        tg.classList.toggle("on", st.draftTags.indexOf(v) !== -1); return;
      }
    });
    document.addEventListener("change", function (e) { if (e.target.id === "cnVendorSel") { st.vendor = e.target.value; render(); } });
    document.addEventListener("input", function (e) {
      if (e.target.id === "cnRateComment") {
        st.draftComment = e.target.value;
        var cntEl = document.getElementById("cnCommentCnt");
        if (cntEl) { cntEl.textContent = e.target.value.length + " / 140"; cntEl.classList.toggle("warn", e.target.value.length >= 120); }
        return;
      }
      if (e.target.id === "cnModelSearch") {
        st.q = e.target.value;
        var rb = document.getElementById("cnRankBody");
        if (rb) rb.innerHTML = rankBodyHtml();
      }
    });
    document.addEventListener("submit", function (e) {
      var form = e.target.closest("[data-cn-rate-form]"); if (!form) return;
      e.preventDefault();
      if (st.submitting || !window.CHAT_UI || !window.CHAT_UI.ensureAuth()) return;
      var mid = form.getAttribute("data-cn-rate-form"), vk = form.getAttribute("data-cn-vk");
      st.submitting = true;
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = T("提交中…", "Saving..."); }
      window.AUTH_HUB.submitRating({ modelId: mid, vendorKey: vk, score: st.draftScore, tags: encodeTagsAndDims(st.draftTags, st.draftDims), comment: st.draftComment }).then(function (res) {
        st.submitting = false;
        if (res && res.ok) {
          if (window.MJ_TOAST) window.MJ_TOAST(res.localOnly ? T("评分已保存在本地（登录 GitHub/Google 可全网共享）", "Saved locally (sign in with GitHub/Google to sync)") : T("真实评分已同步到云端！", "Rating synced!"));
          st.rateTarget = ""; st.confirmDelId = ""; st.detailInitId = ""; st.draftScore = 5; st.draftTags = []; st.draftDims = emptyDims(); st.draftComment = "";
          if (location.hash.indexOf("#/cn-light") === 0) render(); else window.dispatchEvent(new HashChangeEvent("hashchange"));
        } else {
          if (btn) { btn.disabled = false; btn.textContent = T("提交真实评分", "Submit Rating"); }
          if (window.MJ_TOAST) window.MJ_TOAST(T("评分提交失败：", "Submit failed: ") + ((res && res.error && res.error.message) || T("请先登录后重试", "Please sign in and retry")));
        }
      }, function () {
        st.submitting = false;
        if (btn) { btn.disabled = false; btn.textContent = T("提交真实评分", "Submit Rating"); }
        if (window.MJ_TOAST) window.MJ_TOAST(T("网络异常，请重试", "Network error"));
      });
    });
    window.addEventListener("mj:ratings-updated", function () { if (location.hash.indexOf("#/cn-light") === 0) render(); });
    window.addEventListener("mj:auth-changed", function () {
      st.confirmDelId = ""; clearTimeout(st.confirmDelTimer); st.detailInitId = "";
      if (st.rateTarget) loadDraftFor(st.rateTarget);
      if (location.hash.indexOf("#/cn-light") === 0) render();
    });
    window.addEventListener("mj:live-updated", function () { if (location.hash.indexOf("#/cn-light") === 0) render(); });
  }
  window.CN_LIGHT_UI = { render: render, ratingWidgetHtml: ratingWidgetHtml, bindEvents: bindEvents };
  bindEvents();
})();
