(function () {
  var cfg = window.SITE_CONFIG, TOOLS = window.TOOLS || [];
  var I18N = window.MJ_I18N;
  var T = function (zh, en) { return I18N ? I18N.t(zh, en) : zh; };
  var VND = function (n) { return I18N ? I18N.vendor(n) : n; };
  var REG = function (r) { return I18N ? I18N.region(r) : r; };
  var TR = function (s) { return I18N ? I18N.trSpan(s, I18N.lang()) : esc(s); };
  var DESC = function (it) { return I18N ? I18N.desc(it) : esc((it && (it.desc || it.summary)) || ""); };
  var N_TITLE = function (it) { return I18N ? I18N.newsTitle(it) : esc((it && it.title) || ""); };
  var CH_EN_MAP = { general: "General", "cn-models": "CN Models", "global-models": "Global Models", "coding-mcp": "Coding & MCP", prompts: "Prompts & WF" };
  function chLabel(c) { return (I18N && I18N.isEn() && CH_EN_MAP[c.id]) ? CH_EN_MAP[c.id] : c.name; }
  var app = document.getElementById("app");
  var ui = {
    homeChatCh: "general", homeModelTab: "llm", homeModelRegion: "all", homeModelFilter: "",
    modelsQuery: "", modelsRegion: "all", modelsVendor: "all", modelsOpen: "all", modelsSort: "default", modelsLatestOnly: false, modelsView: "llm", modelsDisplay: "table", modelsLimit: 18,
    pluginsQuery: "", pluginCuratedTab: "all", pluginMode: "practical", ossFilter: "all", ossSort: "practical",
    mcpTab: "cursor", compareIds: [], compareType: "llm",
    newsKind: "all", newsReleaseOnly: false, newsQuery: ""
  };
  var PLUGIN_CATS = ["coding", "mcp", "browser", "client"];

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function safeDecode(s) { try { return decodeURIComponent(s); } catch (e) { return String(s || ""); } }
  var PALETTE = ["#52525b", "#3f3f46", "#334155", "#0f766e", "#1d4ed8", "#6d28d9"];
  function colorOf(s) { var h = 0; s = String(s || "?"); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return PALETTE[h % PALETTE.length]; }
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
      outputPerM: m.outputPerM != null ? m.outputPerM : null,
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
    if (id === "media-image") return { name: T("生图模型", "Image Models"), id: id };
    if (id === "media-video") return { name: T("视频模型", "Video Models"), id: id };
    var catEn = { coding: "AI Coding", mcp: "MCP", browser: "Browser Ext", client: "Client / WF", "llm-cn": "CN LLMs", "llm-global": "Global LLMs" };
    var found = cfg.categories.find(function (c) { return c.id === id; });
    if (found) return { id: found.id, name: T(found.name, catEn[id] || found.name) };
    return { name: T("其他", "Other"), id: id };
  }
  function fmtCtx(n) {
    n = Number(n); if (!n || n <= 0) return T("未公布", "N/A");
    if (n >= 1000000) { var mv = Math.round(n / 100000) / 10; return (mv % 1 === 0 ? mv.toFixed(0) : mv.toFixed(1)) + "M"; }
    return Math.round(n / 1024) + "K";
  }
  function fmtPrice(v) { if (v === null || v === undefined || !Number.isFinite(Number(v))) return "—"; return Number(v) === 0 ? "$0" : "$" + Number(v); }
  function fmtPricePair(t) {
    if (t.inputPerM === 0 && t.outputPerM === 0) return T("免费 ($0)", "Free ($0)");
    if (t.inputPerM == null && t.outputPerM == null) return T("未公布", "N/A");
    return fmtPrice(t.inputPerM) + " / " + fmtPrice(t.outputPerM);
  }
  function fmtStars(n) { n = Number(n) || 0; return n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n); }
  function fmtDate(ts) { if (!ts) return "—"; var d = new Date(typeof ts === "number" && ts < 1e12 ? ts * 1000 : ts); return isNaN(d.getTime()) ? "—" : d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function fmtDateTime(iso) { if (!iso) return T("待同步", "Pending"); var d = new Date(iso); return isNaN(d.getTime()) ? T("待同步", "Pending") : fmtDate(d.getTime()) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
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
    var tier = /flash|nano|mini|lite|air|haiku|small|fast|scout/.test(nm) ? T("轻量高速档", "Fast / Light")
      : (/opus|max|ultra|pro|large|maverick|astra|405b/.test(nm) ? T("旗舰主力档", "Flagship")
      : (/cyber|legal|translate|coder|code|codex/.test(nm) ? T("垂类专项模型", "Specialized") : T("均衡通用档", "Balanced")));
    var mods = (m.modalities && m.modalities.length) ? m.modalities : [];
    var modLabel = mods.indexOf("image") !== -1 ? T("支持图文多模态", "Text + Vision") : (mods.indexOf("audio") !== -1 ? T("支持多模态输入", "Multimodal") : T("文本推理对话", "Text & Reasoning"));
    var priceLabel = (m.inputPerM === 0 && m.outputPerM === 0) ? T("API 免费", "Free API") : (m.inputPerM == null ? T("价格未公布", "Pricing N/A") : (m.inputPerM <= 0.5 ? T("低价经济档", "Budget") : (m.inputPerM <= 3 ? T("主流定价档", "Standard") : T("高阶定价档", "Premium"))));
    return (m.region ? REG(m.region) + " · " : "") + tier + " · " + modLabel + " · " + fmtCtx(m.context) + T(" 上下文 · ", " ctx · ") + priceLabel;
  }
  function ago(ts) {
    var m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return T("刚刚", "just now"); if (m < 60) return m + T(" 分钟前", "m ago");
    var h = Math.floor(m / 60); if (h < 24) return h + T(" 小时前", "h ago");
    var d = Math.floor(h / 24); return d < 30 ? d + T(" 天前", "d ago") : fmtDate(ts);
  }
  var toastTimer;
  function toast(msg) { var t = document.getElementById("toast"); if (!t) return; t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600); }
  window.MJ_TOAST = toast;
  function syncFeedbackLinks() {
    var subjEl = document.getElementById("fbSubject"), bodyEl = document.getElementById("fbBody"), mailEl = document.getElementById("fbMailtoBtn"), issEl = document.getElementById("fbIssueBtn");
    var contact = (cfg.ads && cfg.ads.contact) || "haoranc372@gmail.com";
    var subj = subjEl ? subjEl.value : "", body = bodyEl ? bodyEl.value : "";
    if (mailEl) mailEl.href = "mailto:" + encodeURIComponent(contact) + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
    if (issEl) issEl.href = "https://github.com/haoranc372-jpg/modelhub/issues/new?title=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
  }
  var activeReportMeta = null;
  function openFeedbackModal(opts) {
    opts = opts || {};
    var fm = document.getElementById("feedbackModal");
    if (!fm) return;
    activeReportMeta = opts.reportMeta || null;
    var titleEl = document.getElementById("fbModalTitle"), subjEl = document.getElementById("fbSubject"), bodyEl = document.getElementById("fbBody"), qBtn = document.getElementById("fbQueueBtn");
    var subj = opts.subject || T("[模界反馈]", "[ModelHub Feedback]");
    var body = opts.body || "";
    if (titleEl) titleEl.textContent = opts.title || T("数据勘误与内容举报", "Data Correction & Report");
    if (subjEl) subjEl.value = subj;
    if (bodyEl) bodyEl.value = body;
    if (qBtn) {
      var showQ = !!(activeReportMeta && window.AUTH_HUB && window.AUTH_HUB.isCloudAuthed && window.AUTH_HUB.isCloudAuthed());
      qBtn.hidden = !showQ;
      qBtn.textContent = T("提交到站内审核队列", "Submit to Review Queue");
      var cpBtn = fm.querySelector("[data-fb-copy]");
      if (cpBtn) { cpBtn.classList.toggle("btn-primary", !showQ); cpBtn.classList.toggle("btn-ghost", showQ); }
    }
    syncFeedbackLinks();
    fm.classList.add("open"); fm.setAttribute("aria-hidden", "false");
  }
  window.MJ_FEEDBACK = openFeedbackModal;
  function copyText(txt, okMsg) {
    function fb() { var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); toast(okMsg || T("已复制", "Copied")); } catch (e) {} document.body.removeChild(ta); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast(okMsg || T("已复制", "Copied")); }).catch(fb); else fb();
  }
  var PRICE_MAP = { free: ["免费", "Free", "free"], freemium: ["免费 + 付费", "Freemium", ""], paid: ["付费", "Paid", "paid"], open: ["开源", "Open", "open"] };
  function priceLabel(p) { var x = PRICE_MAP[p]; return x ? T(x[0], x[1]) : T("官方 API", "Official API"); }
  function priceChip(p) { var x = PRICE_MAP[p]; return '<span class="chip ' + (x ? x[2] : "") + '">' + priceLabel(p) + "</span>"; }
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
    var fbCh = esc(String(t.name || "?").charAt(0)).replace(/'/g, "").replace(/&/g, "&amp;");
    var fb = "this.parentNode.classList.add('fallback');this.parentNode.style.background='" + colorOf(t.name) + "';this.parentNode.textContent='" + fbCh + "'";
    var attrs = isData ? 'decoding="sync"' : 'loading="lazy" decoding="async"';
    return '<span class="' + cls + '"><img src="' + esc(src) + '" alt="' + esc(t.name) + '" width="36" height="36" ' + attrs + ' onerror="' + fb + '"></span>';
  }
  function liveBadgeHtml() {
    var lv = getLive();
    var lbl = lv.syncing ? T("正在同步 OpenRouter 与 GitHub...", "Syncing OpenRouter & GitHub...") : T("数据来源：OpenRouter（" + (lv.status === "live" ? "实时同步 " : "快照 ") + fmtDateTime(lv.updatedAt) + "）", "Source: OpenRouter (" + (lv.status === "live" ? "Live " : "Snapshot ") + fmtDateTime(lv.updatedAt) + ")");
    return '<div class="live-meta"><span class="live-badge"><i class="live-dot' + (lv.syncing ? " syncing" : "") + '"></i>' + lbl + '</span>' +
      '<button type="button" class="refresh-btn' + (lv.syncing ? " spinning" : "") + '" data-sync-live aria-label="' + T("立即从 OpenRouter 与 GitHub 同步数据", "Sync from OpenRouter & GitHub") + '">' +
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 11-2.64-6.36"/><path d="M21 3v6h-6"/></svg> ' + T("立即同步", "Sync now") + '</button></div>';
  }
  function adBanner(a) {
    if (a.html) return '<div class="ad-banner" style="padding:0">' + a.html + '</div>';
    if (a.image) return '<a class="ad-banner" href="' + esc(a.url) + '" style="padding:0"><span class="ad-label">' + T("赞助", "Sponsored") + '</span><img src="' + esc(a.image) + '" alt="' + esc(a.title) + '" style="width:100%;height:100%;object-fit:cover"></a>';
    var artHtml = a.art ? '<img class="ad-art" src="' + esc(a.art) + '" alt="" aria-hidden="true">' : "";
    return '<a class="ad-banner' + (a.art ? " has-art" : "") + '" href="' + esc(a.url) + '" style="--ad-accent:' + esc(a.accent || "#d6d3d1") + '">' + artHtml + '<span class="ad-label">' + T("赞助", "Sponsored") + '</span>' +
      '<span class="ad-emblem">' + esc(a.monogram || "01") + '</span><div style="min-width:0"><h4>' + TR(a.title) + '</h4><p>' + TR(a.desc) + '</p></div><span class="ad-cta">' + TR(a.cta) + '</span></a>';
  }
  function adSide() {
    var a = cfg.ads.sidebar; if (!cfg.ads.enabled || !a || !a.enabled) return "";
    if (a.html) return '<div class="ad-side">' + a.html + '</div>';
    if (a.image) return '<a class="ad-side" href="' + esc(a.url) + '" style="padding:0"><span class="ad-label">' + T("赞助", "Sponsored") + '</span><img src="' + esc(a.image) + '" alt="" style="width:100%"></a>';
    return '<a class="ad-side" href="' + esc(a.url) + '" style="--ad-accent:' + esc(a.accent || "#a1a1aa") + '"><span class="ad-label">' + T("赞助", "Sponsored") + '</span>' +
      '<div class="ad-side-head"><span class="ad-emblem" style="width:32px;height:32px;font-size:11px">' + (I18N && I18N.isEn() ? "AD" : esc(a.monogram || "AD")) + '</span><h4>' + TR(a.title) + '</h4></div>' +
      '<p>' + TR(a.desc) + '</p><span class="ad-cta">' + TR(a.cta) + '</span></a>';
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
      return '<button type="button" class="hf-tab' + (c.id === cur.id ? " active" : "") + '" data-hchat-ch="' + esc(c.id) + '">' + esc(chLabel(c)) + '</button>';
    }).join("");
    var streamHtml = list.length ? list.map(function (m) {
      var av = m.userAvatar
        ? '<img class="hf-av" src="' + esc(m.userAvatar) + '" alt="" width="28" height="28">'
        : '<span class="hf-av" aria-hidden="true">' + esc((m.userName || "访").charAt(0).toUpperCase()) + '</span>';
      var ref = m.modelCard
        ? '<a class="hf-card-ref" href="#/tool/' + esc(m.modelCard.id || "") + '"><span>' + esc(m.modelCard.name || "") + '</span><small>' + esc(m.modelCard.modelId || VND(m.modelCard.maker) || "") + '</small></a>'
        : "";
      return '<div class="hf-msg">' + av + '<div class="hf-msg-body"><div class="hf-msg-meta"><b>' + esc(m.userName || T("开发者", "Dev")) + '</b><time>' + ago(m.createdAt) + '</time></div>' +
        (m.content ? '<div class="hf-msg-text">' + esc(m.content) + '</div>' : "") + ref + '</div></div>';
    }).join("") : '<div class="hf-empty"><p>' + T("暂无发言。", "No messages yet.") + '</p><p class="hf-empty-sub">' + T('在下方发第一条，或去 <a href="#/chat?ch=' + esc(cur.id) + '">聊天广场</a> 发模型卡。', 'Post below or open <a href="#/chat?ch=' + esc(cur.id) + '">Chat</a> to share a model card.') + '</p></div>';
    var ph = u ? T("分享实测或提问...", "Share feedback or ask...") : T("输入发言，发送前登录", "Type a message (sign in to send)");
    return '<section class="home-feed-panel" id="homeLiveFeed">' +
      '<div class="hf-head"><div class="hf-tabs" role="tablist" aria-label="' + T("聊天频道", "Chat channels") + '">' + tabs + '</div>' +
      '<a class="hf-full-link" href="#/chat?ch=' + esc(cur.id) + '">' + T("完整聊天室 ↗", "Full chat ↗") + '</a></div>' +
      '<div class="hf-stream" id="homeFeedStream">' + streamHtml + '</div>' +
      '<form class="hf-compose" id="homeChatForm">' +
        '<input id="homeChatInput" type="text" maxlength="1000" autocomplete="off" placeholder="' + esc(ph) + '">' +
        '<button type="submit" class="btn btn-primary btn-sm">' + T("发送", "Send") + '</button>' +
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
      var mHead = '<div class="ml-head"><span>' + T("模型版本", "Model") + '</span><span>' + (tab === "video" ? T("分辨率 / 时长", "Res / Duration") : T("输出分辨率", "Resolution")) + '</span><span>' + T("计费方式", "Pricing") + '</span><span style="text-align:right">' + T("权重", "Weights") + '</span></div>';
      return mHead + (mList.length ? mList.map(mediaLedgerRow).join("") : '<div class="empty-line" style="border:0;border-radius:0"><span>' + T("没有匹配的模型版本。", "No matching models.") + '</span><button type="button" class="btn btn-ghost btn-sm" data-hmclear>' + T("清空筛选", "Clear") + '</button></div>');
    }
    var pool = officialModels().filter(function (m) {
      if (reg !== "all" && m.region !== reg) return false;
      if (!q) return true;
      return [m.name, m.modelId, m.maker].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var list = (reg === "all" && !q) ? pickDistinctVendors(pool, 14) : pool.slice(0, 14);
    var head = '<div class="ml-head"><span>' + T("模型版本", "Model") + '</span><span>' + T("上下文", "Context") + '</span><span>' + T("输入 / 输出 (1M)", "In / Out (1M)") + '</span><span style="text-align:right">' + T("权重", "Weights") + '</span></div>';
    return head + (list.length ? list.map(modelLedgerRow).join("") : '<div class="empty-line" style="border:0;border-radius:0"><span>' + T("没有匹配的模型版本。", "No matching models.") + '</span><button type="button" class="btn btn-ghost btn-sm" data-hmclear>' + T("清空筛选", "Clear") + '</button></div>');
  }
  function homeModelTableHtml() {
    var llmCnt = officialModels().length;
    var imgCnt = mediaModels().filter(function (m) { return m.mediaType === "image"; }).length;
    var vidCnt = mediaModels().filter(function (m) { return m.mediaType === "video"; }).length;
    var tabs = [["llm", T("语言模型", "LLMs"), llmCnt], ["image", T("生图模型", "Image"), imgCnt], ["video", T("视频模型", "Video"), vidCnt]];
    var regs = [["all", T("全部", "All")], ["国产", T("国产", "CN")], ["海外", T("海外", "Global")]];
    var curTab = (ui.homeModelTab === "image" || ui.homeModelTab === "video") ? ui.homeModelTab : "llm";
    return '<section class="gh-box">' +
      '<div class="gh-box-head"><div class="gh-tabs">' + tabs.map(function (t) {
        return '<button type="button" class="gh-tab' + (curTab === t[0] ? " active" : "") + '" data-hmtab="' + t[0] + '">' + t[1] + ' <small>' + t[2] + '</small></button>';
      }).join("") + '</div><div class="gh-head-right"><div class="gh-reg-group" role="group" aria-label="' + T("地区筛选", "Region filter") + '">' + regs.map(function (r) {
        return '<button type="button" class="gh-reg-btn' + ((ui.homeModelRegion || "all") === r[0] ? " active" : "") + '" data-hmreg="' + r[0] + '">' + r[1] + '</button>';
      }).join("") + '</div><input id="homeModelFilter" class="gh-filter-input" type="search" value="' + esc(ui.homeModelFilter || "") + '" placeholder="' + T("筛选模型...", "Filter models...") + '" autocomplete="off"></div></div>' +
      '<div class="model-ledger' + (curTab === "image" || curTab === "video" ? " is-media" : "") + '" id="homeModelTableBody">' + homeModelRowsHtml() + '</div>' +
      '<div class="gh-box-foot"><span>' + T('三大分类 · 语言 ' + llmCnt + ' / 生图 ' + imgCnt + ' / 视频 ' + vidCnt, '3 Categories · LLM ' + llmCnt + ' / Image ' + imgCnt + ' / Video ' + vidCnt) + '</span><a href="#/models?view=' + curTab + '">' + T("查看全部 →", "View all →") + '</a></div></section>';
  }
  function newsFeed() { return window.MODELHUB_NEWS || { updatedAt: "", sourcesCount: 0, items: [] }; }
  function newsKindLabel(k) { return k === "official" ? T("官方", "Official") : (k === "oss" ? T("开源", "OSS") : T("掌舵人", "Leaders")); }
  function homeNewsRailHtml() {
    var nf = newsFeed(), list = (nf.items || []).slice(0, 6);
    var rows = list.length ? list.map(function (it) {
      var ts = it.publishedAt ? ago(new Date(it.publishedAt).getTime()) : "";
      var rel = it.isRelease ? '<span class="news-badge rel">' + T("新版本", "Release") + '</span>' : "";
      return '<a class="gh-news-row" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<div class="gh-news-top"><span class="news-badge ' + esc(it.kind) + '">' + newsKindLabel(it.kind) + '</span>' + rel + '<span class="gh-news-vendor">' + esc(VND(it.vendor)) + '</span><time>' + esc(ts) + '</time></div>' +
        '<div class="gh-news-title">' + N_TITLE(it) + '</div></a>';
    }).join("") : '<div class="empty-line" style="border:0;border-radius:0">' + T("暂无动态，等待自动同步。", "No updates yet.") + '</div>';
    return '<section class="gh-box"><div class="gh-box-head"><span>' + T("消息速递", "News Feed") + '</span><a href="#/news">' + T("全部 →", "All →") + '</a></div>' + rows +
      '<div class="gh-box-foot"><span>' + T("每 30 分钟自动同步 · ", "Auto-synced every 30m · ") + fmtDateTime(nf.updatedAt) + '</span><a href="#/news">' + T("查看 " + (nf.items || []).length + " 条 →", "View " + (nf.items || []).length + " →") + '</a></div></section>';
  }
  function newsDiscussCh(it) {
    if (!it) return "general";
    if (it.kind === "oss") return "coding-mcp";
    if (/DeepSeek|Qwen|通义|Kimi|月之暗面|智谱|GLM|混元|腾讯|MiniMax|豆包|字节|文心|百度|阶跃|可灵|快手/i.test(String(it.vendor || ""))) return "cn-models";
    if (/OpenAI|Anthropic|Claude|Google|Gemini|Meta|Llama|xAI|Grok|Mistral|Perplexity/i.test(String(it.vendor || ""))) return "global-models";
    return "general";
  }
  function newsItemsHtml() {
    var nf = newsFeed(), q = (ui.newsQuery || "").trim().toLowerCase();
    var list = (nf.items || []).filter(function (it) {
      if (ui.newsKind !== "all" && it.kind !== ui.newsKind) return false;
      if (ui.newsReleaseOnly && !it.isRelease) return false;
      if (!q) return true;
      return [it.title, it.titleZh || "", it.titleEn || "", it.vendor, it.source].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    if (!list.length) return '<div class="empty-line"><span>' + T("当前筛选下暂无匹配的动态。", "No matching updates.") + '</span><button type="button" class="btn btn-ghost btn-sm" data-nreset>' + T("重置筛选", "Reset filters") + '</button></div>';
    return '<div class="news-list">' + list.map(function (it) {
      var ts = it.publishedAt ? fmtDateTime(it.publishedAt) : "";
      var rel = it.isRelease ? '<span class="news-badge rel">' + T("新版本", "Release") + '</span>' : "";
      return '<article class="news-item">' +
        '<div class="news-item-meta"><span class="news-badge ' + esc(it.kind) + '">' + newsKindLabel(it.kind) + '</span>' + rel + '<b>' + esc(VND(it.vendor)) + '</b><span class="news-src">' + esc(it.source) + '</span><time class="mono-val">' + esc(ts) + '</time></div>' +
        '<div class="news-item-main"><a class="news-item-title" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + N_TITLE(it) + ' ↗</a><a class="btn btn-ghost btn-sm" href="#/chat?ch=' + newsDiscussCh(it) + '">' + T("讨论", "Discuss") + '</a></div>' +
      '</article>';
    }).join("") + '</div>';
  }
  function renderNewsPage() {
    var nf = newsFeed(), allItems = nf.items || [];
    var kCnt = function (k) { return k === "all" ? allItems.length : allItems.filter(function (x) { return x.kind === k; }).length; };
    var kinds = [["all", T("全部", "All") + " (" + kCnt("all") + ")"], ["official", T("官方公告", "Official") + " (" + kCnt("official") + ")"], ["oss", T("开源发布", "OSS") + " (" + kCnt("oss") + ")"], ["leader", T("掌舵人动态", "Leaders") + " (" + kCnt("leader") + ")"]];
    app.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><div class="crumb"><a href="#/">' + T("首页", "Home") + '</a> / ' + T("消息速递", "News Feed") + '</div><h1>' + T("消息速递", "News Feed") + '</h1><p>' + T("每 30 分钟自动聚合官方博客 RSS、官方 GitHub 组织与公开报道（仅展示标题与原站直达链接）", "Auto-aggregated every 30m from official blogs, GitHub orgs & public news (direct links only)") + '</p></div>' +
      '<div class="sub-meta-row"><span class="mono-val" id="newsSyncTime">' + T("最近同步 ", "Synced ") + fmtDateTime(nf.updatedAt) + ' · ' + T((nf.sourcesCount || 0) + ' 个源', (nf.sourcesCount || 0) + ' sources') + '</span><button type="button" class="sub-sync-btn" data-sync-news>' + T("刷新", "Refresh") + '</button></div></header>' +
      '<div class="sub-bar"><div class="sub-bar-row">' +
        '<div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="newsSearch" type="search" value="' + esc(ui.newsQuery || "") + '" placeholder="' + T("搜索厂商、掌舵人或版本关键词...", "Search labs, leaders or releases...") + '" autocomplete="off"></div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<div class="lb-tabs">' + kinds.map(function (k) { return '<button type="button" class="lb-tab' + (ui.newsKind === k[0] ? " active" : "") + '" data-nkind="' + k[0] + '">' + k[1] + '</button>'; }).join("") + '</div>' +
          '<button type="button" class="tab' + (ui.newsReleaseOnly ? " active" : "") + '" data-nrel>' + T("仅看版本发布", "Releases only") + '</button>' +
        '</div>' +
      '</div></div>' +
      '<div id="newsContent">' + newsItemsHtml() + '</div></div>';
  }
  function homeCnSnapshotHtml() {
    var cns = officialModels().filter(function (m) { return m.cat === "llm-cn"; }).concat(mediaModels().filter(function (m) { return m.region === "国产"; }));
    var rs = (window.AUTH_HUB && window.AUTH_HUB.getRatings) ? window.AUTH_HUB.getRatings() : [];
    var vMap = {};
    cns.forEach(function (m) { if (!vMap[m.vendorKey]) vMap[m.vendorKey] = { k: m.vendorKey, maker: m.maker, logo: m.logo, cnt: 0, sum: 0, vers: 0 }; vMap[m.vendorKey].vers++; });
    rs.forEach(function (r) { if (vMap[r.vendorKey]) { vMap[r.vendorKey].cnt++; vMap[r.vendorKey].sum += Number(r.score) || 0; } });
    var rows = Object.keys(vMap).map(function (k) { var v = vMap[k]; v.avg = v.cnt ? (v.sum / v.cnt).toFixed(1) : null; return v; })
      .sort(function (a, b) { return (Number(b.avg) || 0) - (Number(a.avg) || 0) || b.cnt - a.cnt || b.vers - a.vers; }).slice(0, 5);
    var sbAd = cfg.ads && cfg.ads.sidebar;
    var sponsor = (cfg.ads && cfg.ads.enabled && sbAd && sbAd.enabled && (sbAd.image || sbAd.html))
      ? adSide()
      : '<div class="gh-sponsor-line">' + T("赞助与商务合作 · ", "Sponsorship · ") + '<a href="mailto:' + esc(cfg.ads.contact) + '">' + esc(cfg.ads.contact) + '</a> · <a href="#/ads">' + T("说明", "Info") + '</a></div>';
    return '<section class="gh-box"><div class="gh-box-head"><span>' + T("国模之光 · 厂家概览", "CN Models · Vendors") + '</span><a href="#/cn-light">' + T("去评分 →", "Rate →") + '</a></div>' +
      rows.map(function (v) {
        var vAv = v.logo ? '<img src="' + esc(v.logo) + '" alt="" width="20" height="20">' : '<span class="vr-logo-fb" style="width:20px;height:20px;border-radius:4px;font-size:10px" aria-hidden="true">' + esc(String(v.maker || "?").charAt(0)) + '</span>';
        return '<a class="gh-cn-row" href="#/cn-light?tab=model&vendor=' + encodeURIComponent(v.k) + '"><div class="gh-cn-l">' + vAv + '<b>' + esc(VND(v.maker)) + '</b></div>' +
          '<span class="gh-cn-r">' + (v.avg ? (v.avg + '/5 (' + v.cnt + ')') : T(v.vers + ' 版本', v.vers + ' vers')) + '</span></a>';
      }).join("") +
      '<div class="gh-box-foot"><span>' + T(rs.length + ' 条真实评分', rs.length + ' ratings') + '</span><a href="#/cn-light">' + T("查看完整榜 →", "Full ranking →") + '</a></div></section>' + homeNewsRailHtml() + sponsor;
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
      { key: "qwen", label: T("通义千问", "Qwen"), icon: "qwen", region: "cn", rx: 0.34231, ry: 0.17308, tilt: -8, speed: 0.31, phase: 1.55 },
      { key: "anthropic", label: "Claude", icon: "claude", region: "gl", rx: 0.34231, ry: 0.17308, tilt: -8, speed: 0.31, phase: 4.69 },
      { key: "moonshotai", label: "Kimi", icon: "kimi", region: "cn", rx: 0.43462, ry: 0.21923, tilt: 4, speed: 0.20, phase: 2.55 },
      { key: "google", label: "Gemini", icon: "gemini", region: "gl", rx: 0.43462, ry: 0.21923, tilt: 4, speed: 0.20, phase: 5.69 }
    ];
    var nexusDefault = '<div class="nexus-default"><span class="nexus-monogram"><img src="./assets/brand/modelhub-icon.svg?v=20261229v" alt="ModelHub" width="36" height="36" decoding="sync"></span><span class="nexus-title">MODELHUB</span><span class="nexus-meta"><i class="live-dot"></i>' + T(offCount + ' 在售版本', offCount + ' live models') + '</span></div>';
    var orbitStageHtml = '<div class="hero-orrery" id="heroOrrery" aria-label="' + T("主流大模型 3D 行星轨道", "3D AI Model Orbit") + '">' +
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
        var meta = hit ? (fmtCtx(hit.context) + " · " + ((hit.inputPerM === 0 && hit.outputPerM === 0) ? T("免费", "Free") : (hit.inputPerM != null ? "$" + hit.inputPerM + "/M" : T("待公布", "N/A")))) : T("查看全部版本", "View all");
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
          '<div class="wb-head"><div class="wb-repo-id">' + T("模界", "ModelHub") + '<span class="wb-slash">/</span>' + T("模型讨论与索引", "Models & Discussion") + '<span class="wb-tag">' + T("实时同步", "Live Sync") + '</span></div>' +
            '<div class="wb-sync-meta"><span id="homeSyncTime">' + (lvNow.status === "live" ? T("实时 ", "Live ") : T("快照 ", "Snapshot ")) + fmtDateTime(lvNow.updatedAt) + '</span><button type="button" class="wb-sync-btn" data-sync-live>' + T("刷新", "Refresh") + '</button></div></div>' +
          '<p class="wb-sub">' + T(offCount + ' 个语言版本（国产 ' + cnCount + ' / 海外 ' + glCount + '）· ' + mediaModels().length + ' 款生图与视频模型', offCount + ' LLMs (CN ' + cnCount + ' / Global ' + glCount + ') · ' + mediaModels().length + ' image & video models') + '</p>' +
          homeLiveFeedHtml() + '</div>' +
        '<div class="hero-visual">' + orbitStageHtml + '<div class="orrery-legend"><span><i class="ol-dot cn"></i>' + T("国产", "CN") + '</span><span><i class="ol-dot gl"></i>' + T("海外", "Global") + '</span><span>' + T("悬停预览", "Hover") + '</span></div></div></section></div></div>' +
      '<div class="wrap">' +
        '<div class="gh-home-grid"><main id="homeDiscussMain">' + homeModelTableHtml() + '</main><aside class="gh-side-stack" id="homeDiscussRail">' + homeCnSnapshotHtml() + '</aside></div>' +
        banners + '</div>';
  }
  function renderSearch(q) {
    var rawQ = String(q || "").trim(), kw = rawQ.toLowerCase(), list = allTools();
    var hotTerms = ["DeepSeek", "Claude", "Qwen", "可灵", "FLUX", "Cursor", "MCP", "Ollama"];
    var hotHtml = '<div class="search-hot-row"><span>' + T("热门：", "Popular:") + '</span>' + hotTerms.map(function (t) {
      return '<a class="vid-hot-chip' + (rawQ.toLowerCase() === t.toLowerCase() ? " active" : "") + '" href="#/search?q=' + encodeURIComponent(t) + '">' + esc(t) + '</a>';
    }).join("") + '</div>';
    var searchForm = '<form class="search-hero-bar" id="pageSearchForm" role="search">' +
      '<div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input id="pageSearchInput" type="search" value="' + esc(rawQ) + '" placeholder="' + T("搜索模型、插件、动态、开源仓库或教程...", "Search models, plugins, news, OSS or tutorials...") + '" autocomplete="off"></div>' +
      '<button type="submit" class="btn btn-primary btn-sm">' + T("搜索", "Search") + '</button></form>' + hotHtml;
    if (!kw) {
      var featured = pickDistinctVendors(officialModels(), 12).map(chromaModelCard).join("");
      app.innerHTML = '<div class="wrap sub-page"><header class="sub-head"><div><div class="crumb"><a href="#/">' + T("首页", "Home") + '</a> / ' + T("搜索", "Search") + '</div><h1>' + T("全站搜索", "Search ModelHub") + '</h1><p>' + T("一站式检索语言/生图/视频模型、MCP 插件、消息速递、GitHub 开源项目与教程", "Search LLMs, Image/Video models, MCP plugins, news, OSS repos & tutorials") + '</p></div></header>' +
        searchForm + '<section class="search-sec"><div class="section-head search-sec-head"><h2>' + T("各厂商代表模型精选", "Featured Vendor Models") + '</h2><a href="#/models">' + T("查看全部 →", "All models →") + '</a></div><div class="model-grid">' + featured + '</div></section></div>';
      return;
    }
    var hitTools = list.filter(function (t) { return [t.name, t.modelId || "", t.maker, t.desc, t.descZh || "", t.region, catById(t.cat).name].concat(t.features || []).join(" ").toLowerCase().indexOf(kw) !== -1; });
    var cards = hitTools.map(function (t) { return t.mediaType ? mediaModelCard(t) : (t.modelId ? chromaModelCard(t) : chromaToolCard(t)); }).join("");
    var hitNews = (newsFeed().items || []).filter(function (it) { return [it.title, it.titleZh || "", it.titleEn || "", it.vendor, it.source].join(" ").toLowerCase().indexOf(kw) !== -1; }).slice(0, 8);
    var newsSec = hitNews.length ? '<section class="search-sec" id="searchSecNews"><div class="section-head search-sec-head"><h2>' + T("消息速递", "News Feed") + '<small>' + T(hitNews.length + ' 条', hitNews.length + ' hits') + '</small></h2><a href="#/news">' + T("全部动态 →", "All news →") + '</a></div><div class="news-list">' + hitNews.map(function (it) {
      var ts = it.publishedAt ? fmtDateTime(it.publishedAt) : "";
      return '<article class="news-item"><div class="news-item-meta"><span class="news-badge ' + esc(it.kind) + '">' + newsKindLabel(it.kind) + '</span><b>' + esc(VND(it.vendor)) + '</b><span class="news-src">' + esc(it.source) + '</span><time class="mono-val">' + esc(ts) + '</time></div><div class="news-item-main"><a class="news-item-title" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + N_TITLE(it) + ' ↗</a></div></article>';
    }).join("") + '</div></section>' : "";
    var hitOss = (getLive().ossProjects || []).filter(function (r) { return [r.fullName, r.desc, r.descZh || "", r.language].concat(r.topics || []).join(" ").toLowerCase().indexOf(kw) !== -1; }).slice(0, 8);
    var ossSec = hitOss.length ? '<section class="search-sec" id="searchSecOss"><div class="section-head search-sec-head"><h2>' + T("GitHub 开源项目", "GitHub OSS Repos") + '<small>' + T(hitOss.length + ' 个', hitOss.length + ' repos') + '</small></h2><a href="#/plugins">' + T("插件开源 →", "Plugins →") + '</a></div><div class="gh-repo-list">' + hitOss.map(ossCardHtml).join("") + '</div></section>' : "";
    var vidSec = (window.VIDEO_UI && window.VIDEO_UI.searchSectionHtml) ? ('<div id="searchSecVid">' + window.VIDEO_UI.searchSectionHtml(rawQ) + '</div>') : "";
    var totalHits = hitTools.length + hitNews.length + hitOss.length;
    var jumps = [];
    if (hitTools.length) jumps.push('<button type="button" class="search-jump-pill" data-scroll-sec="searchSecTools">' + T("模型/插件 ", "Models/Plugins ") + hitTools.length + '</button>');
    if (hitNews.length) jumps.push('<button type="button" class="search-jump-pill" data-scroll-sec="searchSecNews">' + T("消息速递 ", "News ") + hitNews.length + '</button>');
    if (hitOss.length) jumps.push('<button type="button" class="search-jump-pill" data-scroll-sec="searchSecOss">' + T("开源项目 ", "OSS ") + hitOss.length + '</button>');
    if (vidSec) jumps.push('<button type="button" class="search-jump-pill" data-scroll-sec="searchSecVid">' + T("教程索引", "Tutorials") + '</button>');
    app.innerHTML = '<div class="wrap sub-page"><header class="sub-head"><div><div class="crumb"><a href="#/">' + T("首页", "Home") + '</a> / ' + T("搜索", "Search") + '</div><h1>' + T("搜索：", "Search: ") + esc(rawQ) + '</h1><p>' + T('共 ' + totalHits + ' 条站内结果（模型/插件 ' + hitTools.length + ' · 动态 ' + hitNews.length + ' · 开源 ' + hitOss.length + '）', totalHits + ' results (Models/Plugins ' + hitTools.length + ' · News ' + hitNews.length + ' · OSS ' + hitOss.length + ')') + '</p></div></header>' +
      searchForm + (jumps.length > 1 ? '<div class="search-jump-pills">' + jumps.join("") + '</div>' : '') +
      (hitTools.length ? '<section class="search-sec" id="searchSecTools"><div class="section-head search-sec-head"><h2>' + T("模型与插件", "Models & Plugins") + '<small>' + T(hitTools.length + ' 项', hitTools.length + ' hits') + '</small></h2></div><div class="model-grid">' + cards + '</div></section>' : (totalHits ? '' : '<div class="empty-line"><span>' + T("站内暂无匹配内容，已为你匹配下方教程链接。", "No local matches — see tutorial links below.") + '</span></div>')) + newsSec + ossSec + vidSec + '</div>';
  }

  function modelDossierHtml(t) {
    var specs = window.MODEL_SPECS || { vendors: {}, models: {} };
    var vSpec = (specs.vendors && specs.vendors[t.vendorKey]) || {};
    var mSpec = (specs.models && specs.models[t.modelId]) || {};
    var chipTxt = mSpec.chip || vSpec.chip || T("厂商未公开", "Undisclosed");
    var chipStatus = mSpec.chip ? T("公开披露", "Disclosed") : (vSpec.chipStatus ? T(vSpec.chipStatus, vSpec.chipStatus === "公开披露" ? "Disclosed" : (vSpec.chipStatus === "部分披露" ? "Partial" : "Undisclosed")) : T("未公开", "Undisclosed"));
    var chipBadgeCls = (mSpec.chip || vSpec.chipStatus === "公开披露") ? "open" : (vSpec.chipStatus === "部分披露" ? "paid" : "");
    var chipNote = vSpec.chipNote ? TR(vSpec.chipNote) : T("未查到公开硬件披露", "No public hardware disclosure found");
    var capLabel = { reasoning: T("原生深度思考", "Native reasoning"), reasoning_effort: T("可调思考强度", "Effort control"), tools: T("工具调用 / MCP", "Tools / MCP"), structured_outputs: T("结构化 JSON 输出", "Structured JSON"), logprobs: T("Logprobs 概率输出", "Logprobs"), web_search_options: T("内置联网搜索选项", "Web search") };
    var caps = (t.capabilities || []).map(function (c) { return '<span class="cap-pill">' + esc(capLabel[c] || c) + '</span>'; }).join("");
    var tiers = (t.tieredPricing || []).map(function (o) {
      return T("输入超过 ", "Over ") + '<b>' + fmtCtx(o.minTokens) + '</b>' + T(" Token 时：", " tokens: ") + fmtPrice(o.inputPerM) + ' / ' + fmtPrice(o.outputPerM) + '（per 1M）';
    }).join("；");
    var extraFee = [];
    if (t.cacheReadPerM != null) extraFee.push(T("缓存读 ", "Cache read ") + fmtPrice(t.cacheReadPerM) + "/M");
    if (t.cacheWritePerM != null) extraFee.push(T("缓存写 ", "Cache write ") + fmtPrice(t.cacheWritePerM) + "/M");
    if (t.webSearchPerReq != null) extraFee.push(T("联网搜索 $", "Web search $") + t.webSearchPerReq + T("/次", "/req"));
    var posTxt = mSpec.positioning ? TR(mSpec.positioning) : esc(modelZhBrief(t) + (caps ? T("；支持 API 编程调用与结构化任务接入。", "; supports API & structured tasks.") : T("。", ".")));
    var archTxt = mSpec.arch ? TR(mSpec.arch) : T("官方未公开总参数量 / 激活参数细节", "Total/active parameters undisclosed");
    var licTxt = mSpec.license ? TR(mSpec.license) : (t.isOpenWeight ? T("开源权重（请以 Hugging Face 仓库协议为准）", "Open weights (see Hugging Face license)") : T("商业闭源 API", "Proprietary API"));
    var modDir = t.modality || (((t.modalities && t.modalities.length) ? t.modalities.join("+") : "text") + "->" + ((t.outModalities && t.outModalities.length) ? t.outModalities.join("+") : "text"));
    return '<div class="panel dossier-panel"><h2>' + T("技术档案", "Technical Dossier") + '<span class="source-pill" style="margin-left:8px;vertical-align:middle">' + T("公开数据", "Public Data") + '</span></h2>' +
      '<p class="official-note">' + T("参数来自 OpenRouter 与厂商公开披露，未公开项如实标注。", "Specs sourced from OpenRouter & public disclosures.") + '</p>' +
      '<div class="dossier-pos"><span>' + T("产品定位", "Positioning") + '</span><p>' + posTxt + '</p></div>' +
      '<div class="dossier-grid">' +
        '<div class="dossier-item"><span>' + T("训练芯片", "Training Hardware") + ' <em class="chip ' + chipBadgeCls + '" style="margin-left:6px">' + esc(chipStatus) + '</em></span><b>' + esc(chipTxt) + '</b><small>' + chipNote + '</small></div>' +
        '<div class="dossier-item"><span>' + T("架构与规模", "Architecture") + '</span><b>' + archTxt + '</b><small>' + T("协议：", "License: ") + licTxt + '</small></div>' +
        '<div class="dossier-item"><span>' + T("模态 / 分词", "Modality / Tokenizer") + '</span><b>' + esc(modDir) + '</b><small>Tokenizer: ' + esc(t.tokenizer || T("未公布", "N/A")) + '</small></div>' +
        '<div class="dossier-item"><span>' + T("知识截止 / 审核", "Cutoff / Moderation") + '</span><b>' + esc(t.knowledgeCutoff || T("未公布", "N/A")) + '</b><small>' + T("审核过滤：", "Moderated: ") + (t.isModerated === true ? T("开启", "Yes") : (t.isModerated === false ? T("关闭", "No") : T("未注明", "N/A"))) + '</small></div>' +
      '</div>' +
      (caps ? '<div class="dossier-sub"><span>' + T("原生能力支持（OpenRouter supported_parameters）", "Supported Parameters (OpenRouter)") + '</span><div class="cap-pills">' + caps + '</div></div>' : "") +
      ((extraFee.length || tiers) ? '<div class="tier-price-note">' + (extraFee.length ? '<div><b>' + T("附加计费：", "Additional pricing: ") + '</b>' + esc(extraFee.join(" · ")) + '</div>' : "") + (tiers ? '<div><b>' + T("长上下文阶梯价：", "Tiered pricing: ") + '</b>' + tiers + '</div>' : "") + '</div>' : "") +
    '</div>';
  }
  function estimateDeployTier(t) {
    var raw = [t.name || "", t.hfId || "", t.modelId || ""].join(" ");
    var mo = raw.match(/(\d+(?:\.\d+)?)\s*([BT])(?![a-z])(?:[\s_-]*A(\d+(?:\.\d+)?)\s*B)?/i);
    if (!mo) return { badge: T("需查看权重页确认参数规模", "Check weights page for size"), tone: "mid", vram: T("未在型号名中标出参数量", "Size not listed in model name"), fit: T("请先打开 Hugging Face / 魔搭社区查看权重大小与量化版本，再决定本地还是云端运行。", "Check Hugging Face or ModelScope for weight size & quantization before running locally.") };
    var totalB = parseFloat(mo[1]) * (mo[2].toUpperCase() === "T" ? 1000 : 1);
    var actB = mo[3] ? parseFloat(mo[3]) : null;
    if (totalB <= 4) return { badge: T("消费级轻跑 · 笔记本/CPU 可跑", "Laptop / CPU friendly"), tone: "easy", vram: T("Q4 量化约 2–4 GB 显存或内存", "~2–4 GB VRAM/RAM at Q4"), fit: T("非常适合普通电脑、MacBook M 系列或集显本地部署，Ollama / LM Studio 一键即可跑起。", "Great for laptops & Apple Silicon via Ollama or LM Studio.") };
    if (totalB <= 14) return { badge: T("主流消费卡可跑 · 入门推荐", "Single consumer GPU"), tone: "easy", vram: T("Q4 量化约 6–12 GB 显存", "~6–12 GB VRAM at Q4"), fit: T("RTX 3060/4060 以上显卡或 16GB+ 统一内存 Mac 均可流畅对话。", "Runs smoothly on RTX 3060/4060+ or 16GB+ Macs.") };
    if (totalB <= 40) return { badge: actB ? T("MoE 稀疏架构 · 进阶单卡可试（激活约 " + actB + "B）", "Sparse MoE (~" + actB + "B active)") : T("进阶单卡 · 需大显存/大内存", "High-VRAM single GPU"), tone: "mid", vram: T("Q4 量化约 18–26 GB 显存/统一内存", "~18–26 GB VRAM/RAM at Q4"), fit: T("推荐 RTX 3090/4090（24GB）或 32GB+ 统一内存 Mac；显存不足时优先挑 Q3/IQ4 量化版。", "Recommended: RTX 3090/4090 (24GB) or 32GB+ Mac.") };
    if (totalB <= 100) return { badge: actB ? T("大参数 MoE · 工作站/高配 Mac（激活约 " + actB + "B）", "Large MoE (~" + actB + "B active)") : T("多卡/高配工作站级", "Workstation / Multi-GPU"), tone: "hard", vram: T("Q4 量化约 42–64 GB 显存/统一内存", "~42–64 GB VRAM/RAM at Q4"), fit: T("建议 64GB–128GB 统一内存 Mac Studio、双卡 3090/4090，或直接租用云端算力/走 API。", "Needs 64–128GB Mac Studio, dual 3090/4090, or cloud API.") };
    return { badge: T("集群/服务器级大模型 · 建议云算力或 API", "Server / Cluster scale"), tone: "hard", vram: T("通常需多卡服务器 / 大内存节点（100GB+）", "Multi-GPU server (100GB+)"), fit: T("不建议普通家用电脑本地硬扛完整版；可优先寻找社区蒸馏小参数版，或直接调用 API / 云 GPU 部署。", "Use distilled versions, cloud GPU, or API instead of consumer hardware.") };
  }
  function openDeployHtml(t) {
    if (!t.isOpenWeight && !t.hfId) return "";
    var tier = estimateDeployTier(t), kw = t.name || t.modelId || "", encKw = encodeURIComponent(kw);
    var hfUrl = t.hfId ? ("https://huggingface.co/" + t.hfId) : ("https://huggingface.co/models?search=" + encKw);
    var ollamaCmd = t.hfId ? ("ollama run hf.co/" + t.hfId) : ("ollama search " + kw);
    var vllmCmd = t.hfId ? ("vllm serve " + t.hfId) : T("# 请在 Hugging Face 确认 repo ID 后运行 vllm serve <repo>", "# Verify repo ID on Hugging Face, then run vllm serve <repo>");
    var biliModel = "https://search.bilibili.com/all?keyword=" + encodeURIComponent(kw + " 本地部署 Ollama");
    var biliBeginner = "https://search.bilibili.com/all?keyword=" + encodeURIComponent("Ollama LM Studio 本地部署大模型 保姆级教程");
    var ytModel = "https://www.youtube.com/results?search_query=" + encodeURIComponent(kw + " local Ollama LM Studio");
    var msUrl = "https://modelscope.cn/models?name=" + encKw;
    var ollamaUrl = "https://ollama.com/search?q=" + encKw;
    return '<div class="panel deploy-panel">' +
      '<div class="dossier-head"><h2 style="margin:0">' + T("本地部署", "Local Deployment") + '</h2><span class="deploy-tier ' + tier.tone + '">' + esc(tier.badge) + '</span></div>' +
      '<p class="official-note" style="margin:6px 0 12px"><b>' + T("显存估算：", "VRAM est.: ") + '</b>' + esc(tier.vram) + ' · ' + esc(tier.fit) + '</p>' +
      '<div class="deploy-grid">' +
        '<div class="deploy-card"><h3>1. Ollama</h3><p>' + T("装好 Ollama 后直接拉取运行。", "Pull and run directly with Ollama.") + '</p><div class="deploy-cmd"><code>' + esc(ollamaCmd) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(ollamaCmd) + '">' + T("复制", "Copy") + '</button></div><a class="deploy-mini-link" href="' + ollamaUrl + '" target="_blank" rel="noopener noreferrer">' + T("Ollama 搜索 ↗", "Search Ollama ↗") + '</a></div>' +
        '<div class="deploy-card"><h3>2. LM Studio</h3><p>' + T("搜索模型名，优先选 ", "Search by name and pick ") + '<b>Q4_K_M</b>' + T(" 量化版下载。", " quantization.") + '</p><div class="deploy-cmd"><code>' + esc(kw) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(kw) + '">' + T("复制词", "Copy") + '</button></div><a class="deploy-mini-link" href="https://lmstudio.ai" target="_blank" rel="noopener noreferrer">LM Studio ↗</a></div>' +
        '<div class="deploy-card"><h3>3. ' + T("魔搭 / vLLM", "ModelScope / vLLM") + '</h3><p>' + T("国内可用魔搭加速，多卡服务用 vLLM 启动。", "Use ModelScope mirror in China or vLLM for serving.") + '</p><div class="deploy-cmd"><code>' + esc(vllmCmd) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(vllmCmd) + '">' + T("复制", "Copy") + '</button></div><div class="deploy-inline-links"><a href="' + msUrl + '" target="_blank" rel="noopener noreferrer">' + T("魔搭镜像 ↗", "ModelScope ↗") + '</a><a href="' + esc(hfUrl) + '" target="_blank" rel="noopener noreferrer">Hugging Face ↗</a></div></div>' +
      '</div>' +
      '<div class="deploy-tut"><span class="deploy-tut-lbl">' + T("实操视频教程（实时检索，避免失效死链）：", "Live tutorial search:") + '</span><div class="deploy-links">' +
        '<a class="deploy-link-btn bili" href="' + biliModel + '" target="_blank" rel="noopener noreferrer">' + T("▶ B站搜该模型部署教程 ↗", "▶ Bilibili guide ↗") + '</a>' +
        '<a class="deploy-link-btn bili" href="' + biliBeginner + '" target="_blank" rel="noopener noreferrer">' + T("▶ B站 Ollama / LM Studio 保姆级 ↗", "▶ Ollama / LM Studio 101 ↗") + '</a>' +
        '<a class="deploy-link-btn yt" href="' + ytModel + '" target="_blank" rel="noopener noreferrer">' + T("▶ YouTube 本地实测教程 ↗", "▶ YouTube guides ↗") + '</a>' +
        '<a class="deploy-link-btn" href="#/chat?ch=' + (t.cat === "llm-cn" ? "cn-models" : "global-models") + '&card=' + encodeURIComponent(t.id) + '">' + T("💬 带卡进群问量化选择 →", "💬 Ask in Chat →") + '</a>' +
      '</div></div></div>';
  }
  function renderTool(id) {
    var t = toolById(id);
    if (!t) { app.innerHTML = '<div class="wrap sub-page"><div class="sub-head"><div><h1>' + T("未找到该模型或工具", "Item not found") + '</h1><p>' + T("可能已更名、下线或链接有误，你可以搜索或浏览全部目录。", "It may have moved or been delisted. Try searching or browsing the directory.") + '</p></div></div><div class="actions"><a class="btn btn-primary btn-sm" href="#/search?q=' + encodeURIComponent(id) + '">' + T("搜索「" + id + "」", 'Search "' + id + '"') + '</a><a class="btn btn-ghost btn-sm" href="#/models">' + T("浏览模型库", "Browse Models") + '</a><a class="btn btn-ghost btn-sm" href="#/">' + T("返回首页", "Home") + '</a></div></div>'; return; }
    var c = catById(t.cat), isMedia = !!t.mediaType, isLlm = !!t.modelId && !isMedia;
    var mcpHtml = "";
    if (t.mcpConfig) {
      var jsonStr = JSON.stringify(t.mcpConfig, null, 2), pathLabel = ui.mcpTab === "claude" ? "claude_desktop_config.json" : ".cursor/mcp.json";
      mcpHtml = '<div class="panel"><div class="mcp-head"><h2 style="margin:0">' + T("一键接入配置（MCP JSON）", "Quick Setup (MCP JSON)") + '</h2><div class="lb-tabs"><button type="button" class="lb-tab' + (ui.mcpTab === "cursor" ? " active" : "") + '" data-mcp-tab="cursor">Cursor</button><button type="button" class="lb-tab' + (ui.mcpTab === "claude" ? " active" : "") + '" data-mcp-tab="claude">Claude Desktop</button></div></div>' +
        '<p class="mcp-path">' + T("粘贴到 ", "Paste into ") + '<code>' + pathLabel + '</code>' + T(" 即可启用。", " to enable.") + '</p>' +
        '<div class="code-box"><div class="code-bar"><span>' + pathLabel + '</span><button type="button" class="copy-chip" data-copy-mcp="' + esc(t.id) + '">' + T("复制 JSON", "Copy JSON") + '</button></div><pre class="code-pre">' + esc(jsonStr) + '</pre></div></div>';
    }
    var mainBlocks = "", sideList = [];
    if (isMedia) {
      var isVid = t.mediaType === "video";
      var hfLink = t.hfId ? '<a href="https://huggingface.co/' + esc(t.hfId) + '" target="_blank" rel="noopener noreferrer" style="color:var(--text);text-decoration:underline">' + esc(t.hfId) + ' ↗</a>' : T("商业闭源", "Proprietary");
      var errSubj = "[数据勘误] " + t.name + " (" + t.modelId + ")";
      var errBody = "模型：" + t.name + "\nID：" + t.modelId + "\n当前规格：" + t.resolution + " / " + (t.duration || "") + "\n当前计费：" + (t.pricingText || "") + "\n核验日期：" + (t.verifiedAt || "2026-12-29") + "\n\n【有误项与官方正确信息】：\n";
      var mVerify = '<div class="verify-bar"><div class="verify-meta"><span><b>' + T("数据来源：", "Source: ") + '</b>' + T("官方公开文档 / Hugging Face", "Official docs / Hugging Face") + '</span><span><b>' + T("最近核验：", "Verified: ") + '</b>' + esc(t.verifiedAt || "2026-12-29") + '</span><span>' + T("价格与能力以官方为准", "Verify pricing on official site") + '</span></div><div class="verify-acts"><a href="' + esc(t.docsUrl || t.url) + '" target="_blank" rel="noopener noreferrer">' + T("官方来源核验 ↗", "Official Docs ↗") + '</a><a href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + T("厂商官网 ↗", "Website ↗") + '</a><button type="button" class="verify-report" data-open-feedback data-fb-title="' + T("模型数据勘误", "Report Data Issue") + '" data-fb-subj="' + esc(errSubj) + '" data-fb-body="' + esc(errBody) + '">' + T("数据有误反馈", "Report Issue") + '</button></div></div>';
      var mMetrics = isVid
        ? '<div class="metric-strip"><div><span>' + T("输出分辨率", "Resolution") + '</span><b>' + esc(t.resolution) + '</b><small>' + T("公开标注最高规格", "Max advertised") + '</small></div><div><span>' + T("单次时长", "Duration") + '</span><b>' + TR(t.duration || T("详见官网", "See site")) + '</b><small>' + T("单次生成上限", "Per clip") + '</small></div><div><span>' + T("原生音频", "Native Audio") + '</span><b>' + (t.nativeAudio ? T("支持原生音频", "Supported") : T("无声 / 需配音", "Silent")) + '</b><small>' + T("音画联合生成", "Audio-video sync") + '</small></div><div><span>' + T("计费方式", "Pricing") + '</span><b style="font-size:15px">' + TR(t.pricingText || T("详见官网", "See site")) + '</b><small>' + T("以厂商最新报价为准", "Verify on official site") + '</small></div></div>'
        : '<div class="metric-strip"><div><span>' + T("输出分辨率", "Resolution") + '</span><b>' + esc(t.resolution) + '</b><small>' + T("公开标注最高规格", "Max advertised") + '</small></div><div><span>' + T("画幅支持", "Aspect Ratios") + '</span><b>' + TR(t.duration || T("多画幅", "Multiple")) + '</b><small>' + T("横竖屏比例", "Orientation support") + '</small></div><div><span>' + T("权重开放", "Weights") + '</span><b>' + (t.isOpenWeight ? T("开源权重", "Open Weights") : T("商业闭源", "Proprietary")) + '</b><small>' + TR(t.license || T("详见官网", "See site")) + '</small></div><div><span>' + T("计费方式", "Pricing") + '</span><b style="font-size:15px">' + TR(t.pricingText || T("详见官网", "See site")) + '</b><small>' + T("以厂商最新报价为准", "Verify on official site") + '</small></div></div>';
      var capHtml = (t.capabilities || []).map(function (cap) { return '<span class="cap-pill">' + TR(cap) + '</span>'; }).join("");
      var mDeploy = (t.isOpenWeight && t.hfId)
        ? '<div class="panel deploy-panel"><div class="dossier-head"><h2 style="margin:0">' + T("开源本地部署", "Local Deployment") + '</h2><span class="deploy-tier mid">' + T("Hugging Face 已核验权重", "Verified on Hugging Face") + '</span></div>' +
          '<div class="deploy-grid">' +
            '<div class="deploy-card"><h3>1. Hugging Face</h3><p>' + T("获取官方原始权重与模型卡片。", "Official weights & model card.") + '</p><div class="deploy-cmd"><code>' + esc(t.hfId) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(t.hfId) + '">' + T("复制", "Copy") + '</button></div><a class="deploy-mini-link" href="https://huggingface.co/' + esc(t.hfId) + '" target="_blank" rel="noopener noreferrer">' + T("打开仓库 ↗", "Open repo ↗") + '</a></div>' +
            '<div class="deploy-card"><h3>2. ComfyUI / Diffusers</h3><p>' + T("推荐使用 ComfyUI 工作流或 Hugging Face Diffusers 加载，显存不足可优先量化版。", "Use ComfyUI workflows or Diffusers; pick quantized weights for lower VRAM.") + '</p><div class="deploy-cmd"><code>pip install -U diffusers</code><button type="button" class="copy-chip" data-copy-text="pip install -U diffusers">' + T("复制", "Copy") + '</button></div></div>' +
            '<div class="deploy-card"><h3>3. ' + T("魔搭镜像", "ModelScope") + '</h3><p>' + T("国内网络可先在魔搭社区检索同名权重加速下载。", "Mirror search for faster downloads in China.") + '</p><a class="deploy-mini-link" href="https://modelscope.cn/models?name=' + encodeURIComponent(t.name) + '" target="_blank" rel="noopener noreferrer">' + T("魔搭检索 ↗", "Search ModelScope ↗") + '</a></div>' +
          '</div><div class="deploy-tut"><span class="deploy-tut-lbl">' + T("实操教程检索：", "Tutorials:") + '</span><div class="deploy-links">' +
            '<a class="deploy-link-btn bili" href="https://search.bilibili.com/all?keyword=' + encodeURIComponent(t.name + " ComfyUI 本地部署") + '" target="_blank" rel="noopener noreferrer">' + T("B站搜部署教程 ↗", "Bilibili ↗") + '</a>' +
            '<a class="deploy-link-btn yt" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(t.name + " ComfyUI workflow tutorial") + '" target="_blank" rel="noopener noreferrer">' + T("YouTube 教程 ↗", "YouTube ↗") + '</a>' +
          '</div></div></div>' : "";
      var mPeer = mediaModels().find(function (x) { return x.mediaType === t.mediaType && x.id !== t.id; });
      var mCmpUrl = "#/compare?ids=" + encodeURIComponent(mPeer ? (t.id + "," + mPeer.id) : t.id);
      mainBlocks = '<div class="detail-hero">' + logo(t, "lg") + '<div style="min-width:0;flex:1"><h1>' + esc(t.name) + '</h1><p class="model-ver-id" style="margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span>' + esc(t.modelId) + ' · ' + T("发布日期 ", "Released ") + fmtDate(t.created) + '</span><button type="button" class="copy-chip" data-copy-text="' + esc(t.modelId) + '">' + T("复制 ID", "Copy ID") + '</button></p><p>' + DESC(t) + '</p>' +
        '<div class="actions"><a class="btn btn-primary" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + T("访问官网 ↗", "Website ↗") + '</a><a class="btn btn-ghost" href="' + mCmpUrl + '">' + T("加入版本对比", "Compare") + '</a><a class="btn btn-ghost" href="#/chat?ch=prompts&card=' + encodeURIComponent(t.id) + '">' + T("带卡进聊天", "Share in Chat") + '</a></div></div></div>' +
        mMetrics +
        '<div class="facts"><div><span>' + T("所属厂商", "Vendor") + '</span><b>' + esc(VND(t.maker)) + '</b></div><div><span>' + T("地区", "Region") + '</span><b>' + esc(REG(t.region)) + '</b></div><div><span>' + T("架构与规模", "Architecture") + '</span><b>' + TR(t.arch || T("未公开", "Undisclosed")) + '</b></div><div><span>' + T("开源权重 / HF", "Weights / HF") + '</span><b>' + hfLink + '</b></div></div>' +
        mVerify +
        '<div class="panel"><h2>' + T("核心能力与许可", "Capabilities & License") + '</h2><div class="cap-pills" style="margin-bottom:10px">' + capHtml + '</div><p class="official-note" style="margin:0">' + T("许可协议：", "License: ") + TR(t.license || T("详见官网说明", "See official docs")) + '</p></div>' +
        mDeploy + (window.VIDEO_UI ? window.VIDEO_UI.panelHtml(t) : "") + ((t.region === "国产" && window.CN_LIGHT_UI) ? window.CN_LIGHT_UI.ratingWidgetHtml(t) : "");
      sideList = mediaModels().filter(function (x) { return x.mediaType === t.mediaType && x.id !== t.id; }).slice(0, 5);
    } else if (isLlm) {
      var sibs = officialModels().filter(function (x) { return x.vendorKey === t.vendorKey; });
      sideList = officialModels().filter(function (x) { return x.vendorKey !== t.vendorKey && x.cat === t.cat; });
      var otherSample = pickDistinctVendors(sideList, 5);
      var cmpTarget = otherSample[0] ? otherSample[0].id : "";
      var cmpUrl = "#/compare?ids=" + encodeURIComponent(cmpTarget ? (t.id + "," + cmpTarget) : t.id);
      var aaHtml = (t.aaIntelligence != null || t.aaCoding != null)
        ? '<div class="facts" style="grid-template-columns:repeat(2,1fr)"><div><span>' + T("Artificial Analysis 智能指数（第三方基准）", "Artificial Analysis Intelligence Index") + '</span><b>' + (t.aaIntelligence != null ? t.aaIntelligence : T("未公布", "N/A")) + '</b></div><div><span>' + T("Artificial Analysis 编程代理指数（第三方基准）", "Artificial Analysis Coding Agent Index") + '</span><b>' + (t.aaCoding != null ? t.aaCoding : T("未公布", "N/A")) + '</b></div></div>'
        : '<div class="panel"><p class="official-note" style="margin:0">' + T("Artificial Analysis：暂未收录该版本指数。", "Artificial Analysis: score not listed yet.") + '</p></div>';
      var hfHtml = t.hfId ? '<a href="https://huggingface.co/' + esc(t.hfId) + '" target="_blank" rel="noopener noreferrer" style="color:var(--text);text-decoration:underline">' + esc(t.hfId) + ' ↗</a>' : (t.isOpenWeight ? T("开源权重", "Open weights") : T("闭源", "Closed"));
      var modStr = (t.modalities && t.modalities.length) ? t.modalities.join(" / ") : "text";
      var origHtml = t.desc ? '<details class="orig-desc" open><summary>' + T("OpenRouter 简介（中文自动翻译）", "OpenRouter Description") + '</summary><p>' + DESC(t) + ' <a href="https://openrouter.ai/' + esc(t.modelId) + '" target="_blank" rel="noopener noreferrer" style="color:var(--brand-2);white-space:nowrap">OpenRouter ↗</a></p></details>' : "";
      var verTable = '<div class="panel"><h2>' + esc(VND(t.maker)) + T(' 旗下版本（' + sibs.length + '）', ' Versions (' + sibs.length + ')') + '</h2><p class="official-note">' + T('来源：OpenRouter（' + fmtDateTime(getLive().updatedAt) + '）', 'Source: OpenRouter (' + fmtDateTime(getLive().updatedAt) + ')') + '</p><div class="ver-table-wrap"><table class="ver-table"><thead><tr><th>' + T("模型版本", "Model") + '</th><th>Model ID</th><th>' + T("上下文", "Context") + '</th><th>' + T("最大输出", "Max Out") + '</th><th>' + T("输入/输出 (1M)", "In/Out (1M)") + '</th><th>' + T("开源", "Weights") + '</th><th>' + T("操作", "Action") + '</th></tr></thead><tbody>' +
        sibs.map(function (s) {
          var cmpAct = s.id === t.id ? '<span class="chip" style="opacity:.7">' + T("当前版本", "Current") + '</span>' : '<a class="btn btn-ghost btn-sm" href="#/compare?ids=' + esc(t.id + "," + s.id) + '">' + T("对比", "Compare") + '</a>';
          return '<tr class="' + (s.id === t.id ? "is-cur" : "") + '"><td><a class="ver-name" href="#/tool/' + esc(s.id) + '">' + esc(s.name) + '</a></td><td class="model-ver-id">' + esc(s.modelId) + '</td><td class="mono-val">' + fmtCtx(s.context) + '</td><td class="mono-val">' + (s.maxOut ? fmtCtx(s.maxOut) : "—") + '</td><td class="mono-val">' + esc(fmtPricePair(s)) + '</td><td>' + (s.isOpenWeight ? '<span class="chip open">' + T("开源", "Open") + '</span>' : '<span class="chip">' + T("闭源", "Closed") + '</span>') + '</td><td>' + cmpAct + '</td></tr>';
        }).join("") + '</tbody></table></div></div>';
      var chatCh = t.cat === "llm-cn" ? "cn-models" : "global-models";
      var lvTime = fmtDateTime(getLive().updatedAt);
      var llmSubj = "[数据勘误] " + t.name + " (" + t.modelId + ")";
      var llmBody = "模型：" + t.name + "\nModel ID：" + t.modelId + "\n当前展示上下文：" + fmtCtx(t.context) + "\n当前展示价格：" + fmtPricePair(t) + "\n快照时间：" + lvTime + "\n\n【有误项与官方正确信息】：\n";
      var verifyBar = '<div class="verify-bar"><div class="verify-meta"><span><b>' + T("数据来源：", "Source: ") + '</b>OpenRouter</span><span><b>' + T("最近核验：", "Synced: ") + '</b>' + esc(lvTime) + '</span><span>' + T("价格与版本以官方为准", "Verify on official site") + '</span></div><div class="verify-acts"><a href="https://openrouter.ai/' + esc(t.modelId) + '" target="_blank" rel="noopener noreferrer">' + T("OpenRouter 原价核验 ↗", "OpenRouter Pricing ↗") + '</a><a href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + T("厂商官网 ↗", "Website ↗") + '</a><button type="button" class="verify-report" data-open-feedback data-fb-title="' + T("模型数据勘误", "Report Data Issue") + '" data-fb-subj="' + esc(llmSubj) + '" data-fb-body="' + esc(llmBody) + '">' + T("数据有误反馈", "Report Issue") + '</button></div></div>';
      mainBlocks = '<div class="detail-hero">' + logo(t, "lg") + '<div style="min-width:0;flex:1"><h1>' + esc(t.name) + '</h1><p class="model-ver-id" style="margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span>' + esc(t.modelId) + ' · ' + T("发布日期 ", "Released ") + fmtDate(t.created) + '</span><button type="button" class="copy-chip" data-copy-text="' + esc(t.modelId) + '">' + T("复制 ID", "Copy ID") + '</button></p><p>' + esc(modelZhBrief(t)) + '</p>' + origHtml +
        '<div class="actions"><a class="btn btn-primary" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + T("访问厂商网站 ↗", "Website ↗") + '</a><a class="btn btn-ghost" href="' + cmpUrl + '">' + T("加入版本对比", "Compare") + '</a><a class="btn btn-ghost" href="#/chat?ch=' + chatCh + '&card=' + encodeURIComponent(t.id) + '">' + T("带卡进聊天", "Share in Chat") + '</a></div></div></div>' +
        '<div class="metric-strip"><div><span>' + T("上下文窗口", "Context") + '</span><b>' + fmtCtx(t.context) + '</b><small>' + T("原生最大 Token", "Native max tokens") + '</small></div><div><span>' + T("最大输出", "Max Output") + '</span><b>' + (t.maxOut ? fmtCtx(t.maxOut) : "—") + '</b><small>' + T("单次生成上限", "Per response") + '</small></div><div><span>' + T("输入价 / 1M", "Input / 1M") + '</span><b>' + fmtPrice(t.inputPerM) + '</b><small>' + T("缓存读 ", "Cache read ") + fmtPrice(t.cacheReadPerM) + '</small></div><div><span>' + T("输出价 / 1M", "Output / 1M") + '</span><b>' + fmtPrice(t.outputPerM) + '</b><small>' + T("美元 OpenRouter 报价", "USD OpenRouter") + '</small></div></div>' +
        '<div class="facts"><div><span>' + T("所属厂商", "Vendor") + '</span><b>' + esc(VND(t.maker)) + '</b></div><div><span>' + T("地区", "Region") + '</span><b>' + esc(REG(t.region)) + '</b></div><div><span>' + T("输入模态", "Input") + '</span><b>' + esc(modStr) + '</b></div><div><span>' + T("开源权重 / HF", "Weights / HF") + '</span><b>' + hfHtml + '</b></div></div>' + verifyBar + modelDossierHtml(t) + openDeployHtml(t) + (window.VIDEO_UI ? window.VIDEO_UI.panelHtml(t) : "") + ((t.cat === "llm-cn" && window.CN_LIGHT_UI) ? window.CN_LIGHT_UI.ratingWidgetHtml(t) : "") + aaHtml + verTable;
      sideList = otherSample;
    } else {
      sideList = allTools().filter(function (x) { return x.cat === t.cat && x.id !== t.id; }).slice(0, 5);
      var toolCh = ["coding", "mcp", "browser", "client"].indexOf(t.cat) !== -1 ? "coding-mcp" : (["image", "video", "audio"].indexOf(t.cat) !== -1 ? "prompts" : "general");
      mainBlocks = '<div class="detail-hero">' + logo(t, "lg") + '<div style="min-width:0;flex:1"><h1>' + esc(t.name) + '</h1><p>' + DESC(t) + '</p>' +
        '<div class="actions"><a class="btn btn-primary" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + T("访问官网 ↗", "Website ↗") + '</a><a class="btn btn-ghost" href="#/chat?ch=' + toolCh + '&card=' + encodeURIComponent(t.id) + '">' + T("带卡进聊天", "Share in Chat") + '</a></div></div></div>' +
        '<div class="facts"><div><span>' + T("所属分类", "Category") + '</span><b>' + esc(c.name) + '</b></div><div><span>' + T("开发商", "Maker") + '</span><b>' + esc(VND(t.maker)) + '</b></div><div><span>' + T("地区", "Region") + '</span><b>' + esc(REG(t.region)) + '</b></div><div><span>' + T("定价模式", "Pricing") + '</span><b>' + priceLabel(t.price) + '</b></div></div>' +
        mcpHtml + '<div class="panel"><h2>' + T("核心特性", "Features") + '</h2><ul class="feature-list">' + (t.features || []).map(function (f) { return "<li>" + TR(f) + "</li>"; }).join("") + '</ul></div>' + (window.VIDEO_UI ? window.VIDEO_UI.panelHtml(t) : "");
    }
    var backCrumb = isLlm ? '<a href="#/models">' + T("模型库", "Models") + '</a>' : (isMedia ? '<a href="#/models?view=' + esc(t.mediaType) + '">' + T("模型库", "Models") + '</a>' : '<a href="#/plugins">' + T("插件开源", "Plugins") + '</a>');
    app.innerHTML = '<div class="wrap" style="padding-top:26px"><div class="crumb"><a href="#/">' + T("首页", "Home") + '</a> / ' + backCrumb + ' / ' + esc(t.name) + '</div><div class="detail-grid"><div>' + mainBlocks +
      (window.COMMENTS_UI ? window.COMMENTS_UI.panelHtml(t.id, t.name) : "") + '</div>' +
      '<aside class="side-stack">' + adSide() + '<div class="panel"><h2>' + (isLlm ? T("其他厂商代表版本", "Other Vendors") : (isMedia ? (t.mediaType === "video" ? T("同类视频模型", "More Video Models") : T("同类生图模型", "More Image Models")) : T("同类工具", "Similar Tools"))) + '</h2><div class="mini-list">' + sideList.map(function (s) {
        return '<a class="mini-item" href="#/tool/' + esc(s.id) + '">' + logo(s, "sm") + '<div><b>' + esc(s.name) + '</b><small>' + (s.modelId ? esc(s.modelId) : DESC(s)) + '</small></div></a>';
      }).join("") + '</div></div></aside></div></div>';
    if (window.COMMENTS_UI) window.COMMENTS_UI.mount(t.id, t.name);
  }

  function chromaWrap(itemsHtml) {
    return '<div class="model-grid">' + itemsHtml + '</div>';
  }
  function isInCompare(id) { return ui.compareIds.indexOf(id) !== -1; }
  function chromaModelCard(m) {
    var pf = (m.inputPerM === 0 && m.outputPerM === 0) ? ('<span class="cc-chip free">' + T("免费 ($0)", "Free ($0)") + '</span>') : ('<span class="cc-chip mono-val">' + esc(fmtPricePair(m)) + '/M</span>');
    var wt = m.isOpenWeight ? ('<span class="cc-chip open">' + T("开源权重", "Open") + '</span>') : '';
    var inCmp = isInCompare(m.id);
    return '<a class="item-card" href="#/tool/' + esc(m.id) + '">' +
      '<div class="cc-head">' + logo(m, "sm") + '<div class="cc-title"><b>' + esc(m.name) + '</b><small>' + esc(VND(m.maker)) + ' · ' + esc(m.modelId) + '</small></div></div>' +
      '<p class="cc-desc">' + esc(modelZhBrief(m)) + '</p>' +
      '<div class="cc-foot"><span class="cc-chip mono-val">' + esc(fmtCtx(m.context)) + '</span>' + pf + wt + '<button type="button" class="ml-cmp-btn' + (inCmp ? " on" : "") + '" data-cmp-toggle="' + esc(m.id) + '" aria-label="' + T("加入或移除对比", "Toggle compare") + '">' + (inCmp ? T("已选", "Added") : T("+ 对比", "+ Compare")) + '</button></div></a>';
  }
  function chromaToolCard(t) {
    var pCls = t.price === "free" ? " free" : (t.price === "open" ? " open" : "");
    return '<a class="item-card" href="#/tool/' + esc(t.id) + '">' +
      '<div class="cc-head">' + logo(t, "sm") + '<div class="cc-title"><b>' + esc(t.name) + '</b><small>' + esc(VND(t.maker)) + '</small></div></div>' +
      '<p class="cc-desc">' + DESC(t) + '</p>' +
      '<div class="cc-foot"><span class="cc-chip' + pCls + '">' + esc(priceLabel(t.price)) + '</span><span class="cc-chip">' + esc(REG(t.region)) + '</span></div></a>';
  }
  function mediaModelCard(m) {
    var isVid = m.mediaType === "video", inCmp = isInCompare(m.id);
    var typeTag = '<span class="cc-chip media-chip">' + (isVid ? T("视频", "Video") : T("生图", "Image")) + (m.nativeAudio ? T(" · 原生音", " · Audio") : "") + '</span>';
    var wt = m.isOpenWeight ? ('<span class="cc-chip open">' + T("开源权重", "Open") + '</span>') : ('<span class="cc-chip">' + T("闭源", "Closed") + '</span>');
    var spec = m.resolution + (isVid && m.duration ? (" · " + m.duration) : "");
    return '<a class="item-card" href="#/tool/' + esc(m.id) + '">' +
      '<div class="cc-head">' + logo(m, "sm") + '<div class="cc-title"><b>' + esc(m.name) + '</b><small>' + esc(VND(m.maker)) + ' · ' + esc(m.modelId) + '</small></div></div>' +
      '<p class="cc-desc">' + DESC(m) + '</p>' +
      '<div class="cc-foot">' + typeTag + '<span class="cc-chip mono-val">' + esc(spec) + '</span>' + wt + '<button type="button" class="ml-cmp-btn' + (inCmp ? " on" : "") + '" data-cmp-toggle="' + esc(m.id) + '" data-cmp-kind="' + esc(m.mediaType) + '" aria-label="' + T("加入或移除对比", "Toggle compare") + '">' + (inCmp ? T("已选", "Added") : T("+ 对比", "+ Compare")) + '</button></div></a>';
  }
  function mediaLedgerRow(m) {
    var isVid = m.mediaType === "video", inCmp = isInCompare(m.id);
    var spec = m.resolution + (isVid && m.duration ? (" · " + m.duration) : "");
    var audioTag = (isVid && m.nativeAudio) ? ('<span class="ml-tag media">' + T("原生音", "Audio") + '</span>') : '';
    var wt = m.isOpenWeight ? ('<span class="ml-tag open">' + T("开源", "Open") + '</span>') : ('<span class="ml-tag">' + T("闭源", "Closed") + '</span>');
    return '<a class="ml-row" href="#/tool/' + esc(m.id) + '">' +
      '<div class="ml-main">' + logo(m, "sm") + '<div class="ml-info"><div class="ml-title"><b>' + esc(m.name) + '</b><code>' + esc(m.modelId) + '</code></div><div class="ml-brief">' + esc(VND(m.maker)) + ' · ' + DESC(m) + '</div></div></div>' +
      '<span class="ml-cell mono-val" title="' + esc(spec) + '">' + esc(spec) + '</span>' +
      '<span class="ml-cell" title="' + esc(m.pricingText || T("详见官网", "See official")) + '">' + TR(m.pricingText || T("详见官网", "See official")) + '</span>' +
      '<span class="ml-cell ml-right">' + audioTag + wt + '<button type="button" class="ml-cmp-btn' + (inCmp ? " on" : "") + '" data-cmp-toggle="' + esc(m.id) + '" data-cmp-kind="' + esc(m.mediaType) + '" aria-label="' + T("加入或移除对比", "Toggle compare") + '">' + (inCmp ? T("已选", "Added") : T("+ 对比", "+ Compare")) + '</button></span></a>';
  }
  function modelLedgerRow(m) {
    var pf = (m.inputPerM === 0 && m.outputPerM === 0) ? T("免费", "Free") : esc(fmtPricePair(m));
    var wt = m.isOpenWeight ? ('<span class="ml-tag open">' + T("开源", "Open") + '</span>') : ('<span class="ml-tag">' + T("闭源", "Closed") + '</span>');
    var inCmp = isInCompare(m.id);
    return '<a class="ml-row" href="#/tool/' + esc(m.id) + '">' +
      '<div class="ml-main">' + logo(m, "sm") + '<div class="ml-info"><div class="ml-title"><b>' + esc(m.name) + '</b><code>' + esc(m.modelId) + '</code></div><div class="ml-brief">' + esc(VND(m.maker)) + ' · ' + esc(modelZhBrief(m)) + '</div></div></div>' +
      '<span class="ml-cell mono-val">' + esc(fmtCtx(m.context)) + '</span>' +
      '<span class="ml-cell mono-val">' + pf + '</span>' +
      '<span class="ml-cell ml-right">' + wt + '<button type="button" class="ml-cmp-btn' + (inCmp ? " on" : "") + '" data-cmp-toggle="' + esc(m.id) + '" aria-label="' + T("加入或移除对比", "Toggle compare") + '">' + (inCmp ? T("已选", "Added") : T("+ 对比", "+ Compare")) + '</button></span></a>';
  }
  function compareTrayHtml() {
    if (ui.modelsView === "compare" || !ui.compareIds.length) return "";
    var chips = ui.compareIds.map(function (id) {
      var m = toolById(id); if (!m) return "";
      return '<button type="button" class="cmp-tray-chip" data-cmp-toggle="' + esc(id) + '" data-cmp-kind="' + esc(m.mediaType || "llm") + '" title="' + T("点击移除", "Click to remove") + '">' + esc(m.name) + ' ×</button>';
    }).join("");
    return '<div class="cmp-tray"><div class="cmp-tray-chips"><span class="cmp-tray-lbl">' + T("已选对比：", "Selected: ") + '</span>' + chips + '</div>' +
      '<div class="cmp-tray-acts"><button type="button" class="btn btn-ghost btn-sm" data-cmp-clear>' + T("清空", "Clear") + '</button>' +
      '<button type="button" class="btn btn-primary btn-sm" data-mview="compare">' + T("开始对比", "Compare") + ' (' + ui.compareIds.length + '/3) →</button></div></div>';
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
      if (!mItems.length) return '<div class="empty-line"><span>' + T("当前筛选下暂无匹配的模型。", "No matching models.") + '</span><button type="button" class="btn btn-ghost btn-sm" data-mreset>' + T("重置筛选", "Reset filters") + '</button></div>' + compareTrayHtml();
      var mHead = '<div class="ml-head"><span>' + T("模型版本", "Model") + '</span><span>' + (ui.modelsView === "video" ? T("分辨率 / 时长", "Res / Duration") : T("输出分辨率", "Resolution")) + '</span><span>' + T("计费方式", "Pricing") + '</span><span style="text-align:right">' + T("权重 / 对比", "Weights / Cmp") + '</span></div>';
      return (isTable
        ? '<div class="model-ledger is-media">' + mHead + mItems.map(mediaLedgerRow).join("") + '</div>'
        : chromaWrap(mItems.map(mediaModelCard).join(""), 3)) + compareTrayHtml();
    }
    var head = '<div class="ml-head"><span>' + T("模型版本", "Model") + '</span><span>' + T("上下文", "Context") + '</span><span>' + T("输入 / 输出 (1M)", "In / Out (1M)") + '</span><span style="text-align:right">' + T("权重 / 对比", "Weights / Cmp") + '</span></div>';
    var llmSrc = ui.modelsLatestOnly ? (lv.latestModels || []).map(resolveLatestTarget) : officialModels();
    var allVer = llmSrc.filter(function (m) {
      if (ui.modelsRegion !== "all" && m.region !== ui.modelsRegion) return false;
      if (ui.modelsOpen === "open" && !m.isOpenWeight) return false;
      if (ui.modelsOpen === "closed" && m.isOpenWeight) return false;
      if (ui.modelsVendor !== "all" && m.maker !== ui.modelsVendor && m.vendorKey !== ui.modelsVendor) return false;
      if (!q) return true;
      return [m.name, m.modelId, m.maker, m.desc, m.descZh || ""].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    if (ui.modelsSort === "newest") allVer.sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
    else if (ui.modelsSort === "context") allVer.sort(function (a, b) { return (Number(b.context) || 0) - (Number(a.context) || 0); });
    else if (ui.modelsSort === "price") allVer.sort(function (a, b) {
      var pa = a.inputPerM == null ? Infinity : Number(a.inputPerM), pb = b.inputPerM == null ? Infinity : Number(b.inputPerM);
      return pa - pb;
    });
    else if (ui.modelsSort === "aa") allVer.sort(function (a, b) {
      var sa = a.aaIntelligence == null ? -1 : Number(a.aaIntelligence), sb = b.aaIntelligence == null ? -1 : Number(b.aaIntelligence);
      return sb - sa;
    });
    var limit = ui.modelsLimit || 18, visibleVer = allVer.slice(0, limit), remain = allVer.length - visibleVer.length;
    var moreBtn = remain > 0 ? '<div class="ledger-more"><button type="button" class="btn btn-ghost btn-sm" data-more-models>' + T("加载更多", "Load more") + '（' + visibleVer.length + ' / ' + allVer.length + '）</button></div>' : "";
    if (!visibleVer.length) return '<div class="empty-line"><span>' + T("当前筛选下暂无模型版本。", "No matching models.") + '</span><button type="button" class="btn btn-ghost btn-sm" data-mreset>' + T("重置筛选", "Reset filters") + '</button></div>' + compareTrayHtml();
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
      var llmPool = ui.modelsLatestOnly ? (lv.latestModels || []).map(resolveLatestTarget) : officialModels();
      llmPool.forEach(function (m) { if (m && m.maker && vSet.indexOf(m.maker) === -1) vSet.push(m.maker); });
    }
    var isTable = ui.modelsDisplay === "table";
    var navTabs = '<div class="lb-tabs">' +
      '<button type="button" class="lb-tab' + (ui.modelsView === "llm" ? " active" : "") + '" data-mview="llm">' + T("语言模型", "LLMs") + ' (' + llmCnt + ')</button>' +
      '<button type="button" class="lb-tab' + (ui.modelsView === "image" ? " active" : "") + '" data-mview="image">' + T("生图模型", "Image") + ' (' + imgCnt + ')</button>' +
      '<button type="button" class="lb-tab' + (ui.modelsView === "video" ? " active" : "") + '" data-mview="video">' + T("视频模型", "Video") + ' (' + vidCnt + ')</button>' +
      '<span class="tab-sep" aria-hidden="true"></span>' +
      '<button type="button" class="lb-tab' + (isCmp ? " active" : "") + '" data-mview="compare">' + T("版本对比", "Compare") + '</button></div>';
    var latestBtn = (!isMediaTab && !isCmp)
      ? '<span class="eyebrow-sep" style="padding:0 4px">·</span><button type="button" class="tab' + (ui.modelsLatestOnly ? " active" : "") + '" data-mlatest>' + T("仅看近期", "Latest only") + '</button>'
      : '';
    var barHtml = isCmp
      ? '<div class="sub-bar"><div class="sub-bar-row">' + navTabs + '<span class="sub-meta-row">' + T("选择 2–3 个模型同屏对比", "Compare 2–3 models side by side") + '</span></div></div>'
      : '<div class="sub-bar">' +
        '<div class="sub-bar-row"><div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="modelsSearch" type="search" aria-label="' + T("搜索模型或厂商", "Search models or vendors") + '" value="' + esc(ui.modelsQuery) + '" placeholder="' + T("搜索模型或厂商...", "Search models or vendors...") + '" autocomplete="off"></div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' + navTabs +
        '<div class="mdisp-tabs" role="group" aria-label="' + T("显示方式", "Display") + '"><button type="button" class="mdisp-btn' + (isTable ? " active" : "") + '" data-mdisp="table">' + T("列表", "List") + '</button><button type="button" class="mdisp-btn' + (!isTable ? " active" : "") + '" data-mdisp="cards">' + T("网格", "Grid") + '</button></div></div></div>' +
        '<div class="sub-bar-row"><div class="tabs" style="margin:0">' +
          [["all", T("全部", "All")], ["国产", T("国产", "CN")], ["海外", T("海外", "Global")]].map(function (r) { return '<button type="button" class="tab' + (ui.modelsRegion === r[0] ? " active" : "") + '" data-mr="' + r[0] + '">' + r[1] + '</button>'; }).join("") +
          '<span class="eyebrow-sep" style="padding:0 4px">·</span>' +
          [["all", T("全部权重", "All Weights")], ["open", T("开源", "Open")], ["closed", T("闭源", "Closed")]].map(function (o) { return '<button type="button" class="tab' + (ui.modelsOpen === o[0] ? " active" : "") + '" data-mo="' + o[0] + '">' + o[1] + '</button>'; }).join("") +
          latestBtn +
        '</div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          (!isMediaTab && !isCmp ? '<select id="modelsSortSel" class="sub-select" aria-label="' + T("排序方式", "Sort by") + '">' +
            [["default", T("默认排序", "Default")], ["newest", T("最新发布", "Newest")], ["context", T("上下文最大", "Largest Context")], ["price", T("输入最低价", "Lowest Price")], ["aa", T("AA 智能分最高", "Highest AA")]].map(function (o) {
              return '<option value="' + o[0] + '"' + (ui.modelsSort === o[0] ? " selected" : "") + '>' + o[1] + '</option>';
            }).join("") + '</select>' : '') +
          '<select id="modelsVendorSel" class="sub-select" aria-label="' + T("筛选厂商", "Filter vendor") + '">' + vSet.map(function (v) { return '<option value="' + esc(v) + '"' + (ui.modelsVendor === v ? " selected" : "") + '>' + (v === "all" ? T("全部厂商", "All Vendors") : esc(VND(v))) + '</option>'; }).join("") + '</select></div></div></div>';
    app.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><h1>' + T("模型库", "Models") + '</h1><p>' + T("语言模型、生图与视频生成大模型版本、规格与定价", "Versions, specs & pricing across LLM, Image & Video models") + '</p></div>' +
      '<div class="sub-meta-row"><span class="mono-val" id="modelsSyncTime">OpenRouter · ' + fmtDateTime(lv.updatedAt) + '</span><button type="button" class="sub-sync-btn" data-sync-live>' + T("刷新", "Refresh") + '</button></div></header>' +
      barHtml + '<div id="modelsContent">' + modelsContentHtml() + '</div></div>';
  }
  function pluginRepoRow(t) {
    var pCls = t.price === "free" ? " free" : (t.price === "open" ? " open" : "");
    var mcpTag = t.mcpConfig ? '<span class="mcp-json-badge">MCP JSON</span>' : "";
    return '<a class="gh-repo-row" href="#/tool/' + esc(t.id) + '">' + logo(t, "sm") +
      '<div style="min-width:0"><div><span class="gh-repo-title">' + esc(t.name) + '</span><span class="gh-repo-maker">' + esc(VND(t.maker)) + '</span>' + mcpTag + '</div>' +
      '<p class="gh-repo-desc">' + DESC(t) + '</p>' +
      '<div class="gh-repo-meta"><span class="cc-chip' + pCls + '">' + esc(priceLabel(t.price)) + '</span><span>' + esc(REG(t.region)) + '</span><span>' + esc(catById(t.cat).name) + '</span></div></div>' +
      '<div class="gh-repo-right">' + T("详情 →", "Details →") + '</div></a>';
  }
  function ossCardHtml(r) {
    var catName = { engine: T("推理引擎", "Engine"), mcp: "MCP", plugin: T("插件", "Plugin"), agent: "Agent", app: T("开源应用", "App") };
    var repoName = String(r.fullName || "").split("/")[1] || r.fullName || "?";
    var av = '<span class="oss-mono-av" aria-hidden="true">' + esc(repoName.charAt(0).toUpperCase()) + '</span>';
    var rightStat = r.tier === "rising" && r.starsPerDay
      ? ('★ ' + fmtStars(r.stars) + '<em class="dc-rise">+' + r.starsPerDay + '/d</em>')
      : ('★ ' + fmtStars(r.stars));
    return '<a class="gh-repo-row" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + av +
      '<div style="min-width:0"><div><span class="gh-repo-title">' + esc(r.fullName) + '</span></div>' +
      '<p class="gh-repo-desc">' + (r.descZh && !(I18N && I18N.isEn()) ? esc(r.descZh) : TR(cleanText(r.desc, 130))) + '</p>' +
      '<div class="gh-repo-meta"><span>' + esc(catName[r.cat] || T("开源", "OSS")) + '</span><span>' + esc(r.language) + '</span><span>' + (r.tier === "rising" && r.createdAt ? fmtDate(r.createdAt) : fmtDate(r.pushedAt)) + '</span></div></div>' +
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
        return matchQ([t.name, t.maker, t.desc, t.cat].concat(t.features || []));
      });
      var pracOss = allOss.filter(function (r) {
        if (r.tier !== "practical" || isDuplicateOss(r, curatedRepos)) return false;
        if (ui.pluginCuratedTab !== "all" && ui.pluginCuratedTab === "mcp" && r.cat !== "mcp") return false;
        if (["browser", "coding", "client"].indexOf(ui.pluginCuratedTab) !== -1 && r.cat !== "plugin" && r.cat !== "app") return false;
        return matchQ([r.fullName, r.desc, r.descZh || "", r.language].concat(r.topics || []));
      }).sort(function (a, b) { return (b.stars || 0) - (a.stars || 0); });
      return '<section class="section" style="margin-top:0"><div class="section-head"><h2>' + T("精选工具与 MCP", "Curated Tools & MCP") + '<small>' + T(curated.length + ' 款', curated.length + ' items') + '</small></h2></div>' +
        (curated.length ? '<div class="gh-repo-list">' + curated.map(pluginRepoRow).join("") + '</div>' : '<div class="empty-line"><span>' + T("该分类下暂无匹配工具。", "No matching tools.") + '</span><button type="button" class="btn btn-ghost btn-sm" data-preset>' + T("重置筛选", "Reset filters") + '</button></div>') + '</section>' +
        (pracOss.length ? '<section class="section"><div class="section-head"><h2>' + T("活跃开源项目", "Active OSS Repos") + '<small>' + T(pracOss.length + ' 个', pracOss.length + ' repos') + '</small></h2></div><div class="gh-repo-list">' + pracOss.map(ossCardHtml).join("") + '</div></section>' : '');
    }
    var filtered = allOss.filter(function (r) {
      if (isDuplicateOss(r, curatedRepos)) return false;
      if (mode === "rising" && r.tier !== "rising") return false;
      if (mode === "flagship" && r.tier !== "flagship") return false;
      if (ui.ossFilter !== "all" && r.cat !== ui.ossFilter) return false;
      return matchQ([r.fullName, r.desc, r.descZh || "", r.language].concat(r.topics || []));
    }).sort(function (a, b) {
      if (mode === "rising") return (b.starsPerDay || 0) - (a.starsPerDay || 0);
      if (mode === "recent") return new Date(b.pushedAt || 0) - new Date(a.pushedAt || 0);
      return (b.stars || 0) - (a.stars || 0);
    });
    return filtered.length
      ? '<div class="gh-repo-list">' + filtered.map(ossCardHtml).join("") + '</div>'
      : '<div class="empty-line"><span>' + T("当前筛选下暂无对应项目。", "No matching repos.") + '</span><button type="button" class="btn btn-ghost btn-sm" data-preset>' + T("重置筛选", "Reset filters") + '</button></div>';
  }
  function renderPluginsPage() {
    var mode = ui.pluginMode || "practical", lv = getLive(), allOss = lv.ossProjects || [];
    var curatedRepos = { "cline/cline": true, "upstash/context7": true, "microsoft/playwright-mcp": true, "ollama/ollama": true, "langgenius/dify": true, "n8n-io/n8n": true, "open-webui/open-webui": true, "logancyang/obsidian-copilot": true, "pot-app/pot-desktop": true };
    TOOLS.forEach(function (t) { var m = String(t.url || "").match(/github\.com\/([^/?#]+\/[^/?#]+)/i); if (m) curatedRepos[m[1].toLowerCase()] = true; });
    var ossClean = allOss.filter(function (r) { return !isDuplicateOss(r, curatedRepos); });
    var pCnt = TOOLS.filter(function (t) { return PLUGIN_CATS.indexOf(t.cat) !== -1; }).length + ossClean.filter(function (r) { return r.tier === "practical"; }).length;
    var rCnt = ossClean.filter(function (r) { return r.tier === "rising"; }).length;
    var fCnt = ossClean.filter(function (r) { return r.tier === "flagship"; }).length;
    var modes = [["practical", T("实用精选", "Curated") + " (" + pCnt + ")"], ["rising", T("潜力新星", "Rising") + " (" + rCnt + ")"], ["flagship", T("高星开源", "Top Stars") + " (" + fCnt + ")"], ["recent", T("最近更新", "Recent") + " (" + ossClean.length + ")"]];
    var subTabs = mode === "practical"
      ? [["all", T("全部", "All")], ["mcp", "MCP"], ["coding", T("AI 编程", "AI Coding")], ["browser", T("浏览器插件", "Browser")], ["client", T("客户端", "Client")]].map(function (c) {
          return '<button type="button" class="tab' + (ui.pluginCuratedTab === c[0] ? " active" : "") + '" data-ptab="' + c[0] + '">' + c[1] + '</button>';
        }).join("")
      : [["all", T("全部", "All")], ["mcp", "MCP"], ["plugin", T("插件", "Plugin")], ["agent", "Agent"], ["engine", T("推理引擎", "Engine")], ["app", T("开源应用", "App")]].map(function (f) {
          return '<button type="button" class="tab' + (ui.ossFilter === f[0] ? " active" : "") + '" data-of="' + f[0] + '">' + f[1] + '</button>';
        }).join("");
    app.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><h1>' + T("插件开源", "Plugins & Open Source") + '</h1><p>' + T("实用插件、MCP 与高星开源项目", "Practical AI plugins, MCP servers & trending OSS repos") + '</p></div>' +
      '<div class="sub-meta-row"><span class="mono-val" id="pluginsSyncTime">GitHub · ' + fmtDateTime(lv.updatedAt) + '</span><button type="button" class="sub-sync-btn" data-sync-live>' + T("刷新", "Refresh") + '</button></div></header>' +
      '<div class="sub-bar">' +
        '<div class="sub-bar-row"><div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="pluginsSearch" type="search" aria-label="' + T("搜索插件或仓库", "Search plugins or repos") + '" value="' + esc(ui.pluginsQuery) + '" placeholder="' + T("搜索插件或仓库...", "Search plugins or repos...") + '" autocomplete="off"></div>' +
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
      [T("发布日期", "Released"), function (m) { return fmtDate(m.created); }],
      [T("上下文窗口", "Context"), function (m) { return fmtCtx(m.context); }],
      [T("最大输出", "Max Output"), function (m) { return m.maxOut ? fmtCtx(m.maxOut) : T("未公布", "N/A"); }],
      [T("输入/输出(1M)", "In/Out (1M)"), function (m) { return fmtPricePair(m); }],
      [T("开源权重", "Weights"), function (m) { return m.isOpenWeight ? T("开源权重", "Open") : T("闭源", "Closed"); }],
      [T("输入模态", "Input"), function (m) { return (m.modalities && m.modalities.length) ? m.modalities.join(" / ") : "text"; }],
      [T("AA 智能指数", "AA Intelligence"), function (m) { return m.aaIntelligence != null ? String(m.aaIntelligence) : T("未公布", "N/A"); }],
      [T("AA 编程代理", "AA Coding"), function (m) { return m.aaCoding != null ? String(m.aaCoding) : T("未公布", "N/A"); }]
    ] : [
      ["Model ID", function (m) { return m.modelId || ""; }],
      [T("地区 / 厂商", "Region / Vendor"), function (m) { return REG(m.region) + " · " + VND(m.maker); }],
      [T("发布日期", "Released"), function (m) { return fmtDate(m.created); }],
      [T("输出分辨率", "Resolution"), function (m) { return m.resolution || T("详见官网", "See official"); }],
      [ct === "video" ? T("单次时长", "Duration") : T("画幅支持", "Aspect Ratios"), function (m) { return m.duration || T("多画幅", "Multiple"); }],
      [ct === "video" ? T("原生音频", "Native Audio") : T("架构规模", "Architecture"), function (m) { return ct === "video" ? (m.nativeAudio ? T("支持原生音频", "Yes") : T("无声 / 需配音", "No")) : (m.arch || T("未公开", "Undisclosed")); }],
      [T("计费方式", "Pricing"), function (m) { return m.pricingText || T("详见官网", "See official"); }, true],
      [T("权重 / 许可", "Weights / License"), function (m) { return (m.isOpenWeight ? T("开源 · ", "Open · ") : T("闭源 · ", "Closed · ")) + (m.license || ""); }, true]
    ];
    return { type: ct, picked: picked, rows: rows };
  }
  function compareSheetHtml() {
    var cmpData = buildCompareData(), ct = cmpData.type, ms = comparePool(ct), picked = cmpData.picked;
    var typeSwitch = '<div class="lb-tabs" style="margin-right:8px">' + [["llm", T("语言模型", "LLMs")], ["image", T("生图模型", "Image")], ["video", T("视频模型", "Video")]].map(function (t) {
      return '<button type="button" class="lb-tab' + (ct === t[0] ? " active" : "") + '" data-cmptype="' + t[0] + '">' + t[1] + '</button>';
    }).join("") + '</div>';
    var opts = function (selId, allowEmpty) {
      return (allowEmpty ? '<option value="">' + T("— 不选 —", "— None —") + '</option>' : "") + ms.map(function (m) {
        return '<option value="' + esc(m.id) + '"' + (m.id === selId ? " selected" : "") + '>' + esc(VND(m.maker) + " · " + m.name) + '</option>';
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
      presets = [[["qwen-image", "seedream-4", "hunyuan-image-3"], T("国产三强", "Top CN")], [["openai-gpt-image", "google-nano-banana", "flux-2-dev"], T("海外旗舰", "Top Global")]];
    } else {
      presets = [[["kling-3-0", "seedance-2", "wan-2-2-t2v"], T("国产主流", "Top CN")], [["google-veo-3-1", "runway-gen-4-5", "pika-2-2"], T("海外主流", "Top Global")]];
    }
    var showAddCol = picked.length < 3;
    var bodyRows = cmpData.rows.map(function (r) {
      return "<tr><th>" + esc(r[0]) + "</th>" + picked.map(function (m) {
        var v = r[1](m);
        return "<td>" + (r[0] === "Model ID" ? ('<code>' + esc(v) + '</code>') : (r[2] ? TR(v) : esc(v))) + "</td>";
      }).join("") + (showAddCol ? '<td class="cmp-empty-col"></td>' : "") + "</tr>";
    }).join("") + "<tr><th>" + T("快捷操作", "Actions") + "</th>" + picked.map(function (m) {
      return '<td><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="' + esc(m.url) + '" target="_blank" rel="noopener noreferrer">' + T("官网 ↗", "Site ↗") + '</a><a class="btn btn-ghost btn-sm" href="#/tool/' + esc(m.id) + '">' + T("详情", "Details") + '</a></div></td>';
    }).join("") + (showAddCol ? '<td class="cmp-empty-col"></td>' : "") + "</tr>";
    return '<div class="cmp-head-bar"><div class="cmp-presets-inline">' + typeSwitch + presets.map(function (p) { return '<button type="button" class="tab" data-cmp-preset="' + esc(p[0].join(",")) + '">' + esc(p[1]) + '</button>'; }).join("") + '</div>' +
      '<div class="cmp-export-acts"><button type="button" class="btn btn-ghost btn-sm" data-cmp-share>' + T("复制对比链接", "Copy Link") + '</button><button type="button" class="btn btn-ghost btn-sm" data-cmp-export="md">' + T("复制 Markdown", "Copy Markdown") + '</button><button type="button" class="btn btn-ghost btn-sm" data-cmp-export="csv">' + T("导出 CSV", "Export CSV") + '</button></div></div>' +
      '<div class="cmp-scroll-hint">' + T("← 左右滑动查看全部对比列 →", "← Swipe horizontally to view all columns →") + '</div>' +
      '<div class="cmp-sheet"><div class="cmp-table-wrap"><table class="cmp-table"><thead><tr><th class="cmp-label-th">' + T("规格项", "Spec") + '</th>' + picked.map(function (m, idx) {
        return '<th><div class="cmp-col-head"><select class="cmp-col-sel" data-cmp-slot="' + idx + '" aria-label="' + T('选择对比模型 ', 'Select model ') + (idx + 1) + '">' + opts(m.id, idx === 2) + '</select><div class="cmp-model-meta">' + logo(m, "sm") + '<div><b>' + esc(m.name) + '</b><small>' + esc(VND(m.maker)) + '</small></div></div></div></th>';
      }).join("") + (showAddCol ? '<th><select class="cmp-col-sel" data-cmp-slot="2" aria-label="' + T('添加第 3 个对比模型', 'Add 3rd model') + '"><option value="">' + T("＋ 添加对比模型", "+ Add model") + '</option>' + ms.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(VND(m.maker) + " · " + m.name) + '</option>'; }).join("") + '</select></th>' : "") + '</tr></thead><tbody>' + bodyRows + '</tbody></table></div></div>';
  }
  function renderAds() {
    app.innerHTML = '<div class="wrap sub-page" style="padding-bottom:60px"><div class="crumb"><a href="#/">' + T("首页", "Home") + '</a> / ' + T("合作与联系", "Sponsor & Contact") + '</div><header class="sub-head"><div><h1>' + T("合作与联系", "Sponsor & Contact") + '</h1><p>' + T("赞助合作、数据勘误与收录推荐", "Sponsorship, data corrections & listings") + '</p></div></header><div class="panel"><p style="margin:0;line-height:1.7">' + T("联系邮箱：", "Email: ") + '<strong><a href="mailto:' + esc(cfg.ads.contact) + '" style="color:var(--brand)">' + esc(cfg.ads.contact) + '</a></strong>' + T("（注明仓库或模型 ID 可加快核对）", " (include repo or model ID for faster verification)") + '</p></div></div>';
  }
  function renderLegal() {
    var mail = esc(cfg.ads.contact);
    var isEn = I18N && I18N.isEn();
    if (isEn) {
      app.innerHTML = '<div class="wrap sub-page" style="padding-bottom:60px">' +
        '<div class="crumb"><a href="#/">Home</a> / Legal</div>' +
        '<header class="sub-head"><div><h1>Legal Notice & Community Rules</h1><p>Intellectual property, takedown channel, moderation governance, rate limits & disclaimer</p></div></header>' +
        '<div class="legal-stack">' +
          '<section class="panel legal-card"><h2>1. Intellectual Property & Sources</h2><p>Model specs and pricing are synced from OpenRouter public catalogs; open-source repos come from GitHub public APIs. For reference only — verify on official sites. All trademarks, logos, model weights, and video copyrights belong to their respective owners.</p><p>Tutorials Index and News Feed only link to official RSS feeds, GitHub org updates, and public original videos with brief summaries. <strong>No players are embedded, and no full articles or video files are stored or rehosted.</strong></p></section>' +
          '<section class="panel legal-card"><h2>2. Notice & Takedown (24h SLA)</h2><p>If you are a rights holder and wish to remove or delist any link or information, please email <strong><a href="mailto:' + mail + '" style="color:var(--brand)">' + mail + '</a></strong> with the source URL. Verified requests are processed within <strong>24 hours</strong>.</p></section>' +
          '<section class="panel legal-card"><h2>3. Community Rules & Governance</h2><p>Covers Chat, Detail Page Comments, and CN Models Ranking. Do not post cracks, bypass proxies, unauthorized/pirated API keys, illegal content, spam, or infringing material. Tutorial Index entries are manually curated (no anonymous public submissions).</p><p><strong>Author Rights:</strong> Comment authors may edit their own posts (marked <em>(edited)</em>) and delete their own messages, comments, or ratings via two-step confirmation.</p><p><strong>Admin Scope:</strong> Site administrators may pin helpful official notes (<em>Pinned</em>) and remove rule-violating content. Administrators cannot edit another user\'s comment text and never accept payment to delete negative reviews or boost rankings.</p><p><strong>Dual-Channel Reporting:</strong> Signed-in users can submit reports directly to the in-site Moderation Queue (handled within <strong>24 hours</strong>); guests and rights holders may copy the email template to <strong><a href="mailto:' + mail + '" style="color:var(--brand)">' + mail + '</a></strong> or open a GitHub Issue.</p></section>' +
          '<section class="panel legal-card"><h2>4. Advertising & Independence</h2><p>All sponsored slots are clearly labeled and strictly separated from model parameters, open-source rankings, and community ratings.</p></section>' +
          '<section class="panel legal-card"><h2>5. Privacy & Data</h2><p>Hosted on GitHub Pages with Supabase backend. OAuth (GitHub / Google) reads only your public display name and avatar. Guest nicknames stay in your local browser only. Email <strong><a href="mailto:' + mail + '" style="color:var(--brand)">' + mail + '</a></strong> to delete past posts or ratings.</p></section>' +
          '<section class="panel legal-card"><h2>6. Disclaimer</h2><p>All versions, context windows, pricing, and benchmarks are sourced publicly for engineering reference only and do not constitute procurement or SLA guarantees. Community posts and ratings reflect individual opinions.</p></section>' +
          '<section class="panel legal-card"><h2>7. Rate Limits, Anti-Spam & Transparent Ratings</h2><p><strong>Chat Plaza:</strong> 1,000 chars max, 2s send cooldown, 15s duplicate block.</p><p><strong>Detail Page Comments:</strong> 800 chars max, 2s post/edit cooldown, 15s duplicate block, supports likes, quote replies, author edits, and admin pins.</p><p><strong>Reports:</strong> Non-empty reason (2–300 chars) and 10s cooldown per user.</p><p><strong>CN Models Ranking:</strong> 1 active rating per user per model (editable & removable), up to 3 tags, 5 optional dimensions, 140-char note; under 5 votes displays a low-sample notice.</p><p><strong>Red-Line Filter:</strong> Enforced on both client and Postgres database constraints.</p></section>' +
          '<section class="panel legal-card"><h2>8. Sync Cadence & Auto-Translation</h2><p>GitHub Actions syncs model catalogs, open-source repos, and News Feed every 30 minutes (the browser refreshes silently every 5 minutes when visible). Machine translations preserve vendor, model, leader, and repo names as reading aids — verify exact wording on the original link.</p></section>' +
        '</div></div>';
      return;
    }
    app.innerHTML = '<div class="wrap sub-page" style="padding-bottom:60px">' +
      '<div class="crumb"><a href="#/">首页</a> / 版权与合规</div>' +
      '<header class="sub-head"><div><h1>版权声明与社区规则</h1><p>依据《著作权法》《信息网络传播权保护条例》《广告法》及平台治理规范制定</p></div></header>' +
      '<div class="legal-stack">' +
        '<section class="panel legal-card"><h2>1. 知识产权与版权声明</h2><p>本站模型参数与定价同步自 OpenRouter 公开目录，开源仓库信息取自 GitHub 公开 API，仅供参考，具体以各厂商官网为准。所有品牌名称、Logo、模型权重及视频著作权均归原厂商、原作者及原平台所有。</p><p>「教程索引」与「消息速递」栏目仅聚合公开官方 RSS、GitHub 发布记录及教程原站直达链接与标题简介，<strong>不嵌入播放器，不存储、不缓存、不转码、不转载任何视频或文章全文</strong>，点击均跳转原站支持创作者。</p></section>' +
        '<section class="panel legal-card"><h2>2. 权利人「通知-删除」快速通道（24 小时响应）</h2><p>依据《信息网络传播权保护条例》，如创作者、厂商或其他权利人不希望其作品或信息在本站被索引、嵌入外链，或认为本站存在侵权内容，请发送邮件至 <strong><a href="mailto:' + mail + '" style="color:var(--brand)">' + mail + '</a></strong>，随附原链接与简要权属说明。核实后我们将在 <strong>24 小时内</strong>断开外链并移除相关条目。</p></section>' +
        '<section class="panel legal-card"><h2>3. 社区行为规范与治理机制</h2><p>适用于「聊天广场」「详情页评论区」与「国模之光」三大互动区。严禁发布<strong>破解工具、翻墙代理、违规中转 API、盗版或黑产额度</strong>，以及违法违规、侵犯他人著作权/隐私权/名誉权、盗版搬运、虚假造谣或恶意引流内容。「教程索引」全部条目均由站长人工核验收录，不开放匿名自助添加外链。</p><p><strong>作者权限：</strong>评论作者可随时编辑本人评论（自动标注「已编辑」留痕），并可通过两步确认撤回本人消息、评论或评分。</p><p><strong>管理员边界：</strong>站长管理员仅可在详情页「置顶说明」及清理违规内容，<strong>数据库触发器禁止管理员篡改他人评论正文</strong>；本站严守中立，不接受付费删评、刷分或控榜。</p><p><strong>双通道举报：</strong>GitHub / Google 登录用户可点击「举报」一键提交至站内审核队列（核实后 <strong>24 小时内</strong>处置）；访客与权利人可复制模板邮件至 <strong><a href="mailto:' + mail + '" style="color:var(--brand)">' + mail + '</a></strong> 或提交 GitHub Issue。</p></section>' +
        '<section class="panel legal-card"><h2>4. 广告与推广隔离声明</h2><p>依据《广告法》与《互联网广告管理办法》，本站所有商业推广位均清晰标注「赞助 / 广告」，与模型参数、开源排序及用户评分严格隔离，不接受付费操控评分或榜单。</p></section>' +
        '<section class="panel legal-card"><h2>5. 隐私与数据保护</h2><p>本站托管于 GitHub Pages，互动后端基于 Supabase。通过 GitHub / Google OAuth 登录时，仅读取公开昵称与头像用于展示身份，不收集手机号、身份证号等敏感信息。访客昵称仅保存于本地浏览器。您可随时退出登录，或发送邮件至 <strong><a href="mailto:' + mail + '" style="color:var(--brand)">' + mail + '</a></strong> 申请删除历史记录。</p></section>' +
        '<section class="panel legal-card"><h2>6. 免责声明</h2><p>本站展示的模型版本号、上下文长度、API 定价与第三方基准指数均来源于公开渠道，仅供技术调研与选型参考，<strong>一切以各厂商官方最新文档及计费页面为准</strong>。</p><p>聊天发言、评论内容与多维评分均由用户自主发布，仅代表个人特定场景体验，<strong>不代表本站立场，也不构成企业采购或生产环境 SLA 依据</strong>。</p></section>' +
        '<section class="panel legal-card"><h2>7. 全站量化风控与透明评分规则</h2><p><strong>聊天广场：</strong>单条上限 1000 字，2 秒发言冷却，15 秒重复内容拦截。</p><p><strong>详情页评论区：</strong>单条上限 800 字，2 秒发布/编辑冷却，15 秒重复内容拦截；支持点赞、引用回复跳转、作者编辑留痕与管理员置顶说明。</p><p><strong>举报防刷：</strong>须填写至少 2 字原因（上限 300 字），同一账号 10 秒冷却。</p><p><strong>国模之光评分：</strong>每人每款模型限 1 条有效评分（可改可撤），最多 3 个标签、5 项可选维度、140 字短评；厂商榜为全部有效评分等权均值，不足 5 票自动标注「样本较少，仅供参考」。</p><p><strong>前后端双重拦截：</strong>红线违禁词同时在前端与 Postgres 数据库约束层强制阻断。</p></section>' +
        '<section class="panel legal-card"><h2>8. 数据同步与自动翻译说明</h2><p><strong>同步频率：</strong>云端 GitHub Actions 每 30 分钟自动同步模型目录、开源仓库与「消息速递」，前端在页面可见时每 5 分钟静默刷新最新快照。</p><p><strong>翻译边界：</strong>中英文互换模式下会对英文动态与简介执行保留厂商、模型、掌舵人与仓库名的自动翻译，仅作阅读辅助，精确表述请以原站链接为准。</p></section>' +
      '</div></div>';
  }
  function setNav(key) {
    document.body.classList.toggle("is-home", key === "home");
    document.querySelectorAll("#topNav a").forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-nav") === key); });
  }
  function setPageMeta(title, desc) {
    document.title = title ? (title + T(" · 模界 ModelHub", " · ModelHub")) : T("模界 · AI 大模型与插件导航社区", "ModelHub · AI Models & MCP Directory");
    var md = document.querySelector('meta[name="description"]');
    if (md && desc) md.setAttribute("content", desc);
  }
  function route() {
    var raw = location.hash || "#/", path = raw.replace(/^#/, ""), qIdx = path.indexOf("?"), qs = qIdx >= 0 ? path.slice(qIdx + 1) : "";
    if (/^#(access_token|error)=/.test(raw)) { setNav("home"); renderHome(); return; }
    if (qIdx >= 0) path = path.slice(0, qIdx);
    var segs = path.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
    window.scrollTo(0, 0);
    if (window.requestAnimationFrame) requestAnimationFrame(function () { window.scrollTo(0, 0); });
    if (!segs.length) { setNav("home"); setPageMeta("", T("围绕国内外主流 AI 大模型版本展开实测讨论、参数对比与 MCP 插件分享。", "Discuss, compare, and explore global & Chinese AI models and MCP plugins.")); renderHome(); return; }
    if (segs[0] === "chat") {
      var cq = new URLSearchParams(qs);
      setNav("chat"); setPageMeta(T("聊天广场", "Chat"), T("多频道 AI 大模型实时聊天广场，支持嵌入全部模型与插件卡片、引用回复与 GitHub/Google 登录。", "Real-time AI model chat with embeddable model & plugin cards."));
      if (window.CHAT_UI) window.CHAT_UI.render(app, { ch: cq.get("ch"), card: cq.get("card"), key: raw });
      return;
    }
    if (segs[0] === "cn-light") { var clq = new URLSearchParams(qs); setNav("cn-light"); setPageMeta(T("国模之光 · 用户口碑榜", "CN Models Ranking"), T("由真实用户对国产大模型厂商和具体在售版本进行 1–5 星评分与标签评价。", "Community multi-dimension ratings for Chinese AI models.")); if (window.CN_LIGHT_UI) window.CN_LIGHT_UI.render(app, { tab: clq.get("tab"), vendor: clq.get("vendor") }); return; }
    if (segs[0] === "cat" && segs[1]) { location.hash = segs[1].indexOf("llm") === 0 ? "#/models" : "#/plugins"; return; }
    var tsInp = document.getElementById("topSearchInput");
    if (tsInp && segs[0] !== "search" && document.activeElement !== tsInp) tsInp.value = "";
    if (segs[0] === "tool" && segs[1]) { setNav(""); var tid = safeDecode(segs[1]), tt = toolById(tid); setPageMeta(tt ? tt.name : T("详情", "Details"), tt ? (tt.modelId ? modelZhBrief(tt) : tt.desc) : T("模型与工具详情。", "Model & tool details.")); renderTool(tid); return; }
    if (segs[0] === "models" || segs[0] === "radar") {
      var mq = new URLSearchParams(qs), mvq = mq.get("view");
      if (mvq === "compare" || mvq === "image" || mvq === "video" || mvq === "llm") { ui.modelsView = mvq; ui.modelsLatestOnly = false; }
      else if (mvq === "latest") { ui.modelsView = "llm"; ui.modelsLatestOnly = true; }
      else if (ui.modelsView === "compare") ui.modelsView = "llm";
      setNav("models"); setPageMeta(T("模型库", "Models"), T("语言模型、生图与视频生成大模型三大分类版本、规格、定价与同屏对比。", "Specs, pricing & comparisons across LLM, Image & Video models.")); renderModelsPage(); return;
    }
    if (segs[0] === "plugins") {
      var pq = new URLSearchParams(qs), pmq = pq.get("mode");
      if (pmq === "practical" || pmq === "rising" || pmq === "flagship" || pmq === "recent") ui.pluginMode = pmq;
      setNav("plugins"); setPageMeta(T("插件开源", "Plugins & OSS"), T("高频实用 AI 插件、MCP JSON 一键配置、潜力新星与高星开源项目。", "Curated AI plugins, MCP configs & trending open-source repos.")); renderPluginsPage(); return;
    }
    if (segs[0] === "videos") {
      setNav("videos");
      setPageMeta(T("教程索引", "Tutorials Index"), T("国内外大模型实测、MCP 插件配置与本地部署原站教程链接索引，支持任意关键词自动直达。", "Curated AI tutorial links across Bilibili & YouTube."));
      if (window.VIDEO_UI && window.VIDEO_UI.renderPage) window.VIDEO_UI.renderPage(app);
      return;
    }
    if (segs[0] === "compare") {
      var cm = qs.match(/(?:^|&)ids=([^&]*)/);
      if (cm && cm[1]) {
        var arr = safeDecode(cm[1]).split(",").filter(Boolean).slice(0, 3);
        if (arr.length >= 1) {
          var firstObj = toolById(arr[0]);
          ui.compareType = (firstObj && firstObj.mediaType) ? firstObj.mediaType : "llm";
          ui.compareIds = arr;
        }
      }
      ui.modelsView = "compare"; setNav("models"); setPageMeta(T("版本对比 · 模型库", "Compare · Models"), T("同屏对比 2–3 个语言、生图或视频模型版本的规格、定价与特性。", "Side-by-side comparison of 2–3 AI models.")); renderModelsPage(); return;
    }
    if (segs[0] === "submit") { location.hash = "#/plugins"; return; }
    if (segs[0] === "forum" || segs[0] === "topic") { location.hash = "#/chat"; return; }
    if (segs[0] === "search") { var m = qs.match(/(?:^|&)q=([^&]*)/), sq = m ? safeDecode(m[1]) : ""; if (tsInp) tsInp.value = sq; setNav(""); setPageMeta(T("搜索：", "Search: ") + (sq || T("全部", "All")), T("搜索模型版本、动态、开源项目与教程。", "Search models, news, OSS repos & tutorials.")); renderSearch(sq); return; }
    if (segs[0] === "news") {
      var nq = new URLSearchParams(qs), nkq = nq.get("kind");
      if (nkq === "all" || nkq === "official" || nkq === "oss" || nkq === "leader") ui.newsKind = nkq;
      setNav(""); setPageMeta(T("消息速递", "News Feed"), T("实时聚合 OpenAI、Google、DeepSeek、Qwen、Kimi、智谱、MiniMax、混元等官方公告与开源发布动态。", "Live official blog RSS, GitHub org updates & AI release news.")); renderNewsPage(); return;
    }
    if (segs[0] === "admin") { setNav(""); setPageMeta(T("管理员审核台", "Moderation Console"), T("站长审核队列与内容管理。", "Site moderation queue.")); if (window.ADMIN_UI) window.ADMIN_UI.render(app); return; }
    if (segs[0] === "ads") { setNav(""); setPageMeta(T("合作与联系", "Sponsor & Contact"), T("赞助位、模型数据勘误与插件收录联系入口。", "Sponsorship, data corrections & listings.")); renderAds(); return; }
    if (segs[0] === "legal") { setNav(""); setPageMeta(T("版权声明与合规规范", "Legal & Rules"), T("模界 ModelHub 版权声明、侵权下架通道、社区规范与隐私说明。", "Copyright, takedown channel, rules & privacy notice.")); renderLegal(); return; }
    setNav("home"); setPageMeta("", T("围绕国内外主流 AI 大模型版本展开实时讨论、参数对比与插件索引。", "Discuss, compare, and explore global & Chinese AI models.")); renderHome();
  }
  var topSearchFormEl = document.getElementById("topSearchForm");
  if (topSearchFormEl) topSearchFormEl.addEventListener("submit", function (e) { e.preventDefault(); var tsEl = document.getElementById("topSearchInput"), v = tsEl ? tsEl.value.trim() : ""; if (v) location.hash = "#/search?q=" + encodeURIComponent(v); });
  var homeChatSending = false;
  document.addEventListener("submit", function (e) {
    if (e.target.id === "pageSearchForm") {
      e.preventDefault();
      var pv = (document.getElementById("pageSearchInput") || {}).value || "";
      location.hash = "#/search" + (pv.trim() ? "?q=" + encodeURIComponent(pv.trim()) : "");
      return;
    }
    if (e.target.id === "homeChatForm") {
      e.preventDefault();
      if (homeChatSending) return;
      var inp = document.getElementById("homeChatInput"), txt = inp ? inp.value.trim() : "";
      if (!txt) return;
      if (!window.AUTH_HUB || !window.AUTH_HUB.getUser()) {
        var amH = document.getElementById("authModal"); if (amH) { amH.classList.add("open"); amH.setAttribute("aria-hidden", "false"); }
        toast(T("请先登录或输入昵称再发言", "Please sign in before posting"));
        return;
      }
      homeChatSending = true;
      var btnH = e.target.querySelector('button[type="submit"]');
      if (btnH) btnH.disabled = true;
      window.AUTH_HUB.sendMessage(ui.homeChatCh, { content: txt }).then(function (res) {
        homeChatSending = false;
        if (btnH) btnH.disabled = false;
        if (res && res.ok) {
          var curInp = document.getElementById("homeChatInput"); if (curInp) curInp.value = "";
          var feed = document.getElementById("homeLiveFeed");
          if (feed) { feed.outerHTML = homeLiveFeedHtml(); if (window.RB_FX) window.RB_FX.refresh(); var st = document.getElementById("homeFeedStream"); if (st) st.scrollTop = st.scrollHeight; }
        } else toast(T("发送失败：", "Send failed: ") + ((res && res.error && res.error.message) || T("请稍后重试", "Please retry")));
      }, function () {
        homeChatSending = false;
        if (btnH) btnH.disabled = false;
        toast(T("网络异常，请稍后重试", "Network error, please retry"));
      });
      return;
    }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "homeModelFilter") { ui.homeModelFilter = e.target.value; var hb = document.getElementById("homeModelTableBody"); if (hb) hb.innerHTML = homeModelRowsHtml(); return; }
    if (e.target.id === "modelsSearch") { ui.modelsQuery = e.target.value; ui.modelsLimit = 18; var mc = document.getElementById("modelsContent"); if (mc) mc.innerHTML = modelsContentHtml(); }
    if (e.target.id === "pluginsSearch") { ui.pluginsQuery = e.target.value; var pc = document.getElementById("pluginsContent"); if (pc) pc.innerHTML = pluginsContentHtml(); }
    if (e.target.id === "newsSearch") { ui.newsQuery = e.target.value; var nc = document.getElementById("newsContent"); if (nc) nc.innerHTML = newsItemsHtml(); }
    if (e.target.id === "fbSubject" || e.target.id === "fbBody") syncFeedbackLinks();
  });
  document.addEventListener("change", function (e) {
    if (e.target.id === "modelsVendorSel") { ui.modelsVendor = e.target.value; ui.modelsLimit = 18; var mcV = document.getElementById("modelsContent"); if (mcV) mcV.innerHTML = modelsContentHtml(); return; }
    if (e.target.id === "modelsSortSel") { ui.modelsSort = e.target.value; ui.modelsLimit = 18; var mcS = document.getElementById("modelsContent"); if (mcS) mcS.innerHTML = modelsContentHtml(); return; }
    if (e.target.hasAttribute && e.target.hasAttribute("data-cmp-slot")) {
      var idx = Number(e.target.getAttribute("data-cmp-slot")), v = e.target.value;
      if (idx === 2 && !v) ui.compareIds = ui.compareIds.slice(0, 2);
      else if (v) {
        var dupIdx = ui.compareIds.indexOf(v);
        if (dupIdx !== -1 && dupIdx !== idx) {
          var prevVal = ui.compareIds[idx];
          ui.compareIds[idx] = v;
          if (prevVal) ui.compareIds[dupIdx] = prevVal; else ui.compareIds.splice(dupIdx, 1);
        } else ui.compareIds[idx] = v;
      }
      var mcC = document.getElementById("modelsContent"); if (mcC) mcC.innerHTML = modelsContentHtml();
    }
  });
  document.addEventListener("click", function (e) {
    var slBtn = e.target.closest("[data-set-lang]"); if (slBtn && window.MJ_I18N) { window.MJ_I18N.setLang(slBtn.getAttribute("data-set-lang")); return; }
    var sl = e.target.closest("[data-sync-live]"); if (sl && window.LIVE_SYNC) { toast(T("正在同步 OpenRouter 模型与 GitHub 开源...", "Syncing OpenRouter & GitHub...")); window.LIVE_SYNC.refresh(true).then(function () { toast(T("数据已同步", "Data synced")); }); return; }
    var sn = e.target.closest("[data-sync-news]"); if (sn) { refreshNewsFeed(true); return; }
    var hmt = e.target.closest("[data-hmtab]"); if (hmt) { ui.homeModelTab = hmt.getAttribute("data-hmtab"); document.querySelectorAll("[data-hmtab]").forEach(function (x) { x.classList.toggle("active", x === hmt); }); var hb2 = document.getElementById("homeModelTableBody"); if (hb2) { hb2.classList.toggle("is-media", ui.homeModelTab === "image" || ui.homeModelTab === "video"); hb2.innerHTML = homeModelRowsHtml(); } return; }
    var hmr = e.target.closest("[data-hmreg]"); if (hmr) { ui.homeModelRegion = hmr.getAttribute("data-hmreg"); document.querySelectorAll("[data-hmreg]").forEach(function (x) { x.classList.toggle("active", x === hmr); }); var hbR = document.getElementById("homeModelTableBody"); if (hbR) hbR.innerHTML = homeModelRowsHtml(); return; }
    var nk = e.target.closest("[data-nkind]"); if (nk) { ui.newsKind = nk.getAttribute("data-nkind"); if (window.history && history.replaceState) history.replaceState(null, "", "#/news?kind=" + encodeURIComponent(ui.newsKind)); renderNewsPage(); return; }
    if (e.target.closest("[data-nreset]")) { ui.newsKind = "all"; ui.newsReleaseOnly = false; ui.newsQuery = ""; if (window.history && history.replaceState) history.replaceState(null, "", "#/news"); renderNewsPage(); return; }
    if (e.target.closest("[data-hmclear]")) { ui.homeModelFilter = ""; ui.homeModelRegion = "all"; var hfI = document.getElementById("homeModelFilter"); if (hfI) hfI.value = ""; document.querySelectorAll("[data-hmreg]").forEach(function (x) { x.classList.toggle("active", x.getAttribute("data-hmreg") === "all"); }); var hbC = document.getElementById("homeModelTableBody"); if (hbC) hbC.innerHTML = homeModelRowsHtml(); return; }
    var scBtn = e.target.closest("[data-scroll-sec]"); if (scBtn) { var secEl = document.getElementById(scBtn.getAttribute("data-scroll-sec")); if (secEl) secEl.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    var nr = e.target.closest("[data-nrel]"); if (nr) { ui.newsReleaseOnly = !ui.newsReleaseOnly; renderNewsPage(); return; }
    var mlBtn = e.target.closest("[data-mlatest]"); if (mlBtn) { ui.modelsLatestOnly = !ui.modelsLatestOnly; ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var hch = e.target.closest("[data-hchat-ch]"); if (hch) { ui.homeChatCh = hch.getAttribute("data-hchat-ch"); var hfEl = document.getElementById("homeLiveFeed"); if (hfEl) { hfEl.outerHTML = homeLiveFeedHtml(); if (window.RB_FX) window.RB_FX.refresh(); } return; }
    var mmBtn = e.target.closest("[data-more-models]"); if (mmBtn) { ui.modelsLimit = (ui.modelsLimit || 18) + 18; var mc2 = document.getElementById("modelsContent"); if (mc2) mc2.innerHTML = modelsContentHtml(); return; }
    var mvw = e.target.closest("[data-mview]"); if (mvw) { ui.modelsView = mvw.getAttribute("data-mview"); ui.modelsVendor = "all"; ui.modelsLimit = 18; if (window.history && history.replaceState) history.replaceState(null, "", "#/models?view=" + encodeURIComponent(ui.modelsView)); renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    if (e.target.closest("[data-mreset]")) { ui.modelsQuery = ""; ui.modelsRegion = "all"; ui.modelsOpen = "all"; ui.modelsVendor = "all"; ui.modelsSort = "default"; ui.modelsLatestOnly = false; ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var mds = e.target.closest("[data-mdisp]"); if (mds) { ui.modelsDisplay = mds.getAttribute("data-mdisp"); renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var mr = e.target.closest("[data-mr]"); if (mr) { ui.modelsRegion = mr.getAttribute("data-mr"); ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var mo = e.target.closest("[data-mo]"); if (mo) { ui.modelsOpen = mo.getAttribute("data-mo"); ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var pmode = e.target.closest("[data-pmode]"); if (pmode) { ui.pluginMode = pmode.getAttribute("data-pmode"); ui.pluginCuratedTab = "all"; ui.ossFilter = "all"; if (window.history && history.replaceState) history.replaceState(null, "", "#/plugins?mode=" + encodeURIComponent(ui.pluginMode)); renderPluginsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    if (e.target.closest("[data-preset]")) { ui.pluginsQuery = ""; ui.pluginCuratedTab = "all"; ui.ossFilter = "all"; renderPluginsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var ptab = e.target.closest("[data-ptab]"); if (ptab) { ui.pluginCuratedTab = ptab.getAttribute("data-ptab"); renderPluginsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var oflt = e.target.closest("[data-of]"); if (oflt) { ui.ossFilter = oflt.getAttribute("data-of"); renderPluginsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
    var mTab = e.target.closest("[data-mcp-tab]"); if (mTab) { ui.mcpTab = mTab.getAttribute("data-mcp-tab"); var tm = location.hash.match(/^#\/tool\/([^/?]+)/); if (tm) renderTool(safeDecode(tm[1])); return; }
    var ctBtn = e.target.closest("[data-copy-text]"); if (ctBtn) { copyText(ctBtn.getAttribute("data-copy-text") || "", T("已复制到剪贴板", "Copied to clipboard")); return; }
    var cmBtn = e.target.closest("[data-copy-mcp]"); if (cmBtn) { var mt = toolById(cmBtn.getAttribute("data-copy-mcp")); if (mt && mt.mcpConfig) copyText(JSON.stringify(mt.mcpConfig, null, 2), T("MCP JSON 已复制", "MCP JSON copied")); return; }
    var cpBtn = e.target.closest("[data-cmp-preset]"); if (cpBtn) { ui.compareIds = cpBtn.getAttribute("data-cmp-preset").split(","); var mcP = document.getElementById("modelsContent"); if (mcP) mcP.innerHTML = modelsContentHtml(); return; }
    var cmpt = e.target.closest("[data-cmptype]"); if (cmpt) { ui.compareType = cmpt.getAttribute("data-cmptype"); ui.compareIds = ui.compareType === "llm" ? defaultCompareIds() : defaultMediaCompareIds(ui.compareType); var mcTy = document.getElementById("modelsContent"); if (mcTy) mcTy.innerHTML = modelsContentHtml(); return; }
    var fbOpen = e.target.closest("[data-open-feedback]"); if (fbOpen) {
      openFeedbackModal({ title: fbOpen.getAttribute("data-fb-title"), subject: fbOpen.getAttribute("data-fb-subj"), body: fbOpen.getAttribute("data-fb-body") });
      return;
    }
    if (e.target.closest("[data-fb-close]")) { activeReportMeta = null; var fmC = document.getElementById("feedbackModal"); if (fmC) { fmC.classList.remove("open"); fmC.setAttribute("aria-hidden", "true"); } return; }
    if (e.target.closest("[data-fb-queue]") && activeReportMeta && window.AUTH_HUB && window.AUTH_HUB.submitReport) {
      var qb = document.getElementById("fbQueueBtn"); if (qb) qb.disabled = true;
      var rText = ((document.getElementById("fbBody") || {}).value || "").slice(0, 280);
      window.AUTH_HUB.submitReport({ kind: activeReportMeta.kind, targetId: activeReportMeta.targetId, itemId: activeReportMeta.itemId, snippet: activeReportMeta.snippet, reason: rText }).then(function (r) {
        if (qb) qb.disabled = false;
        if (r && r.ok) {
          activeReportMeta = null;
          var fmQ = document.getElementById("feedbackModal"); if (fmQ) { fmQ.classList.remove("open"); fmQ.setAttribute("aria-hidden", "true"); }
          toast(T("已提交到站内审核队列，感谢反馈", "Submitted to moderation queue"));
        } else toast((r && r.error && r.error.message) || T("提交失败，请重试", "Submit failed"));
      });
      return;
    }
    if (e.target.closest("[data-fb-copy]")) {
      var contactMail = (cfg.ads && cfg.ads.contact) || "haoranc372@gmail.com";
      var fbTxt = "收件邮箱：" + contactMail + "\n主题：" + ((document.getElementById("fbSubject") || {}).value || "") + "\n\n" + ((document.getElementById("fbBody") || {}).value || "");
      copyText(fbTxt, T("已复制反馈内容与邮箱", "Copied feedback & email"));
      return;
    }
    var ctgl = e.target.closest("[data-cmp-toggle]");
    if (ctgl) {
      e.preventDefault(); e.stopPropagation();
      var cid = ctgl.getAttribute("data-cmp-toggle"), cKind = ctgl.getAttribute("data-cmp-kind") || "llm";
      if (cKind !== ui.compareType) { ui.compareType = cKind; ui.compareIds = [cid]; toast(T("已切换到" + (cKind === "video" ? "视频模型" : (cKind === "image" ? "生图模型" : "语言模型")) + "对比", "Switched to " + cKind + " comparison")); }
      else {
        var cIdx = ui.compareIds.indexOf(cid);
        if (cIdx !== -1) ui.compareIds.splice(cIdx, 1);
        else if (ui.compareIds.length < 3) ui.compareIds.push(cid);
        else { toast(T("最多同时对比 3 个模型", "Up to 3 models max")); return; }
      }
      var mcT = document.getElementById("modelsContent"); if (mcT) mcT.innerHTML = modelsContentHtml();
      var hbT = document.getElementById("homeModelTableBody"); if (hbT) hbT.innerHTML = homeModelRowsHtml();
      return;
    }
    if (e.target.closest("[data-cmp-clear]")) { ui.compareIds = []; var mcCl = document.getElementById("modelsContent"); if (mcCl) mcCl.innerHTML = modelsContentHtml(); var hbCl = document.getElementById("homeModelTableBody"); if (hbCl) hbCl.innerHTML = homeModelRowsHtml(); return; }
    if (e.target.closest("[data-cmp-share]")) {
      var shareIds = buildCompareData().picked.map(function (m) { return m.id; }).join(",");
      var shareUrl = location.origin + location.pathname + "#/compare?ids=" + encodeURIComponent(shareIds);
      copyText(shareUrl, T("已复制对比链接", "Comparison link copied")); return;
    }
    var cexp = e.target.closest("[data-cmp-export]");
    if (cexp) {
      var mode = cexp.getAttribute("data-cmp-export"), cd = buildCompareData();
      if (mode === "md") {
        var hdr = "| " + T("规格项", "Spec") + " | " + cd.picked.map(function (m) { return m.name; }).join(" | ") + " |";
        var sep = "| --- | " + cd.picked.map(function () { return "---"; }).join(" | ") + " |";
        var body = cd.rows.map(function (r) { return "| " + r[0] + " | " + cd.picked.map(function (m) { return String(r[1](m)).replace(/\|/g, "\\|"); }).join(" | ") + " |"; }).join("\n");
        copyText(hdr + "\n" + sep + "\n" + body, T("已复制 Markdown 对比表", "Copied Markdown table"));
      } else {
        var qCsv = function (s) { return '"' + String(s == null ? "" : s).replace(/"/g, '""') + '"'; };
        var csv = "\uFEFF" + [qCsv(T("规格项", "Spec"))].concat(cd.picked.map(function (m) { return qCsv(m.name); })).join(",") + "\n" +
          cd.rows.map(function (r) { return [qCsv(r[0])].concat(cd.picked.map(function (m) { return qCsv(r[1](m)); })).join(","); }).join("\n");
        var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }), url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = "modelhub-compare.csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        toast(T("已导出 modelhub-compare.csv", "Exported modelhub-compare.csv"));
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
    if (e.target.closest("[data-auth-logout]") && window.AUTH_HUB) { window.AUTH_HUB.logout().then(function () { toast(T("已退出登录", "Signed out")); }); return; }
    var oa = e.target.closest("[data-oauth]"); if (oa && window.AUTH_HUB) {
      var prov = oa.getAttribute("data-oauth");
      toast(T("正在跳转到 " + (prov === "google" ? "Google" : "GitHub") + " 登录授权页...", "Redirecting to " + (prov === "google" ? "Google" : "GitHub") + "..."));
      window.AUTH_HUB.loginOAuth(prov).then(function (r) {
        if (!r || r.ok) return;
        if (r.reason === "sdk_load_failed") toast(T("登录组件加载失败，请按 Ctrl+F5 强制刷新页面", "Auth SDK failed to load. Press Ctrl+F5."));
        else if (r.reason === "need_config") toast(T("登录服务暂不可用，请稍后重试", "Auth service unavailable."));
        else toast(T("登录启动失败：", "Login failed: ") + ((r.error && r.error.message) || T("请稍后重试", "Please retry")));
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
      btn.setAttribute("data-i18n", "nav.login");
      btn.classList.remove("is-in"); btn.innerHTML = T("登录", "Sign in");
      if (menu) { menu.innerHTML = ""; closeAcctMenu(); }
      return;
    }
    var provTxt = u.provider === "github" ? "GitHub" : (u.provider === "google" ? "Google" : T("访客", "Guest"));
    var provLong = u.provider === "github" ? T("GitHub 已认证", "GitHub Verified") : (u.provider === "google" ? T("Google 已认证", "Google Verified") : T("本地体验账号", "Local Guest"));
    var subInfo = u.email || (u.handle ? ("@" + u.handle) : T("本地浏览器保存", "Saved locally"));
    var msgCnt = 0;
    (window.AUTH_HUB.getChannels() || []).forEach(function (c) {
      msgCnt += (window.AUTH_HUB.getMessages(c.id) || []).filter(function (m) { return m.userId === u.id; }).length;
    });
    var rateCnt = (window.AUTH_HUB.getRatings() || []).filter(function (r) { return r.userId === u.id; }).length;
    btn.removeAttribute("data-open-auth"); btn.removeAttribute("data-i18n"); btn.setAttribute("data-toggle-acct", "");
    btn.classList.add("is-in");
    btn.innerHTML = '<span class="acct-pill-av">' + userAvatarHtml(u, 22) + '<i class="acct-dot"></i></span><span class="acct-pill-name">' + esc(u.name) + '</span><span class="acct-pill-prov">' + provTxt + '</span><span class="acct-caret">▾</span>';
    var isAdm = !!(window.AUTH_HUB.isAdmin && window.AUTH_HUB.isAdmin());
    var adminBadge = isAdm ? ' <span class="cmt-pin-badge">' + T("管理员", "Admin") + '</span>' : "";
    var adminItem = isAdm ? '<a class="acct-item" href="#/admin">' + T("审核管理台", "Moderation Console") + '</a>' : "";
    if (menu) {
      menu.innerHTML = '<div class="acct-head">' + userAvatarHtml(u, 44) + '<div class="acct-meta"><b>' + esc(u.name) + '</b><small>' + esc(subInfo) + '</small><span class="prov-pill ' + esc(u.provider) + '">' + provLong + '</span>' + adminBadge + '</div></div>' +
        '<div class="acct-stats"><div><b>' + msgCnt + '</b><span>' + T("聊天发言", "Messages") + '</span></div><div><b>' + rateCnt + '</b><span>' + T("国模评分", "Ratings") + '</span></div></div>' +
        '<div class="acct-actions">' + adminItem +
          '<a class="acct-item" href="#/chat">' + T("进入实时聊天广场", "Open Chat") + '</a>' +
          '<a class="acct-item" href="#/cn-light">' + T("前往「国模之光」评分", "Rate CN Models") + '</a>' +
          '<button type="button" class="acct-item" data-open-auth>' + T("切换登录方式 / 账号", "Switch account") + '</button>' +
          '<button type="button" class="acct-item danger" data-auth-logout>' + T("退出登录", "Sign out") + '</button>' +
        '</div>';
    }
  }
  document.addEventListener("submit", function (e) {
    if (e.target.id === "guestLoginForm" && window.AUTH_HUB) {
      e.preventDefault(); var gnEl = document.getElementById("guestNameInput"), nm = gnEl ? gnEl.value.trim() : ""; if (!nm) return;
      window.AUTH_HUB.loginGuest(nm).then(function () {
        var am = document.getElementById("authModal"); if (am) { am.classList.remove("open"); am.setAttribute("aria-hidden", "true"); }
        toast(T("已以「" + nm + "」身份登录（本地体验模式）", "Signed in as \"" + nm + "\" (local guest)"));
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
    if (!cb) return;
    var oldInp = document.getElementById("homeChatInput");
    var draft = oldInp ? oldInp.value : "", focused = document.activeElement === oldInp;
    var s0 = (oldInp && oldInp.selectionStart != null) ? oldInp.selectionStart : null;
    var s1 = (oldInp && oldInp.selectionEnd != null) ? oldInp.selectionEnd : null;
    cb.outerHTML = homeLiveFeedHtml();
    var newInp = document.getElementById("homeChatInput");
    if (newInp && draft) newInp.value = draft;
    if (newInp && focused) { newInp.focus(); if (s0 != null && s1 != null) { try { newInp.setSelectionRange(s0, s1); } catch (e) {} } }
    if (window.RB_FX) window.RB_FX.refresh();
  });
  window.addEventListener("mj:ratings-updated", function () {
    var raw = location.hash || "#/";
    if (raw === "#/" || raw === "#" || raw === "") {
      var dr = document.getElementById("homeDiscussRail");
      if (dr) dr.innerHTML = homeCnSnapshotHtml();
    }
  });
  window.addEventListener("mj:live-updated", function () {
    var lvNow = getLive(), raw = location.hash || "#/";
    var hst = document.getElementById("homeSyncTime"); if (hst) hst.textContent = (lvNow.status === "live" ? T("实时 ", "Live ") : T("快照 ", "Snapshot ")) + fmtDateTime(lvNow.updatedAt);
    var mst = document.getElementById("modelsSyncTime"); if (mst) mst.textContent = "OpenRouter · " + fmtDateTime(lvNow.updatedAt);
    var pst = document.getElementById("pluginsSyncTime"); if (pst) pst.textContent = "GitHub · " + fmtDateTime(lvNow.updatedAt);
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
        if (nt) nt.textContent = T("最近同步 ", "Synced ") + fmtDateTime(nf.updatedAt) + " · " + T((nf.sourcesCount || 0) + " 个源", (nf.sourcesCount || 0) + " sources");
      }
      if (manual) toast(T("动态已刷新", "Feed refreshed"));
    };
    s.onerror = function () {
      newsRefreshing = false;
      if (manual) toast(T("刷新失败，请稍后重试", "Refresh failed, please retry"));
    };
    document.head.appendChild(s);
  }
  window.addEventListener("mj:lang-changed", function () { syncAuthNav(); route(); observeReveals(); });
  window.addEventListener("hashchange", function () { route(); setTimeout(observeReveals, 30); });
  setInterval(function () { if (document.visibilityState === "visible") refreshNewsFeed(false); }, 5 * 60 * 1000);
  if (I18N && I18N.applyStaticDom) I18N.applyStaticDom();
  initMotion(); route(); observeReveals();
})();
