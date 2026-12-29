(function () {
  var cfg = window.SITE_CONFIG, TOOLS = window.TOOLS || [];
  var app = document.getElementById("app");
  var ui = {
    homeChatCh: "general", homeModelTab: "llm", homeModelRegion: "all", homeModelFilter: "",
    modelsQuery: "", modelsRegion: "all", modelsVendor: "all", modelsOpen: "all", modelsLatestOnly: false, modelsView: "llm", modelsDisplay: "table", modelsLimit: 18,
    pluginsQuery: "", pluginCuratedTab: "all", pluginMode: "practical", ossFilter: "all", ossSort: "practical",
    mcpTab: "cursor", compareIds: [], compareType: "llm",
    newsKind: "all", newsReleaseOnly: false, newsQuery: ""
  };
  var PLUGIN_CATS = ["coding", "mcp", "browser", "client"];

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  var PALETTE = ["#52525b", "#3f3f46", "#334155", "#0f766e", "#1d4ed8", "#6d28d9"];
  function colorOf(s) { var h = 0; s = String(s || "?"); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return PALETTE[h % PALETTE.length]; }
  var CHROMA_VENDORS = {
    deepseek: "#38bdf8", openai: "#34d399", anthropic: "#f59e0b", google: "#60a5fa",
    qwen: "#c084fc", moonshotai: "#fbbf24", "z-ai": "#818cf8", minimax: "#fb7185",
    tencent: "#38bdf8", "bytedance-seed": "#22d3ee", baidu: "#60a5fa", stepfun: "#34d399",
    "meta-llama": "#818cf8", mistralai: "#fb923c", "x-ai": "#e2e8f0", perplexity: "#2dd4bf"
  };
  var CHROMA_CATS = {
    coding: "#38bdf8", mcp: "#c084fc", browser: "#34d399", client: "#60a5fa",
    image: "#f472b6", video: "#fb923c", audio: "#2dd4bf", engine: "#38bdf8",
    agent: "#c084fc", plugin: "#34d399", app: "#60a5fa"
  };
  function chromaAccentOf(item) {
    if (!item) return "#c084fc";
    if (item.vendorKey && CHROMA_VENDORS[item.vendorKey]) return CHROMA_VENDORS[item.vendorKey];
    if (item.cat && CHROMA_CATS[item.cat]) return CHROMA_CATS[item.cat];
    var lang = String(item.language || "").toLowerCase();
    if (lang === "python") return "#60a5fa";
    if (lang === "typescript" || lang === "javascript") return "#38bdf8";
    if (lang === "rust" || lang === "go") return "#fb923c";
    return "#c084fc";
  }
  function getLive() { return window.LIVE_SYNC ? window.LIVE_SYNC.getData() : (window.OFFICIAL_MODELS_SNAPSHOT || { updatedAt: "", status: "snapshot", syncing: false, officialModels: [], latestModels: [], ossProjects: [] }); }
  function officialModels() { return (getLive().officialModels || []); }
  function mediaModels() { return window.MEDIA_MODELS || []; }
  function pluginTools() { return TOOLS.filter(function (t) { return PLUGIN_CATS.indexOf(t.cat) !== -1; }); }
  function allTools() { return officialModels().concat(mediaModels()).concat(pluginTools()); }
  function llmTools() { return officialModels(); }
  function latestModelToRecord(m) {
    var vKey = String(m.id || "").split("/")[0];
    var isCn = ["deepseek", "qwen", "moonshotai", "z-ai", "minimax", "tencent", "bytedance-seed", "baidu", "stepfun", "inclusionai"].indexOf(vKey) !== -1;
    var logoMap = { deepseek: "deepseek", qwen: "qwen", moonshotai: "kimi", "z-ai": "zhipu", minimax: "hailuo", tencent: "yuanbao", "bytedance-seed": "doubao", baidu: "yiyan", stepfun: "yuewen", openai: "chatgpt", anthropic: "claude", google: "gemini", "meta-llama": "llama", meta: "llama", mistralai: "mistral", "x-ai": "grok", perplexity: "perplexity" };
    return {
      id: "latest-" + String(m.id || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      modelId: m.id, name: m.name, cat: isCn ? "llm-cn" : "llm-global", vendorKey: vKey,
      maker: m.vendor || vKey, region: isCn ? "国产" : "海外",
      logo: logoMap[vKey] ? ("./assets/logos-svg/" + logoMap[vKey] + ".svg") : "",
      url: "https://openrouter.ai/" + m.id, created: m.created || 0,
      context: m.context || null, maxOut: null, inputPerM: m.inputPerM != null ? m.inputPerM : null,
      outputPerM: m.outputPerM != null ? m.outputPerM : null, cacheReadPerM: null,
      isOpenWeight: !!m.isOpenWeight, hfId: m.hfId || null,
      modalities: m.modalities || ["text"], modality: m.modality || "",
      outModalities: m.outModalities || ["text"], tokenizer: m.tokenizer || null,
      knowledgeCutoff: m.knowledgeCutoff || null, isModerated: m.isModerated != null ? m.isModerated : null,
      cacheReadPerM: m.cacheReadPerM != null ? m.cacheReadPerM : null,
      cacheWritePerM: m.cacheWritePerM != null ? m.cacheWritePerM : null,
      webSearchPerReq: m.webSearchPerReq != null ? m.webSearchPerReq : null,
      tieredPricing: m.tieredPricing || [], capabilities: m.capabilities || [],
      desc: m.desc || "",
      aaIntelligence: null, aaCoding: null
    };
  }
  function resolveLatestTarget(m) {
    var hit = officialModels().find(function (x) { return x.modelId === m.id; });
    return hit || latestModelToRecord(m);
  }
  function toolById(id) {
    var hit = allTools().find(function (t) { return t.id === id; });
    if (hit) return hit;
    var oldHit = TOOLS.find(function (t) { return t.id === id; });
    if (oldHit) return oldHit;
    var lm = (getLive().latestModels || []);
    for (var i = 0; i < lm.length; i++) { var rec = latestModelToRecord(lm[i]); if (rec.id === id) return rec; }
    return null;
  }
  function catById(id) {
    if (id === "media-image") return { name: "生图模型", id: id };
    if (id === "media-video") return { name: "视频模型", id: id };
    return cfg.categories.find(function (c) { return c.id === id; }) || { name: "其他", id: id };
  }
  function fmtCtx(n) {
    n = Number(n); if (!n || n <= 0) return "未公布";
    if (n >= 1000000) { var mv = Math.round(n / 100000) / 10; return (mv % 1 === 0 ? mv.toFixed(0) : mv.toFixed(1)) + "M"; }
    return Math.round(n / 1024) + "K";
  }
  function fmtPrice(v) { if (v === null || v === undefined || !Number.isFinite(Number(v))) return "—"; return Number(v) === 0 ? "$0" : "$" + Number(v); }
  function fmtPricePair(t) {
    if (t.inputPerM === 0 && t.outputPerM === 0) return "免费 ($0)";
    if (t.inputPerM == null && t.outputPerM == null) return "未公布";
    return fmtPrice(t.inputPerM) + " / " + fmtPrice(t.outputPerM);
  }
  function fmtStars(n) { n = Number(n) || 0; return n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n); }
  function fmtDate(ts) { if (!ts) return "—"; var d = new Date(typeof ts === "number" && ts < 1e12 ? ts * 1000 : ts); return isNaN(d.getTime()) ? "—" : d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function fmtDateTime(iso) { if (!iso) return "待同步"; var d = new Date(iso); return isNaN(d.getTime()) ? "待同步" : fmtDate(d.getTime()) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function finishSentence(s) {
    if (!/(\.{2,}|…)$/.test(s)) return s;
    var body = s.replace(/(\.{2,}|…)+$/, "").trim(), lastEnd = -1, re = /[.!?](?=\s|$)/g, m;
    while ((m = re.exec(body)) !== null) { if (m.index >= 40) lastEnd = m.index; }
    if (lastEnd !== -1) return body.slice(0, lastEnd + 1).trim();
    var cleaned = body.replace(/[,;:\-—(\s]+$/, "")
      .replace(/\b(and|or|with|for|of|to|in|on|at|by|from|that|which|the|a|an|its|their|as|is|are|can|will|such)\s*$/i, "")
      .replace(/[,;:\-—(\s]+$/, "").trim();
    return cleaned ? (/[.!?]$/.test(cleaned) ? cleaned : cleaned + ".") : body;
  }
  function cleanText(raw, maxLen) {
    var s = String(raw || "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\([^)]*$/g, "$1").replace(/[`*_#]+/g, "").replace(/\s+/g, " ").trim();
    if (!maxLen || s.length <= maxLen) return finishSentence(s);
    var cut = s.slice(0, maxLen), sp = cut.lastIndexOf(" ");
    return finishSentence((sp > maxLen * 0.6 ? cut.slice(0, sp) : cut).replace(/[.,;:(\-\s]+$/, ""));
  }
  function modelZhBrief(m) {
    var nm = (String(m.name || "") + " " + String(m.modelId || m.id || "")).toLowerCase();
    var tier = /flash|nano|mini|lite|air|haiku|small|fast|scout/.test(nm) ? "轻量高速档"
      : (/opus|max|ultra|pro|large|maverick|astra|405b/.test(nm) ? "旗舰主力档"
      : (/cyber|legal|translate|coder|code|codex/.test(nm) ? "垂类专项模型" : "均衡通用档"));
    var mods = (m.modalities && m.modalities.length) ? m.modalities : [];
    var modLabel = mods.indexOf("image") !== -1 ? "支持图文多模态" : (mods.indexOf("audio") !== -1 ? "支持多模态输入" : "文本推理对话");
    var priceLabel = (m.inputPerM === 0 && m.outputPerM === 0) ? "API 免费" : (m.inputPerM == null ? "价格未公布" : (m.inputPerM <= 0.5 ? "低价经济档" : (m.inputPerM <= 3 ? "主流定价档" : "高阶定价档")));
    return (m.region ? m.region + " · " : "") + tier + " · " + modLabel + " · " + fmtCtx(m.context) + " 上下文 · " + priceLabel;
  }
  function ago(ts) {
    var m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return "刚刚"; if (m < 60) return m + " 分钟前";
    var h = Math.floor(m / 60); if (h < 24) return h + " 小时前";
    var d = Math.floor(h / 24); return d < 30 ? d + " 天前" : fmtDate(ts);
  }
  var toastTimer;
  function toast(msg) { var t = document.getElementById("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600); }
  window.MJ_TOAST = toast;
  function openFeedbackModal(opts) {
    opts = opts || {};
    var fm = document.getElementById("feedbackModal");
    if (!fm) return;
    var titleEl = document.getElementById("fbModalTitle"), subjEl = document.getElementById("fbSubject"), bodyEl = document.getElementById("fbBody"), mailEl = document.getElementById("fbMailtoBtn"), issEl = document.getElementById("fbIssueBtn");
    var contact = (cfg.ads && cfg.ads.contact) || "haoranc372@gmail.com";
    var subj = opts.subject || "[模界反馈]";
    var body = opts.body || "";
    if (titleEl) titleEl.textContent = opts.title || "数据勘误与内容举报";
    if (subjEl) subjEl.value = subj;
    if (bodyEl) bodyEl.value = body;
    if (mailEl) mailEl.href = "mailto:" + encodeURIComponent(contact) + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
    if (issEl) issEl.href = "https://github.com/haoranc372-jpg/modelhub/issues/new?title=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
    fm.classList.add("open"); fm.setAttribute("aria-hidden", "false");
  }
  window.MJ_FEEDBACK = openFeedbackModal;
  function copyText(txt, okMsg) {
    function fb() { var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); toast(okMsg || "已复制"); } catch (e) {} document.body.removeChild(ta); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast(okMsg || "已复制"); }).catch(fb); else fb();
  }
  var PRICE = { free: ["免费", "free"], freemium: ["免费 + 付费", ""], paid: ["付费", "paid"], open: ["开源", "open"] };
  function priceChip(p) { var x = PRICE[p] || ["官方 API", ""]; return '<span class="chip ' + x[1] + '">' + x[0] + "</span>"; }
  function icon(path, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 16) + '" height="' + (size || 16) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>'; }
  var I_CHAT = "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z";

  var SVG_VENDORS = ["chatgpt","claude","gemini","deepseek","qwen","kimi","zhipu","hailuo","yuanbao","doubao","yiyan","yuewen","llama","mistral","grok","perplexity"];
  function logo(t, size) {
    var cls = "logo-tile" + (size ? " " + size : "");
    var src = String(t.logo || "");
    var m = src.match(/\/([a-z0-9-]+)\.png$/i);
    var isData = false;
    if (m && SVG_VENDORS.indexOf(m[1].toLowerCase()) !== -1) {
      src = "./assets/logos-svg/" + m[1].toLowerCase() + ".svg";
    } else if (window.TOOL_LOGOS && (window.TOOL_LOGOS[t.id] || (m && window.TOOL_LOGOS[m[1]]))) {
      src = window.TOOL_LOGOS[t.id] || window.TOOL_LOGOS[m[1]];
      isData = true;
    }
    if (!src) {
      return '<span class="' + cls + ' fallback" style="background:' + colorOf(t.name) + '">' + esc(String(t.name || "?").charAt(0)) + '</span>';
    }
    var fb = "this.parentNode.classList.add('fallback');this.parentNode.style.background='" + colorOf(t.name) + "';this.parentNode.textContent='" + esc(t.name.charAt(0)) + "'";
    var attrs = isData ? 'decoding="sync"' : 'loading="lazy" decoding="async"';
    return '<span class="' + cls + '"><img src="' + esc(src) + '" alt="' + esc(t.name) + '" width="36" height="36" ' + attrs + ' onerror="' + fb + '"></span>';
  }
  function liveBadgeHtml() {
    var lv = getLive();
    var lbl = lv.syncing ? "正在同步 OpenRouter 与 GitHub..." : ("数据来源：OpenRouter（" + (lv.status === "live" ? "实时同步 " : "快照 ") + fmtDateTime(lv.updatedAt) + "）");
    return '<div class="live-meta"><span class="live-badge"><i class="live-dot' + (lv.syncing ? " syncing" : "") + '"></i>' + lbl + '</span>' +
      '<button type="button" class="refresh-btn' + (lv.syncing ? " spinning" : "") + '" data-sync-live aria-label="立即从 OpenRouter 与 GitHub 同步数据">' +
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 11-2.64-6.36"/><path d="M21 3v6h-6"/></svg> 立即同步</button></div>';
  }
  function adFxHtml() {
    return '<span class="ad-fx" aria-hidden="true"><i class="ad-orb ad-orb-1"></i><i class="ad-orb ad-orb-2"></i><i class="ad-beam ad-beam-1"></i><i class="ad-beam ad-beam-2"></i><i class="ad-glass-sweep"></i></span>';
  }
  function adBanner(a) {
    if (a.html) return '<div class="ad-banner" style="padding:0">' + a.html + '</div>';
    if (a.image) return '<a class="ad-banner" href="' + esc(a.url) + '" style="padding:0"><span class="ad-label">赞助</span><img src="' + esc(a.image) + '" alt="' + esc(a.title) + '" style="width:100%;height:100%;object-fit:cover"></a>';
    var artHtml = a.art ? '<img class="ad-art" src="' + esc(a.art) + '" alt="" aria-hidden="true">' : "";
    return '<a class="ad-banner' + (a.art ? " has-art" : "") + '" href="' + esc(a.url) + '" style="--ad-accent:' + esc(a.accent || "#d6d3d1") + '">' + artHtml + adFxHtml() + '<span class="ad-label">赞助</span>' +
      '<span class="ad-emblem">' + esc(a.monogram || "01") + '</span><div style="min-width:0"><h4>' + esc(a.title) + '</h4><p>' + esc(a.desc) + '</p></div><span class="ad-cta">' + esc(a.cta) + '</span></a>';
  }
  function adSide() {
    var a = cfg.ads.sidebar; if (!cfg.ads.enabled || !a || !a.enabled) return "";
    if (a.html) return '<div class="ad-side">' + a.html + '</div>';
    if (a.image) return '<a class="ad-side" href="' + esc(a.url) + '" style="padding:0"><span class="ad-label">赞助</span><img src="' + esc(a.image) + '" alt="" style="width:100%"></a>';
    return '<a class="ad-side" href="' + esc(a.url) + '" style="--ad-accent:' + esc(a.accent || "#a1a1aa") + '">' + adFxHtml() + '<span class="ad-label">赞助</span>' +
      '<div class="ad-side-head"><span class="ad-emblem" style="width:32px;height:32px;font-size:11px">' + esc(a.monogram || "合") + '</span><h4>' + esc(a.title) + '</h4></div>' +
      '<p>' + esc(a.desc) + '</p><span class="ad-cta">' + esc(a.cta) + '</span></a>';
  }
  function pickDistinctVendors(items, limit) {
    var seen = {}, out = [];
    var ordered = items.slice().sort(function (a, b) {
      var aSpec = /cyber|legal|translate|mt2/i.test(a.modelId || "") ? 1 : 0;
      var bSpec = /cyber|legal|translate|mt2/i.test(b.modelId || "") ? 1 : 0;
      if (aSpec !== bSpec) return aSpec - bSpec;
      return (b.created || 0) - (a.created || 0);
    });
    for (var i = 0; i < ordered.length; i++) {
      var k = ordered[i].vendorKey || ordered[i].id;
      if (seen[k]) continue; seen[k] = true; out.push(ordered[i]);
      if (out.length >= limit) break;
    }
    return out;
  }
  function homeLiveFeedHtml() {
    var hub = window.AUTH_HUB;
    var chs = hub ? hub.getChannels() : (cfg.chatChannels || []);
    var cur = chs.find(function (c) { return c.id === ui.homeChatCh; }) || chs[0] || { id: "general", name: "综合闲聊" };
    ui.homeChatCh = cur.id;
    var list = hub ? (hub.getMessages(cur.id) || []).slice(-12) : [];
    var u = hub ? hub.getUser() : null;
    var tabs = chs.map(function (c) {
      return '<button type="button" class="hf-tab' + (c.id === cur.id ? " active" : "") + '" data-hchat-ch="' + esc(c.id) + '">' + esc(c.name) + '</button>';
    }).join("");
    var streamHtml = list.length ? list.map(function (m) {
      var av = m.userAvatar
        ? '<img class="hf-av" src="' + esc(m.userAvatar) + '" alt="" width="28" height="28">'
        : '<span class="hf-av" aria-hidden="true">' + esc((m.userName || "访").charAt(0).toUpperCase()) + '</span>';
      var ref = m.modelCard
        ? '<a class="hf-card-ref" href="#/tool/' + esc(m.modelCard.id || "") + '"><span>' + esc(m.modelCard.name || "") + '</span><small>' + esc(m.modelCard.modelId || m.modelCard.maker || "") + '</small></a>'
        : "";
      return '<div class="hf-msg">' + av + '<div class="hf-msg-body"><div class="hf-msg-meta"><b>' + esc(m.userName || "开发者") + '</b><time>' + ago(m.createdAt) + '</time></div>' +
        (m.content ? '<div class="hf-msg-text">' + esc(m.content) + '</div>' : "") + ref + '</div></div>';
    }).join("") : '<div class="hf-empty"><p>暂无发言。</p><p class="hf-empty-sub">在下方发第一条，或去 <a href="#/chat?ch=' + esc(cur.id) + '">聊天广场</a> 发模型卡。</p></div>';
    var ph = u ? "分享实测或提问..." : "输入发言，发送前登录";
    return '<section class="home-feed-panel" id="homeLiveFeed">' +
      '<div class="hf-head"><div class="hf-tabs" role="tablist" aria-label="聊天频道">' + tabs + '</div>' +
      '<a class="hf-full-link" href="#/chat?ch=' + esc(cur.id) + '">完整聊天室 ↗</a></div>' +
      '<div class="hf-stream" id="homeFeedStream">' + streamHtml + '</div>' +
      '<form class="hf-compose" id="homeChatForm">' +
        '<input id="homeChatInput" type="text" maxlength="500" autocomplete="off" placeholder="' + esc(ph) + '">' +
        '<button type="submit" class="btn btn-primary btn-sm">发送</button>' +
      '</form></section>';
  }
  function homeModelRowsHtml() {
    var tab = ui.homeModelTab || "llm", reg = ui.homeModelRegion || "all", q = (ui.homeModelFilter || "").trim().toLowerCase();
    if (tab === "image" || tab === "video") {
      var mList = mediaModels().filter(function (m) {
        if (m.mediaType !== tab) return false;
        if (reg !== "all" && m.region !== reg) return false;
        if (!q) return true;
        return [m.name, m.modelId, m.maker, m.desc].join(" ").toLowerCase().indexOf(q) !== -1;
      });
      var mHead = '<div class="ml-head"><span>模型版本</span><span>' + (tab === "video" ? "分辨率 / 时长" : "输出分辨率") + '</span><span>计费方式</span><span style="text-align:right">权重</span></div>';
      return mHead + (mList.length ? mList.map(mediaLedgerRow).join("") : '<div class="empty-line" style="border:0;border-radius:0">没有匹配的模型版本。</div>');
    }
    var pool = officialModels().filter(function (m) {
      if (reg !== "all" && m.region !== reg) return false;
      if (!q) return true;
      return [m.name, m.modelId, m.maker].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var list = (reg === "all" && !q) ? pickDistinctVendors(pool, 14) : pool.slice(0, 14);
    var head = '<div class="ml-head"><span>模型版本</span><span>上下文</span><span>输入 / 输出 (1M)</span><span style="text-align:right">权重</span></div>';
    return head + (list.length ? list.map(modelLedgerRow).join("") : '<div class="empty-line" style="border:0;border-radius:0">没有匹配的模型版本。</div>');
  }
  function homeModelTableHtml() {
    var llmCnt = officialModels().length;
    var imgCnt = mediaModels().filter(function (m) { return m.mediaType === "image"; }).length;
    var vidCnt = mediaModels().filter(function (m) { return m.mediaType === "video"; }).length;
    var tabs = [["llm", "语言模型", llmCnt], ["image", "生图模型", imgCnt], ["video", "视频模型", vidCnt]];
    var regs = [["all", "全部"], ["国产", "国产"], ["海外", "海外"]];
    var curTab = (ui.homeModelTab === "image" || ui.homeModelTab === "video") ? ui.homeModelTab : "llm";
    return '<section class="gh-box">' +
      '<div class="gh-box-head"><div class="gh-tabs">' + tabs.map(function (t) {
        return '<button type="button" class="gh-tab' + (curTab === t[0] ? " active" : "") + '" data-hmtab="' + t[0] + '">' + t[1] + ' <small>' + t[2] + '</small></button>';
      }).join("") + '</div><div class="gh-head-right"><div class="gh-reg-group" role="group" aria-label="地区筛选">' + regs.map(function (r) {
        return '<button type="button" class="gh-reg-btn' + ((ui.homeModelRegion || "all") === r[0] ? " active" : "") + '" data-hmreg="' + r[0] + '">' + r[1] + '</button>';
      }).join("") + '</div><input id="homeModelFilter" class="gh-filter-input" type="search" value="' + esc(ui.homeModelFilter || "") + '" placeholder="筛选模型..." autocomplete="off"></div></div>' +
      '<div class="model-ledger' + (curTab === "image" || curTab === "video" ? " is-media" : "") + '" id="homeModelTableBody">' + homeModelRowsHtml() + '</div>' +
      '<div class="gh-box-foot"><span>三大分类 · 语言 ' + llmCnt + ' / 生图 ' + imgCnt + ' / 视频 ' + vidCnt + '</span><a href="#/models?view=' + curTab + '">查看全部 →</a></div></section>';
  }
  function newsFeed() { return window.MODELHUB_NEWS || { updatedAt: "", sourcesCount: 0, items: [] }; }
  function newsKindLabel(k) { return k === "official" ? "官方" : (k === "oss" ? "开源" : "掌舵人"); }
  function homeNewsRailHtml() {
    var nf = newsFeed(), list = (nf.items || []).slice(0, 6);
    var rows = list.length ? list.map(function (it) {
      var ts = it.publishedAt ? ago(new Date(it.publishedAt).getTime()) : "";
      var rel = it.isRelease ? '<span class="news-badge rel">新版本</span>' : "";
      return '<a class="gh-news-row" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<div class="gh-news-top"><span class="news-badge ' + esc(it.kind) + '">' + newsKindLabel(it.kind) + '</span>' + rel + '<span class="gh-news-vendor">' + esc(it.vendor) + '</span><time>' + esc(ts) + '</time></div>' +
        '<div class="gh-news-title">' + esc(it.title) + '</div></a>';
    }).join("") : '<div class="empty-line" style="border:0;border-radius:0">暂无动态，等待自动同步。</div>';
    return '<section class="gh-box"><div class="gh-box-head"><span>大厂与掌舵人动态</span><a href="#/news">全部 →</a></div>' + rows +
      '<div class="gh-box-foot"><span>每 30 分钟自动同步 · ' + fmtDateTime(nf.updatedAt) + '</span><a href="#/news">查看 ' + (nf.items || []).length + ' 条 →</a></div></section>';
  }
  function newsItemsHtml() {
    var nf = newsFeed(), q = (ui.newsQuery || "").trim().toLowerCase();
    var list = (nf.items || []).filter(function (it) {
      if (ui.newsKind !== "all" && it.kind !== ui.newsKind) return false;
      if (ui.newsReleaseOnly && !it.isRelease) return false;
      if (!q) return true;
      return [it.title, it.vendor, it.source].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    if (!list.length) return '<div class="empty-line"><span>当前筛选下暂无匹配的动态。</span></div>';
    return '<div class="news-list">' + list.map(function (it) {
      var ts = it.publishedAt ? fmtDateTime(it.publishedAt) : "";
      var rel = it.isRelease ? '<span class="news-badge rel">疑似新版本</span>' : "";
      return '<article class="news-item">' +
        '<div class="news-item-meta"><span class="news-badge ' + esc(it.kind) + '">' + newsKindLabel(it.kind) + '</span>' + rel + '<b>' + esc(it.vendor) + '</b><span class="news-src">' + esc(it.source) + '</span><time class="mono-val">' + esc(ts) + '</time></div>' +
        '<div class="news-item-main"><a class="news-item-title" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(it.title) + ' ↗</a><a class="btn btn-ghost btn-sm" href="#/chat?ch=general">讨论</a></div>' +
      '</article>';
    }).join("") + '</div>';
  }
  function renderNewsPage() {
    var nf = newsFeed();
    var kinds = [["all", "全部"], ["official", "官方公告"], ["oss", "开源发布"], ["leader", "掌舵人动态"]];
    app.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><div class="crumb"><a href="#/">首页</a> / 大厂动态</div><h1>大厂与掌舵人动态</h1><p>每 30 分钟自动聚合官方博客 RSS、官方 GitHub 组织与公开报道（仅展示标题与原站直达链接）</p></div>' +
      '<div class="sub-meta-row"><span class="mono-val" id="newsSyncTime">最近同步 ' + fmtDateTime(nf.updatedAt) + ' · ' + (nf.sourcesCount || 0) + ' 个源</span><button type="button" class="sub-sync-btn" data-sync-news>刷新</button></div></header>' +
      '<div class="sub-bar"><div class="sub-bar-row">' +
        '<div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="newsSearch" type="search" value="' + esc(ui.newsQuery || "") + '" placeholder="搜索厂商、掌舵人或版本关键词..." autocomplete="off"></div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<div class="lb-tabs">' + kinds.map(function (k) { return '<button type="button" class="lb-tab' + (ui.newsKind === k[0] ? " active" : "") + '" data-nkind="' + k[0] + '">' + k[1] + '</button>'; }).join("") + '</div>' +
          '<button type="button" class="tab' + (ui.newsReleaseOnly ? " active" : "") + '" data-nrel>仅看版本发布</button>' +
        '</div>' +
      '</div></div>' +
      '<div id="newsContent">' + newsItemsHtml() + '</div></div>';
  }
  function homeCnSnapshotHtml() {
    var cns = officialModels().filter(function (m) { return m.cat === "llm-cn"; });
    var rs = (window.AUTH_HUB && window.AUTH_HUB.getRatings) ? window.AUTH_HUB.getRatings() : [];
    var vMap = {};
    cns.forEach(function (m) { if (!vMap[m.vendorKey]) vMap[m.vendorKey] = { k: m.vendorKey, maker: m.maker, logo: m.logo, cnt: 0, sum: 0, vers: 0 }; vMap[m.vendorKey].vers++; });
    rs.forEach(function (r) { if (vMap[r.vendorKey]) { vMap[r.vendorKey].cnt++; vMap[r.vendorKey].sum += Number(r.score) || 0; } });
    var rows = Object.keys(vMap).map(function (k) { var v = vMap[k]; v.avg = v.cnt ? (v.sum / v.cnt).toFixed(1) : null; return v; })
      .sort(function (a, b) { return (Number(b.avg) || 0) - (Number(a.avg) || 0) || b.cnt - a.cnt || b.vers - a.vers; }).slice(0, 5);
    var sbAd = cfg.ads && cfg.ads.sidebar;
    var sponsor = (cfg.ads && cfg.ads.enabled && sbAd && sbAd.enabled && (sbAd.image || sbAd.html))
      ? adSide()
      : '<div class="gh-sponsor-line">赞助与商务合作 · <a href="mailto:' + esc(cfg.ads.contact) + '">' + esc(cfg.ads.contact) + '</a> · <a href="#/ads">说明</a></div>';
    return '<section class="gh-box"><div class="gh-box-head"><span>国模之光 · 厂家概览</span><a href="#/cn-light">去评分 →</a></div>' +
      rows.map(function (v) {
        var vAv = v.logo ? '<img src="' + esc(v.logo) + '" alt="" width="20" height="20">' : '<span class="vr-logo-fb" style="width:20px;height:20px;border-radius:4px;font-size:10px" aria-hidden="true">' + esc(String(v.maker || "?").charAt(0)) + '</span>';
        return '<a class="gh-cn-row" href="#/cn-light"><div class="gh-cn-l">' + vAv + '<b>' + esc(v.maker) + '</b></div>' +
          '<span class="gh-cn-r">' + (v.avg ? (v.avg + '/5 (' + v.cnt + ')') : (v.vers + ' 版本')) + '</span></a>';
      }).join("") +
      '<div class="gh-box-foot"><span>' + rs.length + ' 条真实评分</span><a href="#/cn-light">查看完整榜 →</a></div></section>' + homeNewsRailHtml() + sponsor;
  }
  function renderHome() {
    var offCount = officialModels().length;
    var realBanners = (cfg.ads.enabled && cfg.ads.homeBanners) ? cfg.ads.homeBanners.filter(function (a) { return a.image || a.html; }) : [];
    var banners = realBanners.length ? '<div class="ad-banners">' + realBanners.map(adBanner).join("") + '</div>' : "";
    // 3-tier inclined 3D solar-system orbits around the Sun core (all ry > sun radius 62.4 in 520 viewBox)
    var tiers = [
      { rx: 128, ry: 66, tilt: -18, backOp: 0.28, frontOp: 0.56 },
      { rx: 178, ry: 90, tilt: -8, backOp: 0.23, frontOp: 0.50 },
      { rx: 226, ry: 114, tilt: 4, backOp: 0.19, frontOp: 0.44 }
    ];
    var backPaths = "", frontPaths = "";
    tiers.forEach(function (tr) {
      var tf = ' transform="rotate(' + tr.tilt + ' 260 260)"';
      var bD = "M " + (260 - tr.rx) + " 260 A " + tr.rx + " " + tr.ry + " 0 0 1 " + (260 + tr.rx) + " 260";
      var fD = "M " + (260 - tr.rx) + " 260 A " + tr.rx + " " + tr.ry + " 0 0 0 " + (260 + tr.rx) + " 260";
      backPaths += '<path d="' + bD + '"' + tf + ' stroke="rgba(226,232,240,' + tr.backOp + ')" stroke-width="1" stroke-dasharray="2 5"/>';
      frontPaths += '<path d="' + fD + '"' + tf + ' stroke="url(#orreryFrontGrad)" stroke-width="1.3" opacity="' + (tr.frontOp * 1.9).toFixed(2) + '"/>';
    });
    var defs = '<defs><linearGradient id="orreryFrontGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#fde68a" stop-opacity="0.45"/><stop offset="50%" stop-color="#ffffff" stop-opacity="0.72"/><stop offset="100%" stop-color="#bae6fd" stop-opacity="0.52"/></linearGradient></defs>';
    var backSvg = '<svg class="orrery-svg orrery-rings-back" viewBox="0 0 520 520" fill="none" aria-hidden="true">' + backPaths + '</svg>';
    var frontSvg = '<svg class="orrery-svg orrery-rings-front" viewBox="0 0 520 520" fill="none" aria-hidden="true">' + defs + frontPaths + '</svg>';
    var orbitVendors = [
      { key: "deepseek", label: "DeepSeek", icon: "deepseek", region: "cn", rx: 0.24615, ry: 0.12692, tilt: -18, speed: 0.48, phase: 0.35 },
      { key: "openai", label: "OpenAI", icon: "chatgpt", region: "gl", rx: 0.24615, ry: 0.12692, tilt: -18, speed: 0.48, phase: 3.49 },
      { key: "qwen", label: "通义千问", icon: "qwen", region: "cn", rx: 0.34231, ry: 0.17308, tilt: -8, speed: 0.31, phase: 1.55 },
      { key: "anthropic", label: "Claude", icon: "claude", region: "gl", rx: 0.34231, ry: 0.17308, tilt: -8, speed: 0.31, phase: 4.69 },
      { key: "moonshotai", label: "Kimi", icon: "kimi", region: "cn", rx: 0.43462, ry: 0.21923, tilt: 4, speed: 0.20, phase: 2.55 },
      { key: "google", label: "Gemini", icon: "gemini", region: "gl", rx: 0.43462, ry: 0.21923, tilt: 4, speed: 0.20, phase: 5.69 }
    ];
    var nexusDefault = '<div class="nexus-default"><span class="nexus-monogram"><img src="./assets/brand/modelhub-icon.svg?v=20261229v" alt="模界" width="36" height="36" decoding="sync"></span><span class="nexus-title">MODELHUB</span><span class="nexus-meta"><i class="live-dot"></i>' + offCount + ' 在售版本</span></div>';
    var orbitStageHtml = '<div class="hero-orrery" id="heroOrrery" aria-label="主流大模型 3D 行星轨道">' +
      backSvg +
      '<div class="hero-sun hero-nexus" id="heroCoreLens" data-default-count="' + offCount + '">' +
        '<span class="sun-corona" aria-hidden="true"></span>' +
        '<span class="nexus-ring r-outer" aria-hidden="true"></span>' +
        '<div class="nexus-lens" id="heroLensBody">' + nexusDefault + '</div>' +
      '</div>' +
      frontSvg +
      orbitVendors.map(function (v) {
        var hit = officialModels().find(function (m) { return m.vendorKey === v.key && !/cyber/i.test(m.modelId || ""); }) || officialModels().find(function (m) { return m.vendorKey === v.key; });
        var href = hit ? ("#/tool/" + esc(hit.id)) : "#/models";
        var lbl = hit ? (v.label + " · " + hit.name) : v.label;
        var meta = hit ? (fmtCtx(hit.context) + " · " + ((hit.inputPerM === 0 && hit.outputPerM === 0) ? "免费" : (hit.inputPerM != null ? "$" + hit.inputPerM + "/M" : "待公布"))) : "查看全部版本";
        return '<a class="planet-node orbit-node ' + v.region + '" href="' + href + '" title="' + esc(lbl) + '" aria-label="' + esc(lbl) + '"' +
          ' data-orbit-vendor="' + esc(v.label) + '" data-orbit-model="' + esc(hit ? hit.name : v.label) + '" data-orbit-meta="' + esc(meta) + '" data-orbit-logo="./assets/logos-svg/' + v.icon + '.svg"' +
          ' data-rx="' + v.rx + '" data-ry="' + v.ry + '" data-tilt="' + v.tilt + '" data-speed="' + v.speed + '" data-phase="' + v.phase + '">' +
          '<span class="planet-orb"><span class="planet-core"><img src="./assets/logos-svg/' + v.icon + '.svg" alt="' + esc(v.label) + '" width="20" height="20" decoding="sync"></span></span>' +
          '<span class="planet-tag">' + esc(v.label) + '</span></a>';
      }).join("") + '</div>';
    var lvNow = getLive();
    var cnCount = officialModels().filter(function (m) { return m.region === "国产"; }).length;
    var glCount = officialModels().filter(function (m) { return m.region === "海外"; }).length;
    app.innerHTML =
      '<div class="hero-band" id="heroBand"><canvas id="rbHeroCanvas" class="rb-hero-canvas" aria-hidden="true"></canvas><canvas id="rbHeroFgCanvas" class="rb-hero-fg-canvas" aria-hidden="true"></canvas><div class="wrap">' +
        '<section class="hero-split">' +
        '<div class="wb-hero-left">' +
          '<div class="wb-head"><div class="wb-repo-id">模界<span class="wb-slash">/</span>模型讨论与索引<span class="wb-tag">实时同步</span></div>' +
            '<div class="wb-sync-meta"><span id="homeSyncTime">快照 ' + fmtDateTime(lvNow.updatedAt) + '</span><button type="button" class="wb-sync-btn" data-sync-live>刷新</button></div></div>' +
          '<p class="wb-sub">' + offCount + ' 个语言版本（国产 ' + cnCount + ' / 海外 ' + glCount + '）· ' + mediaModels().length + ' 款生图与视频模型</p>' +
          homeLiveFeedHtml() + '</div>' +
        '<div class="hero-visual">' + orbitStageHtml + '<div class="orrery-legend"><span><i class="ol-dot cn"></i>国产</span><span><i class="ol-dot gl"></i>海外</span><span>悬停预览</span></div></div></section></div></div>' +
      '<div class="wrap">' +
        '<div class="gh-home-grid"><main id="homeDiscussMain">' + homeModelTableHtml() + '</main><aside class="gh-side-stack" id="homeDiscussRail">' + homeCnSnapshotHtml() + '</aside></div>' +
        banners + '</div>';
  }
  function renderSearch(q) {
    var kw = (q || "").trim().toLowerCase(), list = allTools();
    var hitTools = kw ? list.filter(function (t) { return [t.name, t.modelId || "", t.maker, t.desc, t.region, catById(t.cat).name].concat(t.features || []).join(" ").toLowerCase().indexOf(kw) !== -1; }) : list;
    var cards = hitTools.map(function (t) { return t.mediaType ? mediaModelCard(t) : (t.modelId ? chromaModelCard(t) : chromaToolCard(t)); }).join("");
    var vidSec = (q && window.VIDEO_UI && window.VIDEO_UI.searchSectionHtml) ? window.VIDEO_UI.searchSectionHtml(q) : "";
    app.innerHTML = '<div class="wrap sub-page"><header class="sub-head"><div><div class="crumb"><a href="#/">首页</a> / 搜索</div><h1>搜索：' + esc(q || "全部") + '</h1><p>共 ' + hitTools.length + ' 条站内结果</p></div></header>' +
      (hitTools.length ? '<div class="model-grid">' + cards + '</div>' : '<div class="empty-line"><span>站内暂无匹配模型或插件，已为你匹配下方教程链接。</span></div>') + vidSec + '</div>';
  }

  function modelDossierHtml(t) {
    var specs = window.MODEL_SPECS || { vendors: {}, models: {} };
    var vSpec = (specs.vendors && specs.vendors[t.vendorKey]) || {};
    var mSpec = (specs.models && specs.models[t.modelId]) || {};
    var chipTxt = mSpec.chip || vSpec.chip || "厂商未公开";
    var chipStatus = mSpec.chip ? "公开披露" : (vSpec.chipStatus || "未公开");
    var chipBadgeCls = chipStatus === "公开披露" ? "open" : (chipStatus === "部分披露" ? "paid" : "");
    var chipNote = vSpec.chipNote || "未查到公开硬件披露";
    var capLabel = { reasoning: "原生深度思考", reasoning_effort: "可调思考强度", tools: "工具调用 / MCP", structured_outputs: "结构化 JSON 输出", logprobs: "Logprobs 概率输出", web_search_options: "内置联网搜索选项" };
    var caps = (t.capabilities || []).map(function (c) { return '<span class="cap-pill">' + esc(capLabel[c] || c) + '</span>'; }).join("");
    var tiers = (t.tieredPricing || []).map(function (o) {
      return '输入超过 <b>' + fmtCtx(o.minTokens) + '</b> Token 时：' + fmtPrice(o.inputPerM) + ' / ' + fmtPrice(o.outputPerM) + '（per 1M）';
    }).join("；");
    var extraFee = [];
    if (t.cacheReadPerM != null) extraFee.push("缓存读 " + fmtPrice(t.cacheReadPerM) + "/M");
    if (t.cacheWritePerM != null) extraFee.push("缓存写 " + fmtPrice(t.cacheWritePerM) + "/M");
    if (t.webSearchPerReq != null) extraFee.push("联网搜索 $" + t.webSearchPerReq + "/次");
    var posTxt = mSpec.positioning || (modelZhBrief(t) + (caps ? "；支持 API 编程调用与结构化任务接入。" : "。"));
    var archTxt = mSpec.arch || "官方未公开总参数量 / 激活参数细节";
    var licTxt = mSpec.license || (t.isOpenWeight ? "开源权重（请以 Hugging Face 仓库协议为准）" : "商业闭源 API");
    var modDir = t.modality || (((t.modalities && t.modalities.length) ? t.modalities.join("+") : "text") + "->" + ((t.outModalities && t.outModalities.length) ? t.outModalities.join("+") : "text"));
    return '<div class="panel dossier-panel"><h2>技术档案<span class="source-pill" style="margin-left:8px;vertical-align:middle">公开数据</span></h2>' +
      '<p class="official-note">参数来自 OpenRouter 与厂商公开披露，未公开项如实标注。</p>' +
      '<div class="dossier-pos"><span>产品定位</span><p>' + esc(posTxt) + '</p></div>' +
      '<div class="dossier-grid">' +
        '<div class="dossier-item"><span>训练芯片 <em class="chip ' + chipBadgeCls + '" style="margin-left:6px">' + esc(chipStatus) + '</em></span><b>' + esc(chipTxt) + '</b><small>' + esc(chipNote) + '</small></div>' +
        '<div class="dossier-item"><span>架构与规模</span><b>' + esc(archTxt) + '</b><small>协议：' + esc(licTxt) + '</small></div>' +
        '<div class="dossier-item"><span>模态 / 分词</span><b>' + esc(modDir) + '</b><small>Tokenizer：' + esc(t.tokenizer || "未公布") + '</small></div>' +
        '<div class="dossier-item"><span>知识截止 / 审核</span><b>' + esc(t.knowledgeCutoff || "未公布") + '</b><small>审核过滤：' + (t.isModerated === true ? "开启" : (t.isModerated === false ? "关闭" : "未注明")) + '</small></div>' +
      '</div>' +
      (caps ? '<div class="dossier-sub"><span>原生能力支持（OpenRouter supported_parameters）</span><div class="cap-pills">' + caps + '</div></div>' : "") +
      ((extraFee.length || tiers) ? '<div class="tier-price-note">' + (extraFee.length ? '<div><b>附加计费：</b>' + esc(extraFee.join(" · ")) + '</div>' : "") + (tiers ? '<div><b>长上下文阶梯价：</b>' + tiers + '</div>' : "") + '</div>' : "") +
    '</div>';
  }
  function estimateDeployTier(t) {
    var raw = [t.name || "", t.hfId || "", t.modelId || ""].join(" ");
    var mo = raw.match(/(\d+(?:\.\d+)?)\s*([BT])(?![a-z])(?:[\s_-]*A(\d+(?:\.\d+)?)\s*B)?/i);
    if (!mo) return { badge: "需查看权重页确认参数规模", tone: "mid", vram: "未在型号名中标出参数量", fit: "请先打开 Hugging Face / 魔搭社区查看权重大小与量化版本，再决定本地还是云端运行。" };
    var totalB = parseFloat(mo[1]) * (mo[2].toUpperCase() === "T" ? 1000 : 1);
    var actB = mo[3] ? parseFloat(mo[3]) : null;
    if (totalB <= 4) return { badge: "消费级轻跑 · 笔记本/CPU 可跑", tone: "easy", vram: "Q4 量化约 2–4 GB 显存或内存", fit: "非常适合普通电脑、MacBook M 系列或集显本地部署，Ollama / LM Studio 一键即可跑起。" };
    if (totalB <= 14) return { badge: "主流消费卡可跑 · 入门推荐", tone: "easy", vram: "Q4 量化约 6–12 GB 显存", fit: "RTX 3060/4060 以上显卡或 16GB+ 统一内存 Mac 均可流畅对话。" };
    if (totalB <= 40) return { badge: actB ? ("MoE 稀疏架构 · 进阶单卡可试（激活约 " + actB + "B）") : "进阶单卡 · 需大显存/大内存", tone: "mid", vram: "Q4 量化约 18–26 GB 显存/统一内存", fit: "推荐 RTX 3090/4090（24GB）或 32GB+ 统一内存 Mac；显存不足时优先挑 Q3/IQ4 量化版。" };
    if (totalB <= 100) return { badge: actB ? ("大参数 MoE · 工作站/高配 Mac（激活约 " + actB + "B）") : "多卡/高配工作站级", tone: "hard", vram: "Q4 量化约 42–64 GB 显存/统一内存", fit: "建议 64GB–128GB 统一内存 Mac Studio、双卡 3090/4090，或直接租用云端算力/走 API。" };
    return { badge: "集群/服务器级大模型 · 建议云算力或 API", tone: "hard", vram: "通常需多卡服务器 / 大内存节点（100GB+）", fit: "不建议普通家用电脑本地硬扛完整版；可优先寻找社区蒸馏小参数版，或直接调用 API / 云 GPU 部署。" };
  }
  function openDeployHtml(t) {
    if (!t.isOpenWeight && !t.hfId) return "";
    var tier = estimateDeployTier(t), kw = t.name || t.modelId || "", encKw = encodeURIComponent(kw);
    var hfUrl = t.hfId ? ("https://huggingface.co/" + t.hfId) : ("https://huggingface.co/models?search=" + encKw);
    var ollamaCmd = t.hfId ? ("ollama run hf.co/" + t.hfId) : ("ollama search " + kw);
    var vllmCmd = t.hfId ? ("vllm serve " + t.hfId) : ("# 请在 Hugging Face 确认 repo ID 后运行 vllm serve <repo>");
    var biliModel = "https://search.bilibili.com/all?keyword=" + encodeURIComponent(kw + " 本地部署 Ollama");
    var biliBeginner = "https://search.bilibili.com/all?keyword=" + encodeURIComponent("Ollama LM Studio 本地部署大模型 保姆级教程");
    var ytModel = "https://www.youtube.com/results?search_query=" + encodeURIComponent(kw + " local Ollama LM Studio");
    var msUrl = "https://modelscope.cn/models?name=" + encKw;
    var ollamaUrl = "https://ollama.com/search?q=" + encKw;
    return '<div class="panel deploy-panel">' +
      '<div class="dossier-head"><h2 style="margin:0">本地部署</h2><span class="deploy-tier ' + tier.tone + '">' + esc(tier.badge) + '</span></div>' +
      '<p class="official-note" style="margin:6px 0 12px"><b>显存估算：</b>' + esc(tier.vram) + ' · ' + esc(tier.fit) + '</p>' +
      '<div class="deploy-grid">' +
        '<div class="deploy-card"><h3>1. Ollama</h3><p>装好 Ollama 后直接拉取运行。</p><div class="deploy-cmd"><code>' + esc(ollamaCmd) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(ollamaCmd) + '">复制</button></div><a class="deploy-mini-link" href="' + ollamaUrl + '" target="_blank" rel="noopener noreferrer">Ollama 搜索 ↗</a></div>' +
        '<div class="deploy-card"><h3>2. LM Studio</h3><p>搜索模型名，优先选 <b>Q4_K_M</b> 量化版下载。</p><div class="deploy-cmd"><code>' + esc(kw) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(kw) + '">复制词</button></div><a class="deploy-mini-link" href="https://lmstudio.ai" target="_blank" rel="noopener noreferrer">LM Studio ↗</a></div>' +
        '<div class="deploy-card"><h3>3. 魔搭 / vLLM</h3><p>国内可用魔搭加速，多卡服务用 vLLM 启动。</p><div class="deploy-cmd"><code>' + esc(vllmCmd) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(vllmCmd) + '">复制</button></div><div class="deploy-inline-links"><a href="' + msUrl + '" target="_blank" rel="noopener noreferrer">魔搭镜像 ↗</a><a href="' + esc(hfUrl) + '" target="_blank" rel="noopener noreferrer">Hugging Face ↗</a></div></div>' +
      '</div>' +
      '<div class="deploy-tut"><span class="deploy-tut-lbl">实操视频教程（实时检索，避免失效死链）：</span><div class="deploy-links">' +
        '<a class="deploy-link-btn bili" href="' + biliModel + '" target="_blank" rel="noopener noreferrer">▶ B站搜该模型部署教程 ↗</a>' +
        '<a class="deploy-link-btn bili" href="' + biliBeginner + '" target="_blank" rel="noopener noreferrer">▶ B站 Ollama / LM Studio 保姆级 ↗</a>' +
        '<a class="deploy-link-btn yt" href="' + ytModel + '" target="_blank" rel="noopener noreferrer">▶ YouTube 本地实测教程 ↗</a>' +
        '<a class="deploy-link-btn" href="#/chat?ch=' + (t.cat === "llm-cn" ? "cn-models" : "global-models") + '&card=' + encodeURIComponent(t.id) + '">💬 带卡进群问量化选择 →</a>' +
      '</div></div></div>';
  }
  function renderTool(id) {
    var t = toolById(id);
    if (!t) { app.innerHTML = '<div class="wrap"><div class="page-head"><h1>未找到该模型或工具</h1><p><a href="#/" style="color:var(--brand-2)">返回首页 →</a></p></div></div>'; return; }
    var c = catById(t.cat), isMedia = !!t.mediaType, isLlm = !!t.modelId && !isMedia;
    var mcpHtml = "";
    if (t.mcpConfig) {
      var jsonStr = JSON.stringify(t.mcpConfig, null, 2), pathLabel = ui.mcpTab === "claude" ? "claude_desktop_config.json" : ".cursor/mcp.json";
      mcpHtml = '<div class="panel"><div class="mcp-head"><h2 style="margin:0">一键接入配置（MCP JSON）</h2><div class="lb-tabs"><button type="button" class="lb-tab' + (ui.mcpTab === "cursor" ? " active" : "") + '" data-mcp-tab="cursor">Cursor</button><button type="button" class="lb-tab' + (ui.mcpTab === "claude" ? " active" : "") + '" data-mcp-tab="claude">Claude Desktop</button></div></div>' +
        '<p class="mcp-path">粘贴到 <code>' + pathLabel + '</code> 即可启用。</p>' +
        '<div class="code-box"><div class="code-bar"><span>' + pathLabel + '</span><button type="button" class="copy-chip" data-copy-mcp="' + esc(t.id) + '">复制 JSON</button></div><pre class="code-pre">' + esc(jsonStr) + '</pre></div></div>';
    }
    var mainBlocks = "", sideList = [];
    if (isMedia) {
      var isVid = t.mediaType === "video";
      var hfLink = t.hfId ? '<a href="https://huggingface.co/' + esc(t.hfId) + '" target="_blank" rel="noopener noreferrer" style="color:var(--text);text-decoration:underline">' + esc(t.hfId) + ' ↗</a>' : "商业闭源";
      var errSubj = "[数据勘误] " + t.name + " (" + t.modelId + ")";
      var errBody = "模型：" + t.name + "\nID：" + t.modelId + "\n当前规格：" + t.resolution + " / " + (t.duration || "") + "\n当前计费：" + (t.pricingText || "") + "\n核验日期：" + (t.verifiedAt || "2026-12-29") + "\n\n【有误项与官方正确信息】：\n";
      var mVerify = '<div class="verify-bar"><div class="verify-meta"><span><b>数据来源：</b>官方公开文档 / Hugging Face</span><span><b>最近核验：</b>' + esc(t.verifiedAt || "2026-12-29") + '</span><span>价格与能力以官方为准</span></div><div class="verify-acts"><a href="' + esc(t.docsUrl || t.url) + '" target="_blank" rel="noopener noreferrer">官方来源核验 ↗</a><a href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">厂商官网 ↗</a><button type="button" class="verify-report" data-open-feedback data-fb-title="模型数据勘误" data-fb-subj="' + esc(errSubj) + '" data-fb-body="' + esc(errBody) + '">数据有误反馈</button></div></div>';
      var mMetrics = isVid
        ? '<div class="metric-strip"><div><span>输出分辨率</span><b>' + esc(t.resolution) + '</b><small>公开标注最高规格</small></div><div><span>单次时长</span><b>' + esc(t.duration || "详见官网") + '</b><small>单次生成上限</small></div><div><span>原生音频</span><b>' + (t.nativeAudio ? "支持原生音频" : "无声 / 需配音") + '</b><small>音画联合生成</small></div><div><span>计费方式</span><b style="font-size:15px">' + esc(t.pricingText || "详见官网") + '</b><small>以厂商最新报价为准</small></div></div>'
        : '<div class="metric-strip"><div><span>输出分辨率</span><b>' + esc(t.resolution) + '</b><small>公开标注最高规格</small></div><div><span>画幅支持</span><b>' + esc(t.duration || "多画幅") + '</b><small>横竖屏比例</small></div><div><span>权重开放</span><b>' + (t.isOpenWeight ? "开源权重" : "商业闭源") + '</b><small>' + esc(t.license || "详见官网") + '</small></div><div><span>计费方式</span><b style="font-size:15px">' + esc(t.pricingText || "详见官网") + '</b><small>以厂商最新报价为准</small></div></div>';
      var capHtml = (t.capabilities || []).map(function (cap) { return '<span class="cap-pill">' + esc(cap) + '</span>'; }).join("");
      var mDeploy = (t.isOpenWeight && t.hfId)
        ? '<div class="panel deploy-panel"><div class="dossier-head"><h2 style="margin:0">开源本地部署</h2><span class="deploy-tier mid">Hugging Face 已核验权重</span></div>' +
          '<div class="deploy-grid">' +
            '<div class="deploy-card"><h3>1. Hugging Face</h3><p>获取官方原始权重与模型卡片。</p><div class="deploy-cmd"><code>' + esc(t.hfId) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(t.hfId) + '">复制</button></div><a class="deploy-mini-link" href="https://huggingface.co/' + esc(t.hfId) + '" target="_blank" rel="noopener noreferrer">打开仓库 ↗</a></div>' +
            '<div class="deploy-card"><h3>2. ComfyUI / Diffusers</h3><p>推荐使用 ComfyUI 工作流或 Hugging Face Diffusers 加载，显存不足可优先量化版。</p><div class="deploy-cmd"><code>pip install -U diffusers</code><button type="button" class="copy-chip" data-copy-text="pip install -U diffusers">复制</button></div></div>' +
            '<div class="deploy-card"><h3>3. 魔搭镜像</h3><p>国内网络可先在魔搭社区检索同名权重加速下载。</p><a class="deploy-mini-link" href="https://modelscope.cn/models?name=' + encodeURIComponent(t.name) + '" target="_blank" rel="noopener noreferrer">魔搭检索 ↗</a></div>' +
          '</div><div class="deploy-tut"><span class="deploy-tut-lbl">实操教程检索：</span><div class="deploy-links">' +
            '<a class="deploy-link-btn bili" href="https://search.bilibili.com/all?keyword=' + encodeURIComponent(t.name + " ComfyUI 本地部署") + '" target="_blank" rel="noopener noreferrer">B站搜部署教程 ↗</a>' +
            '<a class="deploy-link-btn yt" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(t.name + " ComfyUI workflow tutorial") + '" target="_blank" rel="noopener noreferrer">YouTube 教程 ↗</a>' +
          '</div></div></div>' : "";
      var mPeer = mediaModels().find(function (x) { return x.mediaType === t.mediaType && x.id !== t.id; });
      var mCmpUrl = "#/compare?ids=" + encodeURIComponent(mPeer ? (t.id + "," + mPeer.id) : t.id);
      mainBlocks = '<div class="detail-hero">' + logo(t, "lg") + '<div style="min-width:0;flex:1"><h1>' + esc(t.name) + '</h1><p class="model-ver-id" style="margin-bottom:8px">' + esc(t.modelId) + ' · 发布日期 ' + fmtDate(t.created) + '</p><p>' + esc(t.desc) + '</p>' +
        '<div class="actions"><a class="btn btn-primary" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">访问官网 ↗</a><a class="btn btn-ghost" href="' + mCmpUrl + '">加入版本对比</a><a class="btn btn-ghost" href="#/chat?ch=prompts&card=' + encodeURIComponent(t.id) + '">带卡进聊天</a></div></div></div>' +
        mMetrics +
        '<div class="facts"><div><span>所属厂商</span><b>' + esc(t.maker) + '</b></div><div><span>地区</span><b>' + esc(t.region) + '</b></div><div><span>架构与规模</span><b>' + esc(t.arch || "未公开") + '</b></div><div><span>开源权重 / HF</span><b>' + hfLink + '</b></div></div>' +
        mVerify +
        '<div class="panel"><h2>核心能力与许可</h2><div class="cap-pills" style="margin-bottom:10px">' + capHtml + '</div><p class="official-note" style="margin:0">许可协议：' + esc(t.license || "详见官网说明") + '</p></div>' +
        mDeploy + (window.VIDEO_UI ? window.VIDEO_UI.panelHtml(t) : "") + ((t.region === "国产" && window.CN_LIGHT_UI) ? window.CN_LIGHT_UI.ratingWidgetHtml(t) : "");
      sideList = mediaModels().filter(function (x) { return x.mediaType === t.mediaType && x.id !== t.id; }).slice(0, 5);
    } else if (isLlm) {
      var sibs = officialModels().filter(function (x) { return x.vendorKey === t.vendorKey; });
      sideList = officialModels().filter(function (x) { return x.vendorKey !== t.vendorKey && x.cat === t.cat; });
      var otherSample = pickDistinctVendors(sideList, 5);
      var cmpTarget = otherSample[0] ? otherSample[0].id : "";
      var cmpUrl = "#/compare?ids=" + encodeURIComponent(cmpTarget ? (t.id + "," + cmpTarget) : t.id);
      var aaHtml = (t.aaIntelligence != null || t.aaCoding != null)
        ? '<div class="facts" style="grid-template-columns:repeat(2,1fr)"><div><span>Artificial Analysis 智能指数（第三方基准）</span><b>' + (t.aaIntelligence != null ? t.aaIntelligence : "未公布") + '</b></div><div><span>Artificial Analysis 编程代理指数（第三方基准）</span><b>' + (t.aaCoding != null ? t.aaCoding : "未公布") + '</b></div></div>'
        : '<div class="panel"><p class="official-note" style="margin:0">Artificial Analysis：暂未收录该版本指数。</p></div>';
      var hfHtml = t.hfId ? '<a href="https://huggingface.co/' + esc(t.hfId) + '" target="_blank" rel="noopener noreferrer" style="color:var(--text);text-decoration:underline">' + esc(t.hfId) + ' ↗</a>' : (t.isOpenWeight ? "开源权重" : "闭源");
      var modStr = (t.modalities && t.modalities.length) ? t.modalities.join(" / ") : "text";
      var origHtml = t.desc ? '<details class="orig-desc"><summary>OpenRouter 原文简介</summary><p>' + esc(cleanText(t.desc)) + ' <a href="https://openrouter.ai/' + esc(t.modelId) + '" target="_blank" rel="noopener noreferrer" style="color:var(--brand-2);white-space:nowrap">OpenRouter ↗</a></p></details>' : "";
      var verTable = '<div class="panel"><h2>' + esc(t.maker) + ' 旗下版本（' + sibs.length + '）</h2><p class="official-note">来源：OpenRouter（' + fmtDateTime(getLive().updatedAt) + '）</p><div class="ver-table-wrap"><table class="ver-table"><thead><tr><th>模型版本</th><th>Model ID</th><th>上下文</th><th>最大输出</th><th>输入/输出 (1M)</th><th>开源</th><th>操作</th></tr></thead><tbody>' +
        sibs.map(function (s) {
          var cmpAct = s.id === t.id ? '<span class="chip" style="opacity:.7">当前版本</span>' : '<a class="btn btn-ghost btn-sm" href="#/compare?ids=' + esc(t.id + "," + s.id) + '">对比</a>';
          return '<tr class="' + (s.id === t.id ? "is-cur" : "") + '"><td><a class="ver-name" href="#/tool/' + esc(s.id) + '">' + esc(s.name) + '</a></td><td class="model-ver-id">' + esc(s.modelId) + '</td><td class="mono-val">' + fmtCtx(s.context) + '</td><td class="mono-val">' + (s.maxOut ? fmtCtx(s.maxOut) : "—") + '</td><td class="mono-val">' + esc(fmtPricePair(s)) + '</td><td>' + (s.isOpenWeight ? '<span class="chip open">开源</span>' : '<span class="chip">闭源</span>') + '</td><td>' + cmpAct + '</td></tr>';
        }).join("") + '</tbody></table></div></div>';
      var chatCh = t.cat === "llm-cn" ? "cn-models" : "global-models";
      var lvTime = fmtDateTime(getLive().updatedAt);
      var llmSubj = "[数据勘误] " + t.name + " (" + t.modelId + ")";
      var llmBody = "模型：" + t.name + "\nModel ID：" + t.modelId + "\n当前展示上下文：" + fmtCtx(t.context) + "\n当前展示价格：" + fmtPricePair(t) + "\n快照时间：" + lvTime + "\n\n【有误项与官方正确信息】：\n";
      var verifyBar = '<div class="verify-bar"><div class="verify-meta"><span><b>数据来源：</b>OpenRouter 公开目录</span><span><b>最近核验：</b>' + esc(lvTime) + '</span><span>价格与版本以官方为准</span></div><div class="verify-acts"><a href="https://openrouter.ai/' + esc(t.modelId) + '" target="_blank" rel="noopener noreferrer">OpenRouter 原价核验 ↗</a><a href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">厂商官网 ↗</a><button type="button" class="verify-report" data-open-feedback data-fb-title="模型数据勘误" data-fb-subj="' + esc(llmSubj) + '" data-fb-body="' + esc(llmBody) + '">数据有误反馈</button></div></div>';
      mainBlocks = '<div class="detail-hero">' + logo(t, "lg") + '<div style="min-width:0;flex:1"><h1>' + esc(t.name) + '</h1><p class="model-ver-id" style="margin-bottom:8px">' + esc(t.modelId) + ' · 发布日期 ' + fmtDate(t.created) + '</p><p>' + esc(modelZhBrief(t)) + '</p>' + origHtml +
        '<div class="actions"><a class="btn btn-primary" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">访问厂商网站 ↗</a><a class="btn btn-ghost" href="' + cmpUrl + '">加入版本对比</a><a class="btn btn-ghost" href="#/chat?ch=' + chatCh + '&card=' + encodeURIComponent(t.id) + '">带卡进聊天</a></div></div></div>' +
        '<div class="metric-strip"><div><span>上下文窗口</span><b>' + fmtCtx(t.context) + '</b><small>原生最大 Token</small></div><div><span>最大输出</span><b>' + (t.maxOut ? fmtCtx(t.maxOut) : "—") + '</b><small>单次生成上限</small></div><div><span>输入价 / 1M</span><b>' + fmtPrice(t.inputPerM) + '</b><small>缓存读 ' + fmtPrice(t.cacheReadPerM) + '</small></div><div><span>输出价 / 1M</span><b>' + fmtPrice(t.outputPerM) + '</b><small>美元 OpenRouter 报价</small></div></div>' +
        '<div class="facts"><div><span>所属厂商</span><b>' + esc(t.maker) + '</b></div><div><span>地区</span><b>' + esc(t.region) + '</b></div><div><span>输入模态</span><b>' + esc(modStr) + '</b></div><div><span>开源权重 / HF</span><b>' + hfHtml + '</b></div></div>' + verifyBar + modelDossierHtml(t) + openDeployHtml(t) + (window.VIDEO_UI ? window.VIDEO_UI.panelHtml(t) : "") + ((t.cat === "llm-cn" && window.CN_LIGHT_UI) ? window.CN_LIGHT_UI.ratingWidgetHtml(t) : "") + aaHtml + verTable;
      sideList = otherSample;
    } else {
      sideList = allTools().filter(function (x) { return x.cat === t.cat && x.id !== t.id; }).slice(0, 5);
      var toolCh = ["coding", "mcp", "browser", "client"].indexOf(t.cat) !== -1 ? "coding-mcp" : (["image", "video", "audio"].indexOf(t.cat) !== -1 ? "prompts" : "general");
      mainBlocks = '<div class="detail-hero">' + logo(t, "lg") + '<div style="min-width:0;flex:1"><h1>' + esc(t.name) + '</h1><p>' + esc(t.desc) + '</p>' +
        '<div class="actions"><a class="btn btn-primary" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">访问官网 ↗</a><a class="btn btn-ghost" href="#/chat?ch=' + toolCh + '&card=' + encodeURIComponent(t.id) + '">带卡进聊天</a></div></div></div>' +
        '<div class="facts"><div><span>所属分类</span><b>' + esc(c.name) + '</b></div><div><span>开发商</span><b>' + esc(t.maker) + '</b></div><div><span>地区</span><b>' + esc(t.region) + '</b></div><div><span>定价模式</span><b>' + (PRICE[t.price] ? PRICE[t.price][0] : "其他") + '</b></div></div>' +
        mcpHtml + '<div class="panel"><h2>核心特性</h2><ul class="feature-list">' + (t.features || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + '</ul></div>' + (window.VIDEO_UI ? window.VIDEO_UI.panelHtml(t) : "");
    }
    var backCrumb = isLlm ? '<a href="#/models">模型库</a>' : '<a href="#/plugins">插件开源</a>';
    app.innerHTML = '<div class="wrap" style="padding-top:26px"><div class="crumb"><a href="#/">首页</a> / ' + backCrumb + ' / ' + esc(t.name) + '</div><div class="detail-grid"><div>' + mainBlocks +
      giscusPanelHtml("tool-" + t.id + " · " + t.name, "讨论 " + t.name) + '</div>' +
      '<aside class="side-stack">' + adSide() + '<div class="panel"><h2>' + (isLlm ? "其他厂商代表版本" : "同类工具") + '</h2><div class="mini-list">' + sideList.map(function (s) {
        return '<a class="mini-item" href="#/tool/' + esc(s.id) + '">' + logo(s, "sm") + '<div><b>' + esc(s.name) + '</b><small>' + esc(s.modelId || s.desc) + '</small></div></a>';
      }).join("") + '</div></div></aside></div></div>';
    mountGiscus("tool-" + t.id + " · " + t.name);
  }

  function toolDirCell(t) {
    if (t.modelId) {
      var pf = (t.inputPerM === 0 && t.outputPerM === 0) ? "免费" : (fmtPricePair(t) + "/M");
      var wt = t.isOpenWeight ? "开源" : "闭源";
      return '<a class="dir-cell" href="#/tool/' + esc(t.id) + '">' +
        '<div class="dc-head">' + logo(t, "sm") + '<div class="dc-title"><b>' + esc(t.name) + '</b><small>' + esc(t.maker) + ' · ' + esc(t.modelId) + '</small></div></div>' +
        '<p class="dc-desc">' + esc(modelZhBrief(t)) + '</p>' +
        '<div class="dc-foot"><span class="mono-val">' + esc(fmtCtx(t.context)) + ' · ' + esc(pf) + ' · ' + wt + '</span><span class="card-arrow">→</span></div></a>';
    }
    return '<a class="dir-cell" href="#/tool/' + esc(t.id) + '">' +
      '<div class="dc-head">' + logo(t, "sm") + '<div class="dc-title"><b>' + esc(t.name) + '</b><small>' + esc(t.maker) + '</small></div></div>' +
      '<p class="dc-desc">' + esc(t.desc) + '</p>' +
      '<div class="dc-foot"><span>' + esc(PRICE[t.price] ? PRICE[t.price][0] : "工具") + ' · ' + esc(t.region) + '</span><span class="card-arrow">→</span></div></a>';
  }
  function chromaWrap(itemsHtml) {
    return '<div class="model-grid">' + itemsHtml + '</div>';
  }
  function isInCompare(id) { return ui.compareIds.indexOf(id) !== -1; }
  function chromaModelCard(m) {
    var pf = (m.inputPerM === 0 && m.outputPerM === 0) ? '<span class="cc-chip free">免费 ($0)</span>' : ('<span class="cc-chip mono-val">' + esc(fmtPricePair(m)) + '/M</span>');
    var wt = m.isOpenWeight ? '<span class="cc-chip open">开源权重</span>' : '';
    var inCmp = isInCompare(m.id);
    return '<a class="item-card" href="#/tool/' + esc(m.id) + '">' +
      '<div class="cc-head">' + logo(m, "sm") + '<div class="cc-title"><b>' + esc(m.name) + '</b><small>' + esc(m.maker) + ' · ' + esc(m.modelId) + '</small></div></div>' +
      '<p class="cc-desc">' + esc(modelZhBrief(m)) + '</p>' +
      '<div class="cc-foot"><span class="cc-chip mono-val">' + esc(fmtCtx(m.context)) + '</span>' + pf + wt + '<button type="button" class="ml-cmp-btn' + (inCmp ? " on" : "") + '" data-cmp-toggle="' + esc(m.id) + '" aria-label="加入或移除对比">' + (inCmp ? "已选" : "+ 对比") + '</button></div></a>';
  }
  function chromaToolCard(t) {
    var pCls = t.price === "free" ? " free" : (t.price === "open" ? " open" : "");
    return '<a class="item-card" href="#/tool/' + esc(t.id) + '">' +
      '<div class="cc-head">' + logo(t, "sm") + '<div class="cc-title"><b>' + esc(t.name) + '</b><small>' + esc(t.maker) + '</small></div></div>' +
      '<p class="cc-desc">' + esc(t.desc) + '</p>' +
      '<div class="cc-foot"><span class="cc-chip' + pCls + '">' + esc(PRICE[t.price] ? PRICE[t.price][0] : "工具") + '</span><span class="cc-chip">' + esc(t.region) + '</span></div></a>';
  }
  function mediaModelCard(m) {
    var isVid = m.mediaType === "video", inCmp = isInCompare(m.id);
    var typeTag = '<span class="cc-chip media-chip">' + (isVid ? "视频" : "生图") + (m.nativeAudio ? " · 原生音" : "") + '</span>';
    var wt = m.isOpenWeight ? '<span class="cc-chip open">开源权重</span>' : '<span class="cc-chip">闭源</span>';
    var spec = m.resolution + (isVid && m.duration ? (" · " + m.duration) : "");
    return '<a class="item-card" href="#/tool/' + esc(m.id) + '">' +
      '<div class="cc-head">' + logo(m, "sm") + '<div class="cc-title"><b>' + esc(m.name) + '</b><small>' + esc(m.maker) + ' · ' + esc(m.modelId) + '</small></div></div>' +
      '<p class="cc-desc">' + esc(m.desc) + '</p>' +
      '<div class="cc-foot">' + typeTag + '<span class="cc-chip mono-val">' + esc(spec) + '</span>' + wt + '<button type="button" class="ml-cmp-btn' + (inCmp ? " on" : "") + '" data-cmp-toggle="' + esc(m.id) + '" data-cmp-kind="' + esc(m.mediaType) + '" aria-label="加入或移除对比">' + (inCmp ? "已选" : "+ 对比") + '</button></div></a>';
  }
  function mediaLedgerRow(m) {
    var isVid = m.mediaType === "video", inCmp = isInCompare(m.id);
    var spec = m.resolution + (isVid && m.duration ? (" · " + m.duration) : "");
    var audioTag = (isVid && m.nativeAudio) ? '<span class="ml-tag media">原生音</span>' : '';
    var wt = m.isOpenWeight ? '<span class="ml-tag open">开源</span>' : '<span class="ml-tag">闭源</span>';
    return '<a class="ml-row" href="#/tool/' + esc(m.id) + '">' +
      '<div class="ml-main">' + logo(m, "sm") + '<div class="ml-info"><div class="ml-title"><b>' + esc(m.name) + '</b><code>' + esc(m.modelId) + '</code></div><div class="ml-brief">' + esc(m.maker) + ' · ' + esc(m.desc) + '</div></div></div>' +
      '<span class="ml-cell mono-val" title="' + esc(spec) + '">' + esc(spec) + '</span>' +
      '<span class="ml-cell" title="' + esc(m.pricingText || "详见官网") + '">' + esc(m.pricingText || "详见官网") + '</span>' +
      '<span class="ml-cell ml-right">' + audioTag + wt + '<button type="button" class="ml-cmp-btn' + (inCmp ? " on" : "") + '" data-cmp-toggle="' + esc(m.id) + '" data-cmp-kind="' + esc(m.mediaType) + '" aria-label="加入或移除对比">' + (inCmp ? "已选" : "+ 对比") + '</button></span></a>';
  }
  function modelLedgerRow(m) {
    var pf = (m.inputPerM === 0 && m.outputPerM === 0) ? "免费" : esc(fmtPricePair(m));
    var wt = m.isOpenWeight ? '<span class="ml-tag open">开源</span>' : '<span class="ml-tag">闭源</span>';
    var inCmp = isInCompare(m.id);
    return '<a class="ml-row" href="#/tool/' + esc(m.id) + '">' +
      '<div class="ml-main">' + logo(m, "sm") + '<div class="ml-info"><div class="ml-title"><b>' + esc(m.name) + '</b><code>' + esc(m.modelId) + '</code></div><div class="ml-brief">' + esc(m.maker) + ' · ' + esc(modelZhBrief(m)) + '</div></div></div>' +
      '<span class="ml-cell mono-val">' + esc(fmtCtx(m.context)) + '</span>' +
      '<span class="ml-cell mono-val">' + pf + '</span>' +
      '<span class="ml-cell ml-right">' + wt + '<button type="button" class="ml-cmp-btn' + (inCmp ? " on" : "") + '" data-cmp-toggle="' + esc(m.id) + '" aria-label="加入或移除对比">' + (inCmp ? "已选" : "+ 对比") + '</button></span></a>';
  }
  function compareTrayHtml() {
    if (ui.modelsView === "compare" || !ui.compareIds.length) return "";
    var chips = ui.compareIds.map(function (id) {
      var m = toolById(id); if (!m) return "";
      return '<button type="button" class="cmp-tray-chip" data-cmp-toggle="' + esc(id) + '" title="点击移除">' + esc(m.name) + ' ×</button>';
    }).join("");
    return '<div class="cmp-tray"><div class="cmp-tray-chips"><span class="cmp-tray-lbl">已选对比：</span>' + chips + '</div>' +
      '<div class="cmp-tray-acts"><button type="button" class="btn btn-ghost btn-sm" data-cmp-clear>清空</button>' +
      '<button type="button" class="btn btn-primary btn-sm" data-mview="compare">开始对比 (' + ui.compareIds.length + '/3) →</button></div></div>';
  }
  function modelsContentHtml() {
    if (ui.modelsView === "compare") return compareSheetHtml();
    var lv = getLive(), q = ui.modelsQuery.trim().toLowerCase();
    var isTable = ui.modelsDisplay === "table";
    if (ui.modelsView === "image" || ui.modelsView === "video") {
      var mItems = mediaModels().filter(function (m) {
        if (m.mediaType !== ui.modelsView) return false;
        if (ui.modelsRegion !== "all" && m.region !== ui.modelsRegion) return false;
        if (ui.modelsOpen === "open" && !m.isOpenWeight) return false;
        if (ui.modelsOpen === "closed" && m.isOpenWeight) return false;
        if (ui.modelsVendor !== "all" && m.maker !== ui.modelsVendor && m.vendorKey !== ui.modelsVendor) return false;
        if (!q) return true;
        return [m.name, m.modelId, m.maker, m.desc, (m.capabilities || []).join(" ")].join(" ").toLowerCase().indexOf(q) !== -1;
      });
      if (!mItems.length) return '<div class="empty-line"><span>当前筛选下暂无匹配的' + (ui.modelsView === "video" ? "视频" : "生图") + '模型。</span></div>' + compareTrayHtml();
      var mHead = '<div class="ml-head"><span>模型版本</span><span>' + (ui.modelsView === "video" ? "分辨率 / 时长" : "输出分辨率") + '</span><span>计费方式</span><span style="text-align:right">权重 / 对比</span></div>';
      return (isTable
        ? '<div class="model-ledger is-media">' + mHead + mItems.map(mediaLedgerRow).join("") + '</div>'
        : chromaWrap(mItems.map(mediaModelCard).join(""), 3)) + compareTrayHtml();
    }
    var head = '<div class="ml-head"><span>模型版本</span><span>上下文</span><span>输入 / 输出 (1M)</span><span style="text-align:right">权重 / 对比</span></div>';
    var llmSrc = ui.modelsLatestOnly ? (lv.latestModels || []).map(resolveLatestTarget) : officialModels();
    var allVer = llmSrc.filter(function (m) {
      if (ui.modelsRegion !== "all" && m.region !== ui.modelsRegion) return false;
      if (ui.modelsOpen === "open" && !m.isOpenWeight) return false;
      if (ui.modelsOpen === "closed" && m.isOpenWeight) return false;
      if (ui.modelsVendor !== "all" && m.maker !== ui.modelsVendor && m.vendorKey !== ui.modelsVendor) return false;
      if (!q) return true;
      return [m.name, m.modelId, m.maker, m.desc].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var limit = ui.modelsLimit || 18, visibleVer = allVer.slice(0, limit), remain = allVer.length - visibleVer.length;
    var moreBtn = remain > 0 ? '<div class="ledger-more"><button type="button" class="btn btn-ghost btn-sm" data-more-models>加载更多（' + visibleVer.length + ' / ' + allVer.length + '）</button></div>' : "";
    if (!visibleVer.length) return '<div class="empty-line"><span>当前筛选下暂无模型版本。</span></div>' + compareTrayHtml();
    return (isTable
      ? '<div class="model-ledger">' + head + visibleVer.map(modelLedgerRow).join("") + '</div>'
      : chromaWrap(visibleVer.map(chromaModelCard).join(""), 3)) + moreBtn + compareTrayHtml();
  }
  function renderModelsPage() {
    var lv = getLive(), vSet = ["all"];
    if (ui.modelsView === "all") ui.modelsView = "llm";
    if (ui.modelsView === "latest") { ui.modelsView = "llm"; ui.modelsLatestOnly = true; }
    var isCmp = ui.modelsView === "compare", isMediaTab = (ui.modelsView === "image" || ui.modelsView === "video");
    var llmCnt = officialModels().length;
    var imgCnt = mediaModels().filter(function (m) { return m.mediaType === "image"; }).length;
    var vidCnt = mediaModels().filter(function (m) { return m.mediaType === "video"; }).length;
    if (isMediaTab) {
      mediaModels().filter(function (m) { return m.mediaType === ui.modelsView; }).forEach(function (m) { if (vSet.indexOf(m.maker) === -1) vSet.push(m.maker); });
    } else {
      officialModels().forEach(function (m) { if (vSet.indexOf(m.maker) === -1) vSet.push(m.maker); });
      (lv.latestModels || []).forEach(function (m) { if (m.vendor && vSet.indexOf(m.vendor) === -1) vSet.push(m.vendor); });
    }
    var isTable = ui.modelsDisplay === "table";
    var navTabs = '<div class="lb-tabs">' +
      '<button type="button" class="lb-tab' + (ui.modelsView === "llm" ? " active" : "") + '" data-mview="llm">语言模型 (' + llmCnt + ')</button>' +
      '<button type="button" class="lb-tab' + (ui.modelsView === "image" ? " active" : "") + '" data-mview="image">生图模型 (' + imgCnt + ')</button>' +
      '<button type="button" class="lb-tab' + (ui.modelsView === "video" ? " active" : "") + '" data-mview="video">视频模型 (' + vidCnt + ')</button>' +
      '<span class="tab-sep" aria-hidden="true"></span>' +
      '<button type="button" class="lb-tab' + (isCmp ? " active" : "") + '" data-mview="compare">版本对比</button></div>';
    var latestBtn = (!isMediaTab && !isCmp)
      ? '<span class="eyebrow-sep" style="padding:0 4px">·</span><button type="button" class="tab' + (ui.modelsLatestOnly ? " active" : "") + '" data-mlatest>仅看近期</button>'
      : '';
    var barHtml = isCmp
      ? '<div class="sub-bar"><div class="sub-bar-row">' + navTabs + '<span class="sub-meta-row">选择 2–3 个语言模型同屏对比</span></div></div>'
      : '<div class="sub-bar">' +
        '<div class="sub-bar-row"><div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="modelsSearch" type="search" aria-label="搜索模型或厂商" value="' + esc(ui.modelsQuery) + '" placeholder="搜索模型或厂商..." autocomplete="off"></div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' + navTabs +
        '<div class="mdisp-tabs" role="group" aria-label="显示方式"><button type="button" class="mdisp-btn' + (isTable ? " active" : "") + '" data-mdisp="table">列表</button><button type="button" class="mdisp-btn' + (!isTable ? " active" : "") + '" data-mdisp="cards">网格</button></div></div></div>' +
        '<div class="sub-bar-row"><div class="tabs" style="margin:0">' +
          [["all", "全部"], ["国产", "国产"], ["海外", "海外"]].map(function (r) { return '<button type="button" class="tab' + (ui.modelsRegion === r[0] ? " active" : "") + '" data-mr="' + r[0] + '">' + r[1] + '</button>'; }).join("") +
          '<span class="eyebrow-sep" style="padding:0 4px">·</span>' +
          [["all", "全部权重"], ["open", "开源"], ["closed", "闭源"]].map(function (o) { return '<button type="button" class="tab' + (ui.modelsOpen === o[0] ? " active" : "") + '" data-mo="' + o[0] + '">' + o[1] + '</button>'; }).join("") +
          latestBtn +
        '</div><select id="modelsVendorSel" class="sub-select" aria-label="筛选厂商">' + vSet.map(function (v) { return '<option value="' + esc(v) + '"' + (ui.modelsVendor === v ? " selected" : "") + '>' + (v === "all" ? "全部厂商" : esc(v)) + '</option>'; }).join("") + '</select></div></div>';
    app.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><h1>模型库</h1><p>语言模型、生图与视频生成大模型版本、规格与定价</p></div>' +
      '<div class="sub-meta-row"><span class="mono-val" id="modelsSyncTime">OpenRouter · ' + fmtDateTime(lv.updatedAt) + '</span><button type="button" class="sub-sync-btn" data-sync-live>刷新</button></div></header>' +
      barHtml + '<div id="modelsContent">' + modelsContentHtml() + '</div></div>';
  }
  function pluginRepoRow(t) {
    var pCls = t.price === "free" ? " free" : (t.price === "open" ? " open" : "");
    return '<a class="gh-repo-row" href="#/tool/' + esc(t.id) + '">' + logo(t, "sm") +
      '<div style="min-width:0"><div><span class="gh-repo-title">' + esc(t.name) + '</span><span class="gh-repo-maker">' + esc(t.maker) + '</span></div>' +
      '<p class="gh-repo-desc">' + esc(t.desc) + '</p>' +
      '<div class="gh-repo-meta"><span class="cc-chip' + pCls + '">' + esc(PRICE[t.price] ? PRICE[t.price][0] : "工具") + '</span><span>' + esc(t.region) + '</span><span>' + esc(catById(t.cat).name) + '</span></div></div>' +
      '<div class="gh-repo-right">详情 →</div></a>';
  }
  function ossCardHtml(r) {
    var catName = { engine: "推理引擎", mcp: "MCP", plugin: "插件", agent: "Agent", app: "开源应用" };
    var repoName = String(r.fullName || "").split("/")[1] || r.fullName || "?";
    var av = '<span class="oss-mono-av" aria-hidden="true">' + esc(repoName.charAt(0).toUpperCase()) + '</span>';
    var rightStat = r.tier === "rising" && r.starsPerDay
      ? ('★ ' + fmtStars(r.stars) + '<em class="dc-rise">+' + r.starsPerDay + '/d</em>')
      : ('★ ' + fmtStars(r.stars));
    return '<a class="gh-repo-row" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + av +
      '<div style="min-width:0"><div><span class="gh-repo-title">' + esc(r.fullName) + '</span></div>' +
      '<p class="gh-repo-desc">' + esc(cleanText(r.desc, 130)) + '</p>' +
      '<div class="gh-repo-meta"><span>' + esc(catName[r.cat] || "开源") + '</span><span>' + esc(r.language) + '</span><span>' + (r.tier === "rising" && r.createdAt ? fmtDate(r.createdAt) : fmtDate(r.pushedAt)) + '</span></div></div>' +
      '<div class="gh-repo-right">' + rightStat + '</div></a>';
  }
  function isDuplicateOss(r, curatedRepos) {
    var fn = String(r.fullName || "").toLowerCase(), shortName = fn.split("/")[1] || fn;
    return !!curatedRepos[fn] || !!curatedRepos[shortName];
  }
  function pluginsContentHtml() {
    var q = ui.pluginsQuery.trim().toLowerCase(), lv = getLive(), allOss = lv.ossProjects || [];
    var curatedRepos = { "cline/cline": true, "upstash/context7": true, "microsoft/playwright-mcp": true, "ollama/ollama": true, "langgenius/dify": true, "n8n-io/n8n": true, "open-webui/open-webui": true, "logancyang/obsidian-copilot": true, "pot-app/pot-desktop": true };
    TOOLS.forEach(function (t) {
      var m = String(t.url || "").match(/github\.com\/([^/?#]+\/[^/?#]+)/i);
      if (m) curatedRepos[m[1].toLowerCase()] = true;
    });
    var mode = ui.pluginMode || "practical";
    var matchQ = function (arr) { return !q || arr.join(" ").toLowerCase().indexOf(q) !== -1; };
    if (mode === "practical") {
      var curated = TOOLS.filter(function (t) {
        if (PLUGIN_CATS.indexOf(t.cat) === -1) return false;
        if (ui.pluginCuratedTab !== "all" && t.cat !== ui.pluginCuratedTab) return false;
        return matchQ([t.name, t.maker, t.desc, t.cat]);
      });
      var pracOss = allOss.filter(function (r) {
        if (r.tier !== "practical" || isDuplicateOss(r, curatedRepos)) return false;
        if (ui.pluginCuratedTab !== "all" && ui.pluginCuratedTab === "mcp" && r.cat !== "mcp") return false;
        if (["browser", "coding", "client"].indexOf(ui.pluginCuratedTab) !== -1 && r.cat !== "plugin" && r.cat !== "app") return false;
        return matchQ([r.fullName, r.desc, r.language].concat(r.topics || []));
      }).sort(function (a, b) { return (b.stars || 0) - (a.stars || 0); });
      return '<section class="section" style="margin-top:0"><div class="section-head"><h2>精选工具与 MCP<small>' + curated.length + ' 款</small></h2></div>' +
        (curated.length ? '<div class="gh-repo-list">' + curated.map(pluginRepoRow).join("") + '</div>' : '<div class="empty-line"><span>该分类下暂无匹配工具。</span></div>') + '</section>' +
        (pracOss.length ? '<section class="section"><div class="section-head"><h2>活跃开源项目<small>' + pracOss.length + ' 个</small></h2></div><div class="gh-repo-list">' + pracOss.map(ossCardHtml).join("") + '</div></section>' : '');
    }
    var filtered = allOss.filter(function (r) {
      if (isDuplicateOss(r, curatedRepos)) return false;
      if (mode === "rising" && r.tier !== "rising") return false;
      if (mode === "flagship" && r.tier !== "flagship") return false;
      if (ui.ossFilter !== "all" && r.cat !== ui.ossFilter) return false;
      return matchQ([r.fullName, r.desc, r.language].concat(r.topics || []));
    }).sort(function (a, b) {
      if (mode === "rising") return (b.starsPerDay || 0) - (a.starsPerDay || 0);
      if (mode === "recent") return new Date(b.pushedAt || 0) - new Date(a.pushedAt || 0);
      return (b.stars || 0) - (a.stars || 0);
    });
    return filtered.length
      ? '<div class="gh-repo-list">' + filtered.map(ossCardHtml).join("") + '</div>'
      : '<div class="empty-line"><span>当前筛选下暂无对应项目。</span></div>';
  }
  function renderPluginsPage() {
    var mode = ui.pluginMode || "practical";
    var modes = [["practical", "实用精选"], ["rising", "潜力新星"], ["flagship", "高星开源"], ["recent", "最近更新"]];
    var subTabs = mode === "practical"
      ? [["all", "全部"], ["mcp", "MCP"], ["coding", "AI 编程"], ["browser", "浏览器插件"], ["client", "客户端"]].map(function (c) {
          return '<button type="button" class="tab' + (ui.pluginCuratedTab === c[0] ? " active" : "") + '" data-ptab="' + c[0] + '">' + c[1] + '</button>';
        }).join("")
      : [["all", "全部"], ["mcp", "MCP"], ["plugin", "插件"], ["agent", "Agent"], ["engine", "推理引擎"], ["app", "开源应用"]].map(function (f) {
          return '<button type="button" class="tab' + (ui.ossFilter === f[0] ? " active" : "") + '" data-of="' + f[0] + '">' + f[1] + '</button>';
        }).join("");
    app.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><h1>插件开源</h1><p>实用插件、MCP 与高星开源项目</p></div></header>' +
      '<div class="sub-bar">' +
        '<div class="sub-bar-row"><div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="pluginsSearch" type="search" aria-label="搜索插件或仓库" value="' + esc(ui.pluginsQuery) + '" placeholder="搜索插件或仓库..." autocomplete="off"></div>' +
        '<div class="lb-tabs">' + modes.map(function (m) { return '<button type="button" class="lb-tab' + (mode === m[0] ? " active" : "") + '" data-pmode="' + m[0] + '">' + m[1] + '</button>'; }).join("") + '</div></div>' +
        '<div class="sub-bar-row"><div class="tabs" style="margin:0">' + subTabs + '</div></div>' +
      '</div><div id="pluginsContent">' + pluginsContentHtml() + '</div></div>';
  }
  function defaultCompareIds() {
    var ms = officialModels(), pick = function (vk) { var x = ms.find(function (m) { return m.vendorKey === vk && !/cyber/i.test(m.modelId || ""); }) || ms.find(function (m) { return m.vendorKey === vk; }); return x ? x.id : ""; };
    var arr = [pick("openai"), pick("anthropic"), pick("deepseek")].filter(Boolean);
    return arr.length >= 2 ? arr : ms.slice(0, 3).map(function (m) { return m.id; });
  }
  function defaultMediaCompareIds(type) {
    return type === "video" ? ["kling-3-0", "seedance-2", "google-veo-3-1"] : ["qwen-image", "seedream-4", "flux-2-dev"];
  }
  function comparePool(type) {
    return (type === "image" || type === "video") ? mediaModels().filter(function (m) { return m.mediaType === type; }) : officialModels();
  }
  function buildCompareData() {
    var ct = ui.compareType || "llm", ms = comparePool(ct);
    var validIds = ui.compareIds.map(function (id) { return ms.find(function (m) { return m.id === id; }); }).filter(Boolean);
    if (validIds.length < 2) {
      var defs = (ct === "llm") ? defaultCompareIds() : defaultMediaCompareIds(ct);
      ui.compareIds = defs.slice();
      validIds = ui.compareIds.map(function (id) { return ms.find(function (m) { return m.id === id; }); }).filter(Boolean);
    }
    var picked = validIds.length >= 2 ? validIds : ms.slice(0, 2);
    var rows = (ct === "llm") ? [
      ["Model ID", function (m) { return m.modelId || ""; }],
      ["发布日期", function (m) { return fmtDate(m.created); }],
      ["上下文窗口", function (m) { return fmtCtx(m.context); }],
      ["最大输出", function (m) { return m.maxOut ? fmtCtx(m.maxOut) : "未公布"; }],
      ["输入/输出(1M)", function (m) { return fmtPricePair(m); }],
      ["开源权重", function (m) { return m.isOpenWeight ? "开源权重" : "闭源"; }],
      ["输入模态", function (m) { return (m.modalities && m.modalities.length) ? m.modalities.join(" / ") : "text"; }],
      ["AA 智能指数", function (m) { return m.aaIntelligence != null ? String(m.aaIntelligence) : "未公布"; }],
      ["AA 编程代理", function (m) { return m.aaCoding != null ? String(m.aaCoding) : "未公布"; }]
    ] : [
      ["Model ID", function (m) { return m.modelId || ""; }],
      ["地区 / 厂商", function (m) { return m.region + " · " + m.maker; }],
      ["发布日期", function (m) { return fmtDate(m.created); }],
      ["输出分辨率", function (m) { return m.resolution || "详见官网"; }],
      [ct === "video" ? "单次时长" : "画幅支持", function (m) { return m.duration || "多画幅"; }],
      [ct === "video" ? "原生音频" : "架构规模", function (m) { return ct === "video" ? (m.nativeAudio ? "支持原生音频" : "无声 / 需配音") : (m.arch || "未公开"); }],
      ["计费方式", function (m) { return m.pricingText || "详见官网"; }],
      ["权重 / 许可", function (m) { return (m.isOpenWeight ? "开源 · " : "闭源 · ") + (m.license || ""); }]
    ];
    return { type: ct, picked: picked, rows: rows };
  }
  function compareSheetHtml() {
    var cmpData = buildCompareData(), ct = cmpData.type, ms = comparePool(ct), picked = cmpData.picked;
    var typeSwitch = '<div class="lb-tabs" style="margin-right:8px">' + [["llm", "语言模型"], ["image", "生图模型"], ["video", "视频模型"]].map(function (t) {
      return '<button type="button" class="lb-tab' + (ct === t[0] ? " active" : "") + '" data-cmptype="' + t[0] + '">' + t[1] + '</button>';
    }).join("") + '</div>';
    var opts = function (selId, allowEmpty) {
      return (allowEmpty ? '<option value="">— 不选 —</option>' : "") + ms.map(function (m) {
        return '<option value="' + esc(m.id) + '"' + (m.id === selId ? " selected" : "") + '>' + esc(m.maker + " · " + m.name) + '</option>';
      }).join("");
    };
    var presets = [];
    if (ct === "llm") {
      var findV = function (vk) { var x = ms.find(function (m) { return m.vendorKey === vk && !/cyber/i.test(m.modelId || ""); }) || ms.find(function (m) { return m.vendorKey === vk; }); return x ? x.id : ""; };
      presets = [
        [[findV("openai"), findV("anthropic"), findV("google")].filter(Boolean), "OpenAI / Claude / Gemini"],
        [[findV("deepseek"), findV("qwen"), findV("moonshotai")].filter(Boolean), "DeepSeek / Qwen / Kimi"]
      ].filter(function (p) { return p[0].length >= 2; });
    } else if (ct === "image") {
      presets = [[["qwen-image", "seedream-4", "hunyuan-image-3"], "国产三强"], [["openai-gpt-image", "google-nano-banana", "flux-2-dev"], "海外旗舰"]];
    } else {
      presets = [[["kling-3-0", "seedance-2", "wan-2-2-t2v"], "国产主流"], [["google-veo-3-1", "runway-gen-4-5", "pika-2-2"], "海外主流"]];
    }
    var showAddCol = picked.length < 3;
    var bodyRows = cmpData.rows.map(function (r) {
      return "<tr><th>" + esc(r[0]) + "</th>" + picked.map(function (m) {
        var v = r[1](m);
        return "<td>" + (r[0] === "Model ID" ? ('<code>' + esc(v) + '</code>') : esc(v)) + "</td>";
      }).join("") + (showAddCol ? '<td class="cmp-empty-col"></td>' : "") + "</tr>";
    }).join("") + "<tr><th>快捷操作</th>" + picked.map(function (m) {
      return '<td><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="' + esc(m.url) + '" target="_blank" rel="noopener noreferrer">官网 ↗</a><a class="btn btn-ghost btn-sm" href="#/tool/' + esc(m.id) + '">详情</a></div></td>';
    }).join("") + (showAddCol ? '<td class="cmp-empty-col"></td>' : "") + "</tr>";
    return '<div class="cmp-head-bar"><div class="cmp-presets-inline">' + typeSwitch + presets.map(function (p) { return '<button type="button" class="tab" data-cmp-preset="' + esc(p[0].join(",")) + '">' + esc(p[1]) + '</button>'; }).join("") + '</div>' +
      '<div class="cmp-export-acts"><button type="button" class="btn btn-ghost btn-sm" data-cmp-export="md">复制 Markdown</button><button type="button" class="btn btn-ghost btn-sm" data-cmp-export="csv">导出 CSV</button></div></div>' +
      '<div class="cmp-scroll-hint">← 左右滑动查看全部对比列 →</div>' +
      '<div class="cmp-sheet"><div class="cmp-table-wrap"><table class="cmp-table"><thead><tr><th class="cmp-label-th">规格项</th>' + picked.map(function (m, idx) {
        return '<th><div class="cmp-col-head"><select class="cmp-col-sel" data-cmp-slot="' + idx + '" aria-label="选择对比模型 ' + (idx + 1) + '">' + opts(m.id, idx === 2) + '</select><div class="cmp-model-meta">' + logo(m, "sm") + '<div><b>' + esc(m.name) + '</b><small>' + esc(m.maker) + '</small></div></div></div></th>';
      }).join("") + (showAddCol ? '<th><select class="cmp-col-sel" data-cmp-slot="2" aria-label="添加第 3 个对比模型"><option value="">＋ 添加对比模型</option>' + ms.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.maker + " · " + m.name) + '</option>'; }).join("") + '</select></th>' : "") + '</tr></thead><tbody>' + bodyRows + '</tbody></table></div></div>';
  }
  function giscusPanelHtml(term, subtitle) {
    var c = cfg.comments;
    if (!c || !c.enabled) return "";
    var discUrl = c.discussionsUrl || ("https://github.com/" + c.repo + "/discussions");
    return '<section class="panel giscus-panel"><div class="giscus-head"><div><h2 style="margin:0">实时全网讨论区</h2><p class="giscus-note">' + esc(subtitle || "GitHub 登录后评论") + '</p></div><a class="giscus-link" href="' + esc(discUrl) + '" target="_blank" rel="noopener noreferrer">在 GitHub Discussions 查看 ↗</a></div><div id="giscusHost" class="giscus-host" data-giscus-term="' + esc(term) + '"></div></section>';
  }
  function mountGiscus(term) {
    var c = cfg.comments, host = document.getElementById("giscusHost");
    if (!c || !c.enabled || !host) return;
    if (location.protocol === "file:") {
      host.innerHTML = '<div class="empty">本地预览（file://）暂无法加载 GitHub 实时评论，请访问 <a href="https://haoranc372-jpg.github.io/modelhub/" target="_blank" rel="noopener noreferrer" style="color:var(--brand-2)">线上站点</a> 使用全网评论功能。</div>';
      return;
    }
    host.innerHTML = "";
    var s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    s.setAttribute("data-repo", c.repo);
    s.setAttribute("data-repo-id", c.repoId);
    s.setAttribute("data-category", c.category);
    s.setAttribute("data-category-id", c.categoryId);
    s.setAttribute("data-mapping", "specific");
    s.setAttribute("data-term", term);
    s.setAttribute("data-strict", "0");
    s.setAttribute("data-reactions-enabled", "1");
    s.setAttribute("data-emit-metadata", "0");
    s.setAttribute("data-input-position", "top");
    s.setAttribute("data-theme", c.theme || "dark_dimmed");
    s.setAttribute("data-lang", c.lang || "zh-CN");
    s.setAttribute("crossorigin", "anonymous");
    s.async = true;
    host.appendChild(s);
  }
  function renderAds() {
    app.innerHTML = '<div class="wrap sub-page" style="padding-bottom:60px"><div class="crumb"><a href="#/">首页</a> / 合作与联系</div><header class="sub-head"><div><h1>合作与联系</h1><p>赞助合作、数据勘误与收录推荐</p></div></header><div class="panel"><p style="margin:0;line-height:1.7">联系邮箱：<strong><a href="mailto:' + esc(cfg.ads.contact) + '" style="color:var(--brand)">' + esc(cfg.ads.contact) + '</a></strong>（注明仓库或模型 ID 可加快核对）</p></div></div>';
  }
  function renderLegal() {
    var mail = esc(cfg.ads.contact);
    app.innerHTML = '<div class="wrap sub-page" style="padding-bottom:60px">' +
      '<div class="crumb"><a href="#/">首页</a> / 版权与合规</div>' +
      '<header class="sub-head"><div><h1>版权声明与合规规范</h1><p>依据《著作权法》《信息网络传播权保护条例》《广告法》及平台服务条款制定</p></div></header>' +
      '<div class="legal-stack">' +
        '<section class="panel legal-card"><h2>1. 知识产权与版权声明</h2><p>本站模型参数与定价同步自 OpenRouter 公开目录，开源仓库信息取自 GitHub 公开 API，仅供参考，具体以各厂商官网为准。所有品牌名称、Logo、模型权重及视频著作权均归原厂商、原作者及原平台所有。</p><p>「教程索引」与「大厂与掌舵人动态」栏目仅聚合公开官方 RSS、GitHub 发布记录及教程原站直达链接与标题简介，<strong>不嵌入播放器，不存储、不缓存、不转码、不转载任何视频或文章全文</strong>，点击均跳转原站支持创作者。</p></section>' +
        '<section class="panel legal-card"><h2>2. 权利人「通知-删除」快速通道（24 小时响应）</h2><p>依据《信息网络传播权保护条例》，如创作者、厂商或其他权利人不希望其作品或信息在本站被索引、嵌入外链，或认为本站存在侵权内容，请发送邮件至 <strong><a href="mailto:' + mail + '" style="color:var(--brand)">' + mail + '</a></strong>，随附原链接与简要权属说明。核实后我们将在 <strong>24 小时内</strong>断开外链并移除相关条目。</p></section>' +
        '<section class="panel legal-card"><h2>3. 用户内容与社区行为规范</h2><p>使用聊天广场及「国模之光」评分功能时，请严格遵守中华人民共和国法律法规及公序良俗。严禁发布<strong>破解工具、翻墙代理、违规中转 API、盗版或黑产额度</strong>，以及违法违规、侵犯他人著作权/隐私权/名誉权、盗版搬运、虚假造谣或恶意引流内容。每条聊天消息旁均提供「举报」入口，核实后将在 <strong>24 小时内</strong>处理。「教程索引」栏目全部条目均由站长人工核验收录，不开放用户匿名自助添加外链；如需推荐优质公开教程或申请下架，请联系 <strong><a href="mailto:' + mail + '" style="color:var(--brand)">' + mail + '</a></strong>。</p></section>' +
        '<section class="panel legal-card"><h2>4. 广告与推广隔离声明</h2><p>依据《广告法》与《互联网广告管理办法》，本站所有商业推广位均清晰标注「赞助 / 广告」，与模型参数、开源排序及用户评分严格隔离，不接受付费操控评分或榜单。</p></section>' +
        '<section class="panel legal-card"><h2>5. 隐私与数据保护</h2><p>本站托管于 GitHub Pages。通过 GitHub / Google OAuth 登录时，仅在您授权范围内读取公开昵称与头像，用于展示聊天与评分身份，不收集手机号、身份证号等敏感个人信息。您可随时退出登录，或发送邮件至 <strong><a href="mailto:' + mail + '" style="color:var(--brand)">' + mail + '</a></strong> 申请删除历史发言与评分记录。</p></section>' +
        '<section class="panel legal-card"><h2>6. 免责声明</h2><p>本站展示的模型版本号、上下文长度、API 定价与第三方基准指数均来源于公开渠道，仅供技术调研与选型参考，<strong>一切以各厂商官方最新文档及计费页面为准</strong>。</p><p>聊天广场发言、「国模之光」多维评分与评价标签均由用户自主发布，仅代表发布者个人观点与特定场景体验，<strong>不代表本站立场，也不构成企业采购或生产环境 SLA 依据</strong>。样本量较少时评分波动较大，请结合实际测试审慎决策。</p></section>' +
      '</div></div>';
  }
  function setNav(key) {
    document.body.classList.toggle("is-home", key === "home");
    document.querySelectorAll("#topNav a").forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-nav") === key); });
  }
  function setPageMeta(title, desc) {
    document.title = title ? (title + " · 模界 ModelHub") : "模界 · AI 大模型与插件导航社区";
    var md = document.querySelector('meta[name="description"]');
    if (md && desc) md.setAttribute("content", desc);
  }
  function route() {
    var raw = location.hash || "#/", path = raw.replace(/^#/, ""), qIdx = path.indexOf("?"), qs = qIdx >= 0 ? path.slice(qIdx + 1) : "";
    if (/^#(access_token|error)=/.test(raw)) { setNav("home"); renderHome(); return; }
    if (qIdx >= 0) path = path.slice(0, qIdx);
    var segs = path.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
    window.scrollTo(0, 0);
    if (!segs.length) { setNav("home"); setPageMeta("", "围绕国内外主流 AI 大模型版本展开实测讨论、参数对比与 MCP 插件分享。"); renderHome(); return; }
    if (segs[0] === "chat") {
      var cq = new URLSearchParams(qs);
      setNav("chat"); setPageMeta("聊天广场", "多频道 AI 大模型实时聊天广场，支持嵌入全部模型与插件卡片、引用回复与 GitHub/Google 登录。");
      if (window.CHAT_UI) window.CHAT_UI.render(app, { ch: cq.get("ch"), card: cq.get("card"), key: raw });
      return;
    }
    if (segs[0] === "cn-light") { setNav("cn-light"); setPageMeta("国模之光 · 用户口碑榜", "由真实用户对国产大模型厂商和具体在售版本进行 1–5 星评分与标签评价。"); if (window.CN_LIGHT_UI) window.CN_LIGHT_UI.render(app); return; }
    if (segs[0] === "cat" && segs[1]) { location.hash = segs[1].indexOf("llm") === 0 ? "#/models" : "#/plugins"; return; }
    if (segs[0] === "tool" && segs[1]) { setNav(""); var tt = toolById(segs[1]); setPageMeta(tt ? tt.name : "详情", tt ? (tt.modelId ? modelZhBrief(tt) : tt.desc) : "模型与工具详情。"); renderTool(segs[1]); return; }
    if (segs[0] === "models" || segs[0] === "radar") {
      var mq = new URLSearchParams(qs), mvq = mq.get("view");
      if (mvq === "compare" || mvq === "image" || mvq === "video" || mvq === "llm") { ui.modelsView = mvq; ui.modelsLatestOnly = false; }
      else if (mvq === "latest") { ui.modelsView = "llm"; ui.modelsLatestOnly = true; }
      else if (ui.modelsView === "compare") ui.modelsView = "llm";
      setNav("models"); setPageMeta("模型库", "语言模型、生图与视频生成大模型三大分类版本、规格、定价与同屏对比。"); renderModelsPage(); return;
    }
    if (segs[0] === "plugins") { setNav("plugins"); setPageMeta("插件开源", "高频实用 AI 插件、MCP JSON 一键配置、潜力新星与高星开源项目。"); renderPluginsPage(); return; }
    if (segs[0] === "videos") {
      setNav("videos");
      setPageMeta("教程索引", "国内外大模型实测、MCP 插件配置与本地部署原站教程链接索引，支持任意关键词自动直达。");
      if (window.VIDEO_UI && window.VIDEO_UI.renderPage) window.VIDEO_UI.renderPage(app);
      return;
    }
    if (segs[0] === "compare") {
      var cm = qs.match(/(?:^|&)ids=([^&]*)/);
      if (cm && cm[1]) {
        var arr = decodeURIComponent(cm[1]).split(",").filter(Boolean).slice(0, 3);
        if (arr.length >= 1) {
          var firstObj = toolById(arr[0]);
          ui.compareType = (firstObj && firstObj.mediaType) ? firstObj.mediaType : "llm";
          ui.compareIds = arr;
        }
      }
      ui.modelsView = "compare"; setNav("models"); setPageMeta("版本对比 · 模型库", "同屏对比 2–3 个语言、生图或视频模型版本的规格、定价与特性。"); renderModelsPage(); return;
    }
    if (segs[0] === "submit") { location.hash = "#/plugins"; return; }
    if (segs[0] === "forum" || segs[0] === "topic") { location.hash = "#/chat"; return; }
    if (segs[0] === "search") { var m = qs.match(/(?:^|&)q=([^&]*)/), sq = m ? decodeURIComponent(m[1]) : ""; setNav(""); setPageMeta("搜索：" + (sq || "全部"), "搜索模型版本与插件。"); renderSearch(sq); return; }
    if (segs[0] === "news") { setNav(""); setPageMeta("大厂与掌舵人动态", "实时聚合 OpenAI、Google、DeepSeek、Qwen、Kimi、智谱、MiniMax、混元等官方公告与开源发布动态。"); renderNewsPage(); return; }
    if (segs[0] === "ads") { setNav(""); setPageMeta("合作与联系", "赞助位、模型数据勘误与插件收录联系入口。"); renderAds(); return; }
    if (segs[0] === "legal") { setNav(""); setPageMeta("版权声明与合规规范", "模界 ModelHub 版权声明、侵权下架通道、社区规范与隐私说明。"); renderLegal(); return; }
    setNav("home"); setPageMeta("", "围绕国内外主流 AI 大模型版本展开实时讨论、参数对比与插件索引。"); renderHome();
  }
  document.getElementById("topSearchForm").addEventListener("submit", function (e) { e.preventDefault(); var v = document.getElementById("topSearchInput").value.trim(); if (v) location.hash = "#/search?q=" + encodeURIComponent(v); });
  document.addEventListener("submit", function (e) {
    if (e.target.id === "homeChatForm") {
      e.preventDefault();
      var inp = document.getElementById("homeChatInput"), txt = inp ? inp.value.trim() : "";
      if (!txt) return;
      if (!window.AUTH_HUB || !window.AUTH_HUB.getUser()) {
        var amH = document.getElementById("authModal"); if (amH) { amH.classList.add("open"); amH.setAttribute("aria-hidden", "false"); }
        toast("请先登录或输入昵称再发言");
        return;
      }
      window.AUTH_HUB.sendMessage(ui.homeChatCh, { content: txt }).then(function (res) {
        if (res && res.ok) {
          if (inp) inp.value = "";
          var feed = document.getElementById("homeLiveFeed");
          if (feed) { feed.outerHTML = homeLiveFeedHtml(); if (window.RB_FX) window.RB_FX.refresh(); var st = document.getElementById("homeFeedStream"); if (st) st.scrollTop = st.scrollHeight; }
        } else toast("发送失败：" + ((res && res.error && res.error.message) || "请稍后重试"));
      });
      return;
    }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "homeModelFilter") { ui.homeModelFilter = e.target.value; var hb = document.getElementById("homeModelTableBody"); if (hb) hb.innerHTML = homeModelRowsHtml(); return; }
    if (e.target.id === "modelsSearch") { ui.modelsQuery = e.target.value; ui.modelsLimit = 18; var mc = document.getElementById("modelsContent"); if (mc) mc.innerHTML = modelsContentHtml(); }
    if (e.target.id === "pluginsSearch") { ui.pluginsQuery = e.target.value; var pc = document.getElementById("pluginsContent"); if (pc) pc.innerHTML = pluginsContentHtml(); }
    if (e.target.id === "newsSearch") { ui.newsQuery = e.target.value; var nc = document.getElementById("newsContent"); if (nc) nc.innerHTML = newsItemsHtml(); }
  });
  document.addEventListener("change", function (e) {
    if (e.target.id === "modelsVendorSel") { ui.modelsVendor = e.target.value; ui.modelsLimit = 18; var mcV = document.getElementById("modelsContent"); if (mcV) mcV.innerHTML = modelsContentHtml(); return; }
    if (e.target.hasAttribute && e.target.hasAttribute("data-cmp-slot")) { var idx = Number(e.target.getAttribute("data-cmp-slot")), v = e.target.value; if (idx === 2 && !v) ui.compareIds = ui.compareIds.slice(0, 2); else ui.compareIds[idx] = v; var mcC = document.getElementById("modelsContent"); if (mcC) mcC.innerHTML = modelsContentHtml(); }
  });
  document.addEventListener("click", function (e) {
    var sl = e.target.closest("[data-sync-live]"); if (sl && window.LIVE_SYNC) { toast("正在同步 OpenRouter 模型与 GitHub 开源..."); window.LIVE_SYNC.refresh(true).then(function () { toast("数据已同步"); }); return; }
    var sn = e.target.closest("[data-sync-news]"); if (sn) { refreshNewsFeed(true); return; }
    var hmt = e.target.closest("[data-hmtab]"); if (hmt) { ui.homeModelTab = hmt.getAttribute("data-hmtab"); document.querySelectorAll("[data-hmtab]").forEach(function (x) { x.classList.toggle("active", x === hmt); }); var hb2 = document.getElementById("homeModelTableBody"); if (hb2) { hb2.classList.toggle("is-media", ui.homeModelTab === "image" || ui.homeModelTab === "video"); hb2.innerHTML = homeModelRowsHtml(); } return; }
    var hmr = e.target.closest("[data-hmreg]"); if (hmr) { ui.homeModelRegion = hmr.getAttribute("data-hmreg"); document.querySelectorAll("[data-hmreg]").forEach(function (x) { x.classList.toggle("active", x === hmr); }); var hbR = document.getElementById("homeModelTableBody"); if (hbR) hbR.innerHTML = homeModelRowsHtml(); return; }
    var nk = e.target.closest("[data-nkind]"); if (nk) { ui.newsKind = nk.getAttribute("data-nkind"); renderNewsPage(); return; }
    var nr = e.target.closest("[data-nrel]"); if (nr) { ui.newsReleaseOnly = !ui.newsReleaseOnly; renderNewsPage(); return; }
    var mlBtn = e.target.closest("[data-mlatest]"); if (mlBtn) { ui.modelsLatestOnly = !ui.modelsLatestOnly; ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var hch = e.target.closest("[data-hchat-ch]"); if (hch) { ui.homeChatCh = hch.getAttribute("data-hchat-ch"); var hfEl = document.getElementById("homeLiveFeed"); if (hfEl) { hfEl.outerHTML = homeLiveFeedHtml(); if (window.RB_FX) window.RB_FX.refresh(); } return; }
    var mmBtn = e.target.closest("[data-more-models]"); if (mmBtn) { ui.modelsLimit = (ui.modelsLimit || 18) + 18; var mc2 = document.getElementById("modelsContent"); if (mc2) mc2.innerHTML = modelsContentHtml(); return; }
    var mvw = e.target.closest("[data-mview]"); if (mvw) { ui.modelsView = mvw.getAttribute("data-mview"); ui.modelsVendor = "all"; ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var mds = e.target.closest("[data-mdisp]"); if (mds) { ui.modelsDisplay = mds.getAttribute("data-mdisp"); renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var mr = e.target.closest("[data-mr]"); if (mr) { ui.modelsRegion = mr.getAttribute("data-mr"); ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var mo = e.target.closest("[data-mo]"); if (mo) { ui.modelsOpen = mo.getAttribute("data-mo"); ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var mv = e.target.closest("[data-mv]"); if (mv) { ui.modelsVendor = mv.getAttribute("data-mv"); ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var pmode = e.target.closest("[data-pmode]"); if (pmode) { ui.pluginMode = pmode.getAttribute("data-pmode"); ui.pluginCuratedTab = "all"; ui.ossFilter = "all"; renderPluginsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var ptab = e.target.closest("[data-ptab]"); if (ptab) { ui.pluginCuratedTab = ptab.getAttribute("data-ptab"); renderPluginsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var oflt = e.target.closest("[data-of]"); if (oflt) { ui.ossFilter = oflt.getAttribute("data-of"); renderPluginsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var osort = e.target.closest("[data-osort]"); if (osort) { ui.ossSort = osort.getAttribute("data-osort"); renderPluginsPage(); return; }
    var mTab = e.target.closest("[data-mcp-tab]"); if (mTab) { ui.mcpTab = mTab.getAttribute("data-mcp-tab"); var tm = location.hash.match(/^#\/tool\/([^/?]+)/); if (tm) renderTool(tm[1]); return; }
    var ctBtn = e.target.closest("[data-copy-text]"); if (ctBtn) { copyText(ctBtn.getAttribute("data-copy-text") || "", "已复制到剪贴板"); return; }
    var cmBtn = e.target.closest("[data-copy-mcp]"); if (cmBtn) { var mt = toolById(cmBtn.getAttribute("data-copy-mcp")); if (mt && mt.mcpConfig) copyText(JSON.stringify(mt.mcpConfig, null, 2), "MCP JSON 已复制"); return; }
    var cpBtn = e.target.closest("[data-cmp-preset]"); if (cpBtn) { ui.compareIds = cpBtn.getAttribute("data-cmp-preset").split(","); var mcP = document.getElementById("modelsContent"); if (mcP) mcP.innerHTML = modelsContentHtml(); return; }
    var cmpt = e.target.closest("[data-cmptype]"); if (cmpt) { ui.compareType = cmpt.getAttribute("data-cmptype"); ui.compareIds = ui.compareType === "llm" ? defaultCompareIds() : defaultMediaCompareIds(ui.compareType); var mcTy = document.getElementById("modelsContent"); if (mcTy) mcTy.innerHTML = modelsContentHtml(); return; }
    var fbOpen = e.target.closest("[data-open-feedback]"); if (fbOpen) {
      openFeedbackModal({ title: fbOpen.getAttribute("data-fb-title"), subject: fbOpen.getAttribute("data-fb-subj"), body: fbOpen.getAttribute("data-fb-body") });
      return;
    }
    if (e.target.closest("[data-fb-close]")) { var fmC = document.getElementById("feedbackModal"); if (fmC) { fmC.classList.remove("open"); fmC.setAttribute("aria-hidden", "true"); } return; }
    if (e.target.closest("[data-fb-copy]")) {
      var contactMail = (cfg.ads && cfg.ads.contact) || "haoranc372@gmail.com";
      var fbTxt = "收件邮箱：" + contactMail + "\n主题：" + ((document.getElementById("fbSubject") || {}).value || "") + "\n\n" + ((document.getElementById("fbBody") || {}).value || "");
      copyText(fbTxt, "已复制反馈内容与邮箱");
      return;
    }
    var ctgl = e.target.closest("[data-cmp-toggle]");
    if (ctgl) {
      e.preventDefault(); e.stopPropagation();
      var cid = ctgl.getAttribute("data-cmp-toggle"), cKind = ctgl.getAttribute("data-cmp-kind") || "llm";
      if (cKind !== ui.compareType) { ui.compareType = cKind; ui.compareIds = [cid]; toast("已切换到" + (cKind === "video" ? "视频模型" : (cKind === "image" ? "生图模型" : "语言模型")) + "对比"); }
      else {
        var cIdx = ui.compareIds.indexOf(cid);
        if (cIdx !== -1) ui.compareIds.splice(cIdx, 1);
        else if (ui.compareIds.length < 3) ui.compareIds.push(cid);
        else { toast("最多同时对比 3 个模型"); return; }
      }
      var mcT = document.getElementById("modelsContent"); if (mcT) mcT.innerHTML = modelsContentHtml();
      var hbT = document.getElementById("homeModelTableBody"); if (hbT) hbT.innerHTML = homeModelRowsHtml();
      return;
    }
    if (e.target.closest("[data-cmp-clear]")) { ui.compareIds = []; var mcCl = document.getElementById("modelsContent"); if (mcCl) mcCl.innerHTML = modelsContentHtml(); var hbCl = document.getElementById("homeModelTableBody"); if (hbCl) hbCl.innerHTML = homeModelRowsHtml(); return; }
    var cexp = e.target.closest("[data-cmp-export]");
    if (cexp) {
      var mode = cexp.getAttribute("data-cmp-export"), cd = buildCompareData();
      if (mode === "md") {
        var hdr = "| 规格项 | " + cd.picked.map(function (m) { return m.name; }).join(" | ") + " |";
        var sep = "| --- | " + cd.picked.map(function () { return "---"; }).join(" | ") + " |";
        var body = cd.rows.map(function (r) { return "| " + r[0] + " | " + cd.picked.map(function (m) { return String(r[1](m)).replace(/\|/g, "\\|"); }).join(" | ") + " |"; }).join("\n");
        copyText(hdr + "\n" + sep + "\n" + body, "已复制 Markdown 对比表");
      } else {
        var qCsv = function (s) { return '"' + String(s == null ? "" : s).replace(/"/g, '""') + '"'; };
        var csv = "\uFEFF" + [qCsv("规格项")].concat(cd.picked.map(function (m) { return qCsv(m.name); })).join(",") + "\n" +
          cd.rows.map(function (r) { return [qCsv(r[0])].concat(cd.picked.map(function (m) { return qCsv(r[1](m)); })).join(","); }).join("\n");
        var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }), url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = "modelhub-compare.csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        toast("已导出 modelhub-compare.csv");
      }
      return;
    }
    var tAcct = e.target.closest("[data-toggle-acct]");
    if (tAcct) {
      var menu = document.getElementById("accountMenu");
      if (menu) { var willOpen = !menu.classList.contains("open"); menu.classList.toggle("open", willOpen); menu.setAttribute("aria-hidden", willOpen ? "false" : "true"); }
      return;
    }
    var amEl = document.getElementById("accountMenu");
    if (amEl && amEl.classList.contains("open") && (!e.target.closest("#authWrap") || e.target.closest("#accountMenu a, #accountMenu button"))) {
      amEl.classList.remove("open"); amEl.setAttribute("aria-hidden", "true");
    }
    if (e.target.closest("[data-open-auth]")) { var am = document.getElementById("authModal"); if (am) { am.classList.add("open"); am.setAttribute("aria-hidden", "false"); } return; }
    if (e.target.closest("[data-auth-close]")) { var am2 = document.getElementById("authModal"); if (am2) { am2.classList.remove("open"); am2.setAttribute("aria-hidden", "true"); } return; }
    if (e.target.closest("[data-auth-logout]") && window.AUTH_HUB) { window.AUTH_HUB.logout().then(function () { toast("已退出登录"); }); return; }
    var oa = e.target.closest("[data-oauth]"); if (oa && window.AUTH_HUB) {
      var prov = oa.getAttribute("data-oauth");
      toast("正在跳转到 " + (prov === "google" ? "Google" : "GitHub") + " 登录授权页...");
      window.AUTH_HUB.loginOAuth(prov).then(function (r) {
        if (!r || r.ok) return;
        if (r.reason === "sdk_load_failed") toast("登录组件加载失败，请按 Ctrl+F5 强制刷新页面");
        else if (r.reason === "need_config") toast("登录服务暂不可用，请稍后重试");
        else toast("登录启动失败：" + ((r.error && r.error.message) || "请稍后重试"));
      });
      return;
    }
  });
  function closeAcctMenu() { var m = document.getElementById("accountMenu"); if (m) { m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); } }
  function userAvatarHtml(u, sz) {
    if (u.avatar) return '<img class="acct-av" style="width:' + sz + 'px;height:' + sz + 'px" src="' + esc(u.avatar) + '" alt="" width="' + sz + '" height="' + sz + '">';
    return '<span class="acct-av acct-av-fb" style="width:' + sz + 'px;height:' + sz + 'px;background:' + colorOf(u.name) + '">' + esc((u.name || "?").charAt(0).toUpperCase()) + '</span>';
  }
  function syncAuthNav() {
    var btn = document.getElementById("authNavBtn"), menu = document.getElementById("accountMenu");
    if (!btn || !window.AUTH_HUB) return;
    var u = window.AUTH_HUB.getUser();
    if (!u) {
      btn.setAttribute("data-open-auth", ""); btn.removeAttribute("data-toggle-acct");
      btn.classList.remove("is-in"); btn.innerHTML = "登录";
      if (menu) { menu.innerHTML = ""; closeAcctMenu(); }
      return;
    }
    var provTxt = u.provider === "github" ? "GitHub" : (u.provider === "google" ? "Google" : "访客");
    var provLong = u.provider === "github" ? "GitHub 已认证" : (u.provider === "google" ? "Google 已认证" : "本地体验账号");
    var subInfo = u.email || (u.handle ? ("@" + u.handle) : "本地浏览器保存");
    var msgCnt = 0;
    (window.AUTH_HUB.getChannels() || []).forEach(function (c) {
      msgCnt += (window.AUTH_HUB.getMessages(c.id) || []).filter(function (m) { return m.userId === u.id; }).length;
    });
    var rateCnt = (window.AUTH_HUB.getRatings() || []).filter(function (r) { return r.userId === u.id; }).length;
    btn.removeAttribute("data-open-auth"); btn.setAttribute("data-toggle-acct", "");
    btn.classList.add("is-in");
    btn.innerHTML = '<span class="acct-pill-av">' + userAvatarHtml(u, 22) + '<i class="acct-dot"></i></span><span class="acct-pill-name">' + esc(u.name) + '</span><span class="acct-pill-prov">' + provTxt + '</span><span class="acct-caret">▾</span>';
    if (menu) {
      menu.innerHTML = '<div class="acct-head">' + userAvatarHtml(u, 44) + '<div class="acct-meta"><b>' + esc(u.name) + '</b><small>' + esc(subInfo) + '</small><span class="prov-pill ' + esc(u.provider) + '">' + provLong + '</span></div></div>' +
        '<div class="acct-stats"><div><b>' + msgCnt + '</b><span>聊天发言</span></div><div><b>' + rateCnt + '</b><span>国模评分</span></div></div>' +
        '<div class="acct-actions">' +
          '<a class="acct-item" href="#/chat">进入实时聊天广场</a>' +
          '<a class="acct-item" href="#/cn-light">前往「国模之光」评分</a>' +
          '<button type="button" class="acct-item" data-open-auth>切换登录方式 / 账号</button>' +
          '<button type="button" class="acct-item danger" data-auth-logout>退出登录</button>' +
        '</div>';
    }
  }
  document.addEventListener("submit", function (e) {
    if (e.target.id === "guestLoginForm" && window.AUTH_HUB) {
      e.preventDefault(); var nm = document.getElementById("guestNameInput").value.trim(); if (!nm) return;
      window.AUTH_HUB.loginGuest(nm).then(function () {
        var am = document.getElementById("authModal"); if (am) { am.classList.remove("open"); am.setAttribute("aria-hidden", "true"); }
        toast("已以「" + nm + "」身份登录（本地体验模式）");
      });
    }
  });
  window.addEventListener("mj:auth-changed", syncAuthNav);
  window.addEventListener("mj:chat-updated", syncAuthNav);
  window.addEventListener("mj:ratings-updated", syncAuthNav);
  syncAuthNav();
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeAcctMenu(); var am = document.getElementById("authModal"); if (am) { am.classList.remove("open"); am.setAttribute("aria-hidden", "true"); } var fm = document.getElementById("feedbackModal"); if (fm) { fm.classList.remove("open"); fm.setAttribute("aria-hidden", "true"); } } var tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase(); if (e.key === "/" && tag !== "input" && tag !== "textarea" && tag !== "select") { var hs = document.getElementById("topSearchInput"); if (hs) { e.preventDefault(); hs.focus(); } } });
  var revealIO = null;
  function observeReveals() {
    if (window.RB_FX) window.RB_FX.refresh();
    var nodes = document.querySelectorAll(".reveal"); if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) { nodes.forEach(function (n) { n.classList.add("is-in"); }); return; }
    if (revealIO) revealIO.disconnect();
    revealIO = new IntersectionObserver(function (ens) { ens.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); revealIO.unobserve(en.target); } }); }, { threshold: 0.04, rootMargin: "0px 0px 40px 0px" });
    var vh = window.innerHeight || 900; nodes.forEach(function (n) { if (n.getBoundingClientRect().top < vh + 40) n.classList.add("is-in"); else revealIO.observe(n); });
  }
  function initMotion() {
    var prog = document.getElementById("scrollProgress"), tk = false;
    window.addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; if (!prog) return; var h = document.documentElement.scrollHeight - window.innerHeight; prog.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + "%"; }); } }, { passive: true });
    document.addEventListener("pointermove", function (e) {
      var card = e.target.closest && e.target.closest(".tool-card,.quick-card,.ad-banner,.ad-side");
      if (card) { var r = card.getBoundingClientRect(); card.style.setProperty("--mx", (e.clientX - r.left) + "px"); card.style.setProperty("--my", (e.clientY - r.top) + "px"); }
    }, { passive: true });
  }
  window.addEventListener("mj:chat-updated", function () {
    var cb = document.getElementById("homeLiveFeed");
    if (cb) { cb.outerHTML = homeLiveFeedHtml(); if (window.RB_FX) window.RB_FX.refresh(); }
  });
  window.addEventListener("mj:live-updated", function () {
    var lvNow = getLive(), raw = location.hash || "#/";
    var hst = document.getElementById("homeSyncTime"); if (hst) hst.textContent = (lvNow.status === "live" ? "实时 " : "快照 ") + fmtDateTime(lvNow.updatedAt);
    var mst = document.getElementById("modelsSyncTime"); if (mst) mst.textContent = "OpenRouter · " + fmtDateTime(lvNow.updatedAt);
    if (raw === "#/" || raw === "#" || raw === "") {
      var hb = document.getElementById("homeModelTableBody"); if (hb) hb.innerHTML = homeModelRowsHtml();
      var dr = document.getElementById("homeDiscussRail"); if (dr) dr.innerHTML = homeCnSnapshotHtml();
    } else if (raw.indexOf("#/models") === 0 || raw.indexOf("#/radar") === 0 || raw.indexOf("#/compare") === 0) {
      var mc = document.getElementById("modelsContent"); if (mc) mc.innerHTML = modelsContentHtml();
    } else if (raw.indexOf("#/plugins") === 0) {
      var pc = document.getElementById("pluginsContent"); if (pc) pc.innerHTML = pluginsContentHtml();
    }
  });
  var newsRefreshing = false;
  function refreshNewsFeed(manual) {
    if (newsRefreshing) return;
    newsRefreshing = true;
    var old = document.getElementById("mjNewsReload");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var s = document.createElement("script");
    s.id = "mjNewsReload";
    s.src = "./js/news-feed.js?t=" + Date.now();
    s.onload = function () {
      newsRefreshing = false;
      var nf = newsFeed(), raw = location.hash || "#/";
      if (raw === "#/" || raw === "#" || raw === "") {
        var dr = document.getElementById("homeDiscussRail");
        if (dr) dr.innerHTML = homeCnSnapshotHtml();
      } else if (raw.indexOf("#/news") === 0) {
        var nc = document.getElementById("newsContent");
        if (nc) nc.innerHTML = newsItemsHtml();
        var nt = document.getElementById("newsSyncTime");
        if (nt) nt.textContent = "最近同步 " + fmtDateTime(nf.updatedAt) + " · " + (nf.sourcesCount || 0) + " 个源";
      }
      if (manual) toast("动态已刷新");
    };
    s.onerror = function () {
      newsRefreshing = false;
      if (manual) toast("刷新失败，请稍后重试");
    };
    document.head.appendChild(s);
  }
  window.addEventListener("hashchange", function () { route(); setTimeout(observeReveals, 30); });
  setInterval(function () { if (document.visibilityState === "visible") refreshNewsFeed(false); }, 5 * 60 * 1000);
  initMotion(); route(); observeReveals();
})();
