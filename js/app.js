(function () {
  var cfg = window.SITE_CONFIG, TOOLS = window.TOOLS || [];
  var KEY_POSTS = "mj_posts_v4", KEY_LIKES = "mj_likes_v4", KEY_USER_TOOLS = "mj_user_tools_v1";
  var app = document.getElementById("app");
  var posts = load(KEY_POSTS, window.INITIAL_POSTS || []);
  (function mergeSeedPosts() {
    var seeds = window.INITIAL_POSTS || [], seen = {}, added = false;
    posts.forEach(function (p) { seen[p.id] = true; });
    seeds.forEach(function (s) { if (!seen[s.id]) { posts.push(JSON.parse(JSON.stringify(s))); added = true; } });
    if (added) { posts.sort(function (a, b) { return b.createdAt - a.createdAt; }); save(); }
  })();
  var likes = load(KEY_LIKES, {});
  var userTools = load(KEY_USER_TOOLS, []);
  var ui = {
    catFilter: "all", catVendor: "all", node: "all", forumSort: "latest",
    homeTopicModel: "all", homeTopicNode: "all", homeTopicSort: "latest", homeTopicLimit: 12,
    homeChatCh: "general", homeModelTab: "all", homeModelFilter: "",
    modelsQuery: "", modelsRegion: "all", modelsVendor: "all", modelsOpen: "all", modelsView: "all", modelsDisplay: "table", modelsLimit: 18,
    pluginsQuery: "", pluginCuratedTab: "all", pluginMode: "practical", ossFilter: "all", ossSort: "practical",
    mcpTab: "cursor", homeCat: "overview", homeFilter: "all", compareIds: [], lastSubmitted: null
  };

  function load(k, fb) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : JSON.parse(JSON.stringify(fb)); } catch (e) { return JSON.parse(JSON.stringify(fb)); } }
  function save() { try { localStorage.setItem(KEY_POSTS, JSON.stringify(posts)); localStorage.setItem(KEY_LIKES, JSON.stringify(likes)); localStorage.setItem(KEY_USER_TOOLS, JSON.stringify(userTools)); } catch (e) {} }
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
  function allTools() { return officialModels().concat(TOOLS).concat(userTools); }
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
    var lm = (getLive().latestModels || []);
    for (var i = 0; i < lm.length; i++) { var rec = latestModelToRecord(lm[i]); if (rec.id === id) return rec; }
    return null;
  }
  function catById(id) { return cfg.categories.find(function (c) { return c.id === id; }) || { name: "其他", id: id }; }
  function nodeName(id) { var n = cfg.nodes.find(function (x) { return x.id === id; }); return n ? n.name : "综合"; }
  function postsOfTool(t) {
    if (!t) return [];
    var keys = [t.id, t.vendorKey, t.modelId].filter(Boolean);
    var vAlias = { "z-ai": "zhipu", "bytedance-seed": "doubao", "moonshotai": "kimi", "openai": "chatgpt", "anthropic": "claude", "google": "gemini", "tencent": "yuanbao", "minimax": "hailuo", "baidu": "yiyan", "stepfun": "yuewen", "meta-llama": "llama", "mistralai": "mistral", "x-ai": "grok" };
    if (t.vendorKey && vAlias[t.vendorKey]) keys.push(vAlias[t.vendorKey]);
    return posts.filter(function (p) { return (p.tools || []).some(function (k) { return keys.indexOf(k) !== -1; }); });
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
  function toolCard(t) {
    if (t.modelId) {
      var ow = t.isOpenWeight ? '<span class="chip open">开源权重</span>' : "";
      var pf = (t.inputPerM === 0 && t.outputPerM === 0) ? '<span class="chip free">免费 ($0)</span>' : ('<span class="chip mono-val">' + esc(fmtPricePair(t)) + '/M</span>');
      return '<a class="tool-card" href="#/tool/' + esc(t.id) + '">' +
        '<div class="tool-top">' + logo(t) + '<div style="min-width:0;flex:1"><h3 class="tool-name">' + esc(t.name) + '</h3><div class="tool-maker">' + esc(t.maker) + '</div><div class="model-ver-id">' + esc(t.modelId) + '</div></div></div>' +
        '<p class="tool-desc">' + esc(modelZhBrief(t)) + '</p>' +
        '<div class="tool-foot"><span class="chip mono-val">' + esc(fmtCtx(t.context)) + '</span>' + pf + ow + '<span class="card-arrow">→</span></div></a>';
    }
    var n = postsOfTool(t).length;
    return '<a class="tool-card" href="#/tool/' + esc(t.id) + '">' +
      '<div class="tool-top">' + logo(t) + '<div style="min-width:0;flex:1"><h3 class="tool-name">' + esc(t.name) + '</h3><div class="tool-maker">' + esc(t.maker) + '</div></div></div>' +
      '<p class="tool-desc">' + esc(t.desc) + '</p>' +
      '<div class="tool-foot">' + priceChip(t.price) + '<span class="chip">' + esc(t.region) + '</span>' + (n ? '<span class="discuss" title="共 ' + n + ' 条社区讨论">' + icon(I_CHAT, 13) + ' ' + n + ' 条</span>' : '<span class="card-arrow">→</span>') + '</div></a>';
  }
  function adGridCard() {
    var a = cfg.ads.gridCard; if (!cfg.ads.enabled || !a || !a.enabled) return "";
    return '<a class="tool-card ad-tool" href="' + esc(a.url) + '"><span class="ad-label">赞助</span>' +
      '<div class="tool-top"><span class="logo-tile fallback" style="background:' + esc(a.logoBg) + '">' + esc(a.logoText) + '</span><div><h3 class="tool-name">' + esc(a.name) + '</h3><div class="tool-maker">合作推广位</div></div></div>' +
      '<p class="tool-desc">' + esc(a.desc) + '</p><div class="tool-foot"><span class="chip">推广</span></div></a>';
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
  function topicRow(p, rich) {
    var rc = (p.replies || []).length, last = rc ? p.replies[rc - 1] : null;
    var toolsHtml = (p.tools || []).slice(0, 3).map(function (id) { return '<span class="node">' + esc(id) + '</span>'; }).join(" ");
    var srcTag = /^t\d{1,2}$/.test(p.id) ? '<span class="source-pill">编辑整理</span>' : '<span class="source-pill">社区帖</span>';
    var exc = rich ? '<p class="topic-excerpt">' + esc(String(p.body || "").replace(/\s+/g, " ")) + '</p>' : "";
    var timeTxt = '<span>' + ago(p.createdAt) + '</span>' + (last ? '<span>· 最新回复 ' + ago(last.t) + '</span>' : '');
    return '<a class="topic' + (rich ? " topic-rich" : "") + '" href="#/topic/' + esc(p.id) + '">' +
      '<span class="avatar" style="background:' + colorOf(p.author) + '" aria-hidden="true">' + esc((p.author || "匿").charAt(0)) + '</span>' +
      '<div class="topic-main"><h3 class="topic-title">' + esc(p.title) + '</h3>' + exc +
      '<div class="topic-meta"><span class="node">' + esc(nodeName(p.node)) + '</span> ' + srcTag + (toolsHtml ? ' ' + toolsHtml : '') + ' <span>' + esc(p.author) + '</span> <span>·</span> ' + timeTxt + ' <span>· ' + (p.likes || 0) + ' 赞</span></div></div>' +
      '<span class="reply-count' + (rc >= 2 ? " hot" : "") + '" title="共 ' + rc + ' 条回复">' + rc + ' 回复</span></a>';
  }

  function filterToolItem(t, flt) {
    if (flt === "all") return true;
    if (flt === "国产" || flt === "海外") return t.region === flt;
    if (flt === "open") return t.modelId ? !!t.isOpenWeight : t.price === "open";
    if (flt === "free") return t.modelId ? (t.inputPerM === 0 && t.outputPerM === 0) : t.price === "free";
    return true;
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
  function homeCatalogHtml() {
    var list = allTools().filter(function (t) { return filterToolItem(t, ui.homeFilter); });
    if (ui.homeCat !== "overview") {
      var c = catById(ui.homeCat);
      var items = list.filter(function (t) { return t.cat === ui.homeCat; });
      return '<section class="section"><div class="section-head"><h2>' + esc(c.name) + '<small>' + items.length + (c.id.indexOf("llm") === 0 ? " 个官方版本" : " 款工具") + '</small></h2><a href="#/cat/' + c.id + '">按厂商浏览全部 →</a></div>' +
        (items.length ? '<div class="grid">' + items.map(toolCard).join("") + '</div>' : '<div class="panel empty">当前筛选条件下暂无条目，试试切换其他标签。</div>') + '</section>';
    }
    var banners = (cfg.ads.enabled && cfg.ads.homeBanners && cfg.ads.homeBanners.length) ? '<div class="ad-banners">' + cfg.ads.homeBanners.map(adBanner).join("") + '</div>' : "";
    var out = ['<div class="group-divider">官方大模型版本与开发工具</div>'];
    cfg.categories.forEach(function (c, idx) {
      var items = list.filter(function (t) { return t.cat === c.id; });
      if (idx === 4) { out.push(banners); out.push('<div class="group-divider">多模态创作与效率插件</div>'); }
      if (!items.length) return;
      var gc = cfg.ads.gridCard;
      var hasGridAd = idx === 0 && ui.homeFilter === "all" && cfg.ads.enabled && gc && gc.enabled;
      var pool = c.id.indexOf("llm") === 0 ? pickDistinctVendors(items, hasGridAd ? 3 : 4) : items.slice(0, hasGridAd ? 3 : 4);
      var cards = pool.map(toolCard);
      if (hasGridAd) cards.splice(Math.min(Math.max((gc.position || 4) - 1, 0), cards.length), 0, adGridCard());
      out.push('<section class="section" id="sec-' + c.id + '"><div class="section-head"><h2>' + esc(c.name) + '<small>' + items.length + (c.id.indexOf("llm") === 0 ? " 个官方版本" : " 款") + '</small></h2><a href="#/cat/' + c.id + '">查看全部 ' + items.length + ' ' + (c.id.indexOf("llm") === 0 ? "个版本" : "款") + ' →</a></div><div class="grid">' + cards.join("") + '</div></section>');
    });
    return out.join("");
  }
  function homeLiveStripHtml() {
    var lv = getLive(), mList = (lv.latestModels || []).slice(0, 5), oList = (lv.ossProjects || []).slice(0, 5);
    return '<div class="section-head" style="align-items:center;flex-wrap:wrap;gap:10px"><h2>实时动态<small>OpenRouter 官方模型目录与 GitHub 高星开源项目</small></h2>' +
      '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">' + liveBadgeHtml() + '<a href="#/radar">查看全部 →</a></div></div>' +
      '<div class="live-split"><div class="live-card-panel"><div class="section-head" style="margin-bottom:6px"><h2 style="font-size:15px">最新官方模型发布</h2><a href="#/radar">更多 →</a></div><div class="live-mini-list">' +
      mList.map(function (m) {
        var price = m.inputPerM === 0 && m.outputPerM === 0 ? "免费" : (m.inputPerM != null ? "$" + m.inputPerM + "/M" : "未公布");
        return '<a class="live-mini-item" href="#/radar"><div class="live-mini-left"><b>' + esc(m.name) + '</b><small>' + esc(m.vendor) + ' · ' + fmtCtx(m.context) + ' · ' + fmtDate(m.created) + '</small></div><div class="live-mini-right"><strong>' + price + '</strong><span>' + esc(m.id.split("/")[0]) + '</span></div></a>';
      }).join("") + '</div></div><div class="live-card-panel"><div class="section-head" style="margin-bottom:6px"><h2 style="font-size:15px">高星 AI 开源项目</h2><a href="#/radar">更多 →</a></div><div class="live-mini-list">' +
      oList.map(function (r) {
        return '<a class="live-mini-item" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer"><div class="live-mini-left"><b>' + esc(r.fullName) + '</b><small>' + esc(r.desc) + '</small></div><div class="live-mini-right"><strong style="color:var(--amber)">★ ' + fmtStars(r.stars) + '</strong><span>' + esc(r.language) + '</span></div></a>';
      }).join("") + '</div></div></div>';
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
    }).join("") : '<div class="hf-empty"><p>这个频道还没有新发言。</p><p class="hf-empty-sub">直接发一条今天测过的模型体验，或去 <a href="#/chat?ch=' + esc(cur.id) + '">完整聊天室</a> 附带模型与插件卡片。</p></div>';
    var ph = u ? "客观分享你的模型实测或提问，请遵守社区规范..." : "输入内容发言（遵守社区规范，发送前可一键登录）";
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
    var tab = ui.homeModelTab || "all", q = (ui.homeModelFilter || "").trim().toLowerCase();
    var pool = officialModels().filter(function (m) {
      if (tab === "cn" && m.region !== "国产") return false;
      if (tab === "global" && m.region !== "海外") return false;
      if (tab === "open" && !m.isOpenWeight) return false;
      if (!q) return true;
      return [m.name, m.modelId, m.maker].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var list = (tab === "all" && !q) ? pickDistinctVendors(pool, 14) : pool.slice(0, 14);
    var head = '<div class="ml-head"><span>模型版本</span><span>上下文</span><span>输入 / 输出 (1M)</span><span style="text-align:right">权重</span></div>';
    return head + (list.length ? list.map(modelLedgerRow).join("") : '<div class="empty-line" style="border:0;border-radius:0">没有匹配的模型版本。</div>');
  }
  function homeModelTableHtml() {
    var tabs = [["all", "全部"], ["cn", "国产"], ["global", "海外"], ["open", "开源"]];
    return '<section class="gh-box">' +
      '<div class="gh-box-head"><div class="gh-tabs">' + tabs.map(function (t) {
        return '<button type="button" class="gh-tab' + (ui.homeModelTab === t[0] ? " active" : "") + '" data-hmtab="' + t[0] + '">' + t[1] + '</button>';
      }).join("") + '</div><input id="homeModelFilter" class="gh-filter-input" type="search" value="' + esc(ui.homeModelFilter || "") + '" placeholder="筛选模型或厂商..." autocomplete="off"></div>' +
      '<div class="model-ledger" id="homeModelTableBody">' + homeModelRowsHtml() + '</div>' +
      '<div class="gh-box-foot"><span>目录来源：OpenRouter · ' + officialModels().length + ' 个在售版本</span><a href="#/models">查看全部 →</a></div></section>';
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
        return '<a class="gh-cn-row" href="#/cn-light"><div class="gh-cn-l"><img src="' + esc(v.logo) + '" alt="" width="20" height="20"><b>' + esc(v.maker) + '</b></div>' +
          '<span class="gh-cn-r">' + (v.avg ? (v.avg + '/5 (' + v.cnt + ')') : (v.vers + ' 版本')) + '</span></a>';
      }).join("") +
      '<div class="gh-box-foot"><span>' + rs.length + ' 条真实评分</span><a href="#/submit">提交工具</a></div></section>' + sponsor;
  }
  function homeDiscussionsHtml() {
    var modelTags = [["all", "全部模型"], ["deepseek", "DeepSeek"], ["openai", "OpenAI / GPT"], ["anthropic", "Claude"], ["google", "Gemini"], ["qwen", "通义千问"], ["moonshotai", "Kimi"], ["mcp", "MCP 与插件"]];
    var aliases = { openai: ["openai", "chatgpt"], anthropic: ["anthropic", "claude"], google: ["google", "gemini"], moonshotai: ["moonshotai", "kimi"], mcp: ["mcp", "context7", "playwright", "immersive", "sider", "cursor", "trae", "claudecode"] };
    var filtered = posts.filter(function (p) {
      if (ui.homeTopicNode !== "all" && p.node !== ui.homeTopicNode) return false;
      if (ui.homeTopicModel === "all") return true;
      var want = aliases[ui.homeTopicModel] || [ui.homeTopicModel];
      return (p.tools || []).some(function (t) { return want.indexOf(t) !== -1; });
    }).slice().sort(function (a, b) {
      return ui.homeTopicSort === "hot" ? (((b.likes || 0) + (b.replies || []).length * 3) - ((a.likes || 0) + (a.replies || []).length * 3)) : (b.createdAt - a.createdAt);
    });
    var visible = filtered.slice(0, ui.homeTopicLimit || 12);
    var remain = filtered.length - visible.length;
    var rows = visible.map(function (p, i) {
      var html = topicRow(p, true);
      if (i === 2 && cfg.ads.enabled && cfg.ads.homeBanners && cfg.ads.homeBanners[0]) {
        html += '<div class="discuss-ad-row">' + adBanner(cfg.ads.homeBanners[0]) + '</div>';
      }
      return html;
    });
    var moreBtn = remain > 0 ? '<div style="margin-top:14px;text-align:center"><button type="button" class="btn btn-ghost" data-more-topics>展开更多讨论（还有 ' + remain + ' 篇）</button></div>' : "";
    if (!posts.length) return homeModelTableHtml();
    return homeModelTableHtml() + '<div class="discuss-toolbar" style="margin-top:24px">' +
      '<div class="discuss-bar-top"><h2>社区长帖<small>' + filtered.length + ' 篇</small></h2>' +
        '<div style="display:flex;gap:8px;align-items:center"><div class="lb-tabs">' +
          '<button type="button" class="lb-tab' + (ui.homeTopicSort === "latest" ? " active" : "") + '" data-hsort="latest">最新</button>' +
          '<button type="button" class="lb-tab' + (ui.homeTopicSort === "hot" ? " active" : "") + '" data-hsort="hot">热议</button></div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-open-post>发起讨论</button></div></div>' +
      '<div class="cat-pills">' + modelTags.map(function (m) {
        return '<button type="button" class="cat-pill' + (ui.homeTopicModel === m[0] ? " active" : "") + '" data-hmodel="' + m[0] + '">' + m[1] + '</button>';
      }).join("") + '</div>' +
      '<div class="tabs" style="margin-bottom:0">' + cfg.nodes.map(function (n) {
        return '<button type="button" class="tab' + (ui.homeTopicNode === n.id ? " active" : "") + '" data-hnode="' + n.id + '">' + esc(n.name) + '</button>';
      }).join("") + '</div></div>' +
      (rows.length ? '<div class="topic-list">' + rows.join("") + '</div>' + moreBtn : '<div class="empty-line"><span>当前筛选下暂无对应讨论。</span></div>');
  }
  function homeRailHtml() {
    return homeLiveFeedHtml() + homeCnSnapshotHtml();
  }
  function renderHome() {
    var list = allTools(), offCount = officialModels().length, mcpCount = list.filter(function (t) { return t.cat === "mcp"; }).length;
    var realBanners = (cfg.ads.enabled && cfg.ads.homeBanners) ? cfg.ads.homeBanners.filter(function (a) { return a.image || a.html; }) : [];
    var banners = realBanners.length ? '<div class="ad-banners">' + realBanners.map(adBanner).join("") + '</div>' : "";
    var tickerModels = pickDistinctVendors(officialModels(), 10);
    var tickerHtml = tickerModels.map(function (m) {
      var pr = (m.inputPerM === 0 && m.outputPerM === 0) ? "免费" : (m.inputPerM != null ? "$" + m.inputPerM + "/M" : "未公布");
      return '<a class="ticker-pill" href="#/tool/' + esc(m.id) + '"><i class="ticker-dot"></i><b>' + esc(m.name) + '</b><span>' + fmtCtx(m.context) + '</span><span>' + pr + '</span></a>';
    }).join("");
    // 3-tier inclined 3D solar-system orbits around the Sun core (all ry > sun radius 62.4 in 520 viewBox)
    var tiers = [
      { rx: 128, ry: 66, tilt: -18, backOp: 0.24, frontOp: 0.50 },
      { rx: 178, ry: 90, tilt: -8, backOp: 0.20, frontOp: 0.44 },
      { rx: 226, ry: 114, tilt: 4, backOp: 0.16, frontOp: 0.38 }
    ];
    var backPaths = "", frontPaths = "";
    tiers.forEach(function (tr) {
      var tf = ' transform="rotate(' + tr.tilt + ' 260 260)"';
      var bD = "M " + (260 - tr.rx) + " 260 A " + tr.rx + " " + tr.ry + " 0 0 1 " + (260 + tr.rx) + " 260";
      var fD = "M " + (260 - tr.rx) + " 260 A " + tr.rx + " " + tr.ry + " 0 0 0 " + (260 + tr.rx) + " 260";
      backPaths += '<path d="' + bD + '"' + tf + ' stroke="rgba(226,232,240,' + tr.backOp + ')" stroke-width="0.9" stroke-dasharray="2 5"/>';
      frontPaths += '<path d="' + fD + '"' + tf + ' stroke="url(#orreryFrontGrad)" stroke-width="1.15" opacity="' + (tr.frontOp * 1.9).toFixed(2) + '"/>';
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
    var nexusDefault = '<div class="nexus-default"><span class="nexus-monogram">模</span><span class="nexus-title">MODELHUB</span><span class="nexus-meta"><i class="live-dot"></i>' + offCount + ' 在售版本</span></div>';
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
    var lvNow = getLive(), lm5 = (lvNow.latestModels || []).slice(0, 5);
    var liveBoxHtml = '<div class="wb-live-box"><div class="wb-live-head"><span>近期收录 · OpenRouter 公开目录</span><a href="#/models">全部 ' + offCount + ' →</a></div>' +
      lm5.map(function (m) {
        var tgt = resolveLatestTarget(m);
        var pr = (m.inputPerM === 0 && m.outputPerM === 0) ? "免费" : (m.inputPerM != null ? ("$" + m.inputPerM + "/M") : "—");
        return '<a class="wb-live-row" href="#/tool/' + esc(tgt.id) + '">' +
          (tgt.logo ? '<img class="wb-lr-logo" src="' + esc(tgt.logo) + '" alt="" width="18" height="18">' : '<span class="wb-lr-logo"></span>') +
          '<span class="wb-lr-name"><b>' + esc(m.name) + '</b><small>' + esc(m.id) + '</small></span>' +
          '<span class="wb-lr-cell">' + fmtCtx(m.context) + '</span>' +
          '<span class="wb-lr-cell wb-lr-price">' + pr + '</span>' +
          '<span class="wb-lr-cell">' + fmtDate(m.created) + '</span></a>';
      }).join("") + '</div>';
    app.innerHTML =
      '<div class="hero-band" id="heroBand"><canvas id="rbHeroCanvas" class="rb-hero-canvas" aria-hidden="true"></canvas><canvas id="rbHeroFgCanvas" class="rb-hero-fg-canvas" aria-hidden="true"></canvas><div class="wrap">' +
        '<section class="hero-split">' +
        '<div class="wb-hero-left">' +
          '<div class="wb-head"><div class="wb-repo-id">模界<span class="wb-slash">/</span>模型索引<span class="wb-tag">实时同步</span></div>' +
            '<div class="wb-sync-meta"><span>快照 ' + fmtDateTime(lvNow.updatedAt) + '</span><button type="button" class="wb-sync-btn" data-sync-live>刷新</button></div></div>' +
          '<div class="wb-bar">' +
            '<form class="wb-search" id="heroSearchForm" role="search"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
              '<input id="heroSearchInput" type="search" aria-label="搜索模型、插件或讨论" placeholder="搜索模型 ID、名称或工具... (/)" autocomplete="off"></form>' +
            '<div class="wb-quick-links"><a class="wb-qlink primary" href="#/chat">聊天广场</a><a class="wb-qlink" href="#/cn-light">国模之光</a><a class="wb-qlink" href="#/models">模型目录</a><a class="wb-qlink" href="#/compare">版本对比</a></div></div>' +
          liveBoxHtml + '</div>' +
        '<div class="hero-visual">' + orbitStageHtml + '<div class="orrery-legend"><span><i class="ol-dot cn"></i>国产模型</span><span><i class="ol-dot gl"></i>海外模型</span><span>悬停轨道暂停预览</span></div></div></section></div></div>' +
      '<div class="wrap">' +
        '<div class="gh-home-grid"><main id="homeDiscussMain">' + homeDiscussionsHtml() + '</main><aside class="gh-side-stack" id="homeDiscussRail">' + homeRailHtml() + '</aside></div>' +
        banners + '</div>';
  }
  function sideNav(activeId) {
    var list = allTools();
    return '<aside class="side-nav"><div class="side-title">分类目录</div>' + cfg.categories.map(function (c) {
      var cnt = list.filter(function (t) { return t.cat === c.id; }).length;
      return '<a href="#/cat/' + c.id + '" class="' + (activeId === c.id ? "active" : "") + '"><span class="side-ico">' + icon(c.icon, 16) + '</span><span>' + esc(c.name) + '</span><span class="side-count">' + cnt + '</span></a>';
    }).join("") + '<a href="#/compare" style="margin-top:8px;border-top:1px solid var(--line);padding-top:12px"><span class="side-ico">' + icon("M4 19h16M7 15V9M12 15V5M17 15v-4", 16) + '</span><span>模型对比</span></a>' +
      '<a href="#/forum"><span class="side-ico">' + icon(I_CHAT, 16) + '</span><span>讨论区</span><span class="side-count">' + posts.length + '</span></a></aside>';
  }
  function renderCat(catId) {
    var c = catById(catId), isLlm = catId.indexOf("llm") === 0;
    var all = allTools().filter(function (t) { return t.cat === catId; });
    var vendors = [];
    if (isLlm) {
      var vm = {};
      all.forEach(function (t) { if (!vm[t.vendorKey]) { vm[t.vendorKey] = { k: t.vendorKey, name: t.maker, n: 0 }; vendors.push(vm[t.vendorKey]); } vm[t.vendorKey].n++; });
    }
    var list = all.filter(function (t) {
      if (isLlm && ui.catVendor !== "all" && t.vendorKey !== ui.catVendor) return false;
      return filterToolItem(t, ui.catFilter);
    });
    var vTabs = isLlm ? '<div class="tabs"><button type="button" class="tab' + (ui.catVendor === "all" ? " active" : "") + '" data-cat-vendor="all">全部厂商 (' + all.length + ')</button>' +
      vendors.map(function (v) { return '<button type="button" class="tab' + (ui.catVendor === v.k ? " active" : "") + '" data-cat-vendor="' + esc(v.k) + '">' + esc(v.name) + ' (' + v.n + ')</button>'; }).join("") + '</div>' : "";
    var flts = isLlm ? [["all", "全部"], ["open", "开源权重"], ["free", "免费"]] : [["all", "全部"], ["国产", "国产"], ["海外", "海外"], ["free", "免费"], ["open", "开源"]];
    app.innerHTML = '<div class="wrap"><div class="with-side" style="padding-top:28px">' + sideNav(catId) + '<div>' +
      '<div class="crumb"><a href="#/">首页</a> / ' + esc(c.name) + '</div>' +
      '<div class="section-head" style="align-items:flex-end;flex-wrap:wrap;gap:12px"><div class="page-head" style="padding:4px 0 0"><h1>' + esc(c.name) + '</h1><p>' + (isLlm ? '数据直接取自 OpenRouter 官方模型接口，展示各厂商旗下具体模型版本。' : '共收录 ' + all.length + ' 款工具，点击卡片查看详情与配置。') + '</p></div>' + (isLlm ? liveBadgeHtml() : "") + '</div>' +
      vTabs + '<div class="tabs">' + flts.map(function (f) { return '<button type="button" class="tab' + (ui.catFilter === f[0] ? " active" : "") + '" data-cat-filter="' + f[0] + '">' + f[1] + '</button>'; }).join("") + '</div>' +
      (list.length ? '<div class="grid">' + list.map(toolCard).join("") + '</div>' : '<div class="panel empty">当前筛选条件下暂无条目。</div>') + '</div></div></div>';
  }
  function renderSearch(q) {
    var kw = (q || "").trim().toLowerCase(), list = allTools();
    var hitTools = kw ? list.filter(function (t) { return [t.name, t.modelId || "", t.maker, t.desc, t.region, catById(t.cat).name].concat(t.features || []).join(" ").toLowerCase().indexOf(kw) !== -1; }) : list;
    var hitPosts = kw ? posts.filter(function (p) { return [p.title, p.body, p.author].join(" ").toLowerCase().indexOf(kw) !== -1; }) : [];
    app.innerHTML = '<div class="wrap"><div class="page-head"><div class="crumb"><a href="#/">首页</a> / 搜索结果</div><h1>搜索：' + esc(q || "全部") + '</h1><p>找到 ' + hitTools.length + ' 个匹配模型/工具、' + hitPosts.length + ' 篇讨论。</p></div>' +
      '<section class="section"><div class="section-head"><h2>匹配模型与工具<small>' + hitTools.length + '</small></h2></div>' + (hitTools.length ? '<div class="grid">' + hitTools.map(toolCard).join("") + '</div>' : '<div class="panel empty">没有匹配的结果。</div>') + '</section>' +
      '<section class="section"><div class="section-head"><h2>相关讨论<small>' + hitPosts.length + '</small></h2></div>' + (hitPosts.length ? '<div class="topic-list">' + hitPosts.map(topicRow).join("") + '</div>' : '<div class="panel empty">没有匹配的讨论。</div>') + '</section></div>';
  }

  function modelDossierHtml(t) {
    var specs = window.MODEL_SPECS || { vendors: {}, models: {} };
    var vSpec = (specs.vendors && specs.vendors[t.vendorKey]) || {};
    var mSpec = (specs.models && specs.models[t.modelId]) || {};
    var chipTxt = mSpec.chip || vSpec.chip || "官方未公开披露具体训练芯片与卡数";
    var chipStatus = mSpec.chip ? "公开披露" : (vSpec.chipStatus || "未公开");
    var chipBadgeCls = chipStatus === "公开披露" ? "open" : (chipStatus === "部分披露" ? "paid" : "");
    var chipNote = vSpec.chipNote || "未查到该单版本训练硬件型号、卡数或训练时长的官方披露。";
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
    return '<div class="panel dossier-panel"><h2>完整技术档案<span class="source-pill" style="margin-left:8px;vertical-align:middle">真实公开数据</span></h2>' +
      '<p class="official-note">以下参数取自 OpenRouter 实时接口与厂商公开技术报告/基础设施披露；未公开细节均如实标注，绝不猜测或虚构。</p>' +
      '<div class="dossier-pos"><span>产品定位与适用场景</span><p>' + esc(posTxt) + '</p></div>' +
      '<div class="dossier-grid">' +
        '<div class="dossier-item"><span>训练芯片 / 算力底座 <em class="chip ' + chipBadgeCls + '" style="margin-left:6px">' + esc(chipStatus) + '</em></span><b>' + esc(chipTxt) + '</b><small>' + esc(chipNote) + '</small></div>' +
        '<div class="dossier-item"><span>模型架构与参数规模</span><b>' + esc(archTxt) + '</b><small>协议：' + esc(licTxt) + '</small></div>' +
        '<div class="dossier-item"><span>模态方向 / 分词器</span><b>' + esc(modDir) + '</b><small>Tokenizer：' + esc(t.tokenizer || "未公布") + '</small></div>' +
        '<div class="dossier-item"><span>知识截止 / 内容审核</span><b>' + esc(t.knowledgeCutoff || "官方未公布") + '</b><small>OpenRouter 审核过滤：' + (t.isModerated === true ? "开启" : (t.isModerated === false ? "关闭" : "未注明")) + '</small></div>' +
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
      '<div class="dossier-head"><h2 style="margin:0">本地部署与教学指南</h2><span class="deploy-tier ' + tier.tone + '">' + esc(tier.badge) + '</span></div>' +
      '<p class="official-note" style="margin:6px 0 12px"><b>显存/内存估算：</b>' + esc(tier.vram) + ' · ' + esc(tier.fit) + '</p>' +
      '<div class="deploy-grid">' +
        '<div class="deploy-card"><h3>1. Ollama（命令行最快）</h3><p>装好 Ollama 后可尝试直接拉取 GGUF 权重（若官方仓库无现成 GGUF，点下方去 Ollama 搜索社区量化版）。</p><div class="deploy-cmd"><code>' + esc(ollamaCmd) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(ollamaCmd) + '">复制</button></div><a class="deploy-mini-link" href="' + ollamaUrl + '" target="_blank" rel="noopener noreferrer">在 Ollama 搜索该模型 ↗</a></div>' +
        '<div class="deploy-card"><h3>2. LM Studio（图形化零命令行）</h3><p>打开 LM Studio → 搜索模型名 → 优先选 <b>Q4_K_M</b> 量化版，一键下载并自动匹配显卡/苹果芯片。</p><div class="deploy-cmd"><code>' + esc(kw) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(kw) + '">复制搜索词</button></div><a class="deploy-mini-link" href="https://lmstudio.ai" target="_blank" rel="noopener noreferrer">下载 LM Studio 官网 ↗</a></div>' +
        '<div class="deploy-card"><h3>3. 国内镜像与 vLLM 进阶</h3><p>国内下载权重建议走魔搭社区（ModelScope）高速源；Linux 多卡服务器可使用 vLLM 启动 OpenAI 兼容服务。</p><div class="deploy-cmd"><code>' + esc(vllmCmd) + '</code><button type="button" class="copy-chip" data-copy-text="' + esc(vllmCmd) + '">复制</button></div><div class="deploy-inline-links"><a href="' + msUrl + '" target="_blank" rel="noopener noreferrer">魔搭镜像 ↗</a><a href="' + esc(hfUrl) + '" target="_blank" rel="noopener noreferrer">Hugging Face ↗</a></div></div>' +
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
    var c = catById(t.cat), isLlm = !!t.modelId, relPosts = postsOfTool(t);
    var mcpHtml = "";
    if (t.mcpConfig) {
      var jsonStr = JSON.stringify(t.mcpConfig, null, 2), pathLabel = ui.mcpTab === "claude" ? "claude_desktop_config.json" : ".cursor/mcp.json";
      mcpHtml = '<div class="panel"><div class="mcp-head"><h2 style="margin:0">一键接入配置（MCP JSON）</h2><div class="lb-tabs"><button type="button" class="lb-tab' + (ui.mcpTab === "cursor" ? " active" : "") + '" data-mcp-tab="cursor">Cursor</button><button type="button" class="lb-tab' + (ui.mcpTab === "claude" ? " active" : "") + '" data-mcp-tab="claude">Claude Desktop</button></div></div>' +
        '<p class="mcp-path">粘贴到 <code>' + pathLabel + '</code> 的配置中即可启用（若含 <code>&lt;YOUR_...&gt;</code> 请替换为你的密钥）。</p>' +
        '<div class="code-box"><div class="code-bar"><span>' + pathLabel + '</span><button type="button" class="copy-chip" data-copy-mcp="' + esc(t.id) + '">复制 JSON</button></div><pre class="code-pre">' + esc(jsonStr) + '</pre></div></div>';
    }
    var mainBlocks = "", sideList = [];
    if (isLlm) {
      var sibs = officialModels().filter(function (x) { return x.vendorKey === t.vendorKey; });
      sideList = officialModels().filter(function (x) { return x.vendorKey !== t.vendorKey && x.cat === t.cat; });
      var otherSample = pickDistinctVendors(sideList, 5);
      var cmpTarget = otherSample[0] ? otherSample[0].id : "";
      var cmpUrl = "#/compare?ids=" + encodeURIComponent(cmpTarget ? (t.id + "," + cmpTarget) : t.id);
      var aaHtml = (t.aaIntelligence != null || t.aaCoding != null)
        ? '<div class="facts" style="grid-template-columns:repeat(2,1fr)"><div><span>Artificial Analysis 智能指数（第三方基准）</span><b>' + (t.aaIntelligence != null ? t.aaIntelligence : "未公布") + '</b></div><div><span>Artificial Analysis 编程代理指数（第三方基准）</span><b>' + (t.aaCoding != null ? t.aaCoding : "未公布") + '</b></div></div>'
        : '<div class="panel"><p class="official-note" style="margin:0">第三方基准（Artificial Analysis）：该版本接口暂未公布对应指数。</p></div>';
      var hfHtml = t.hfId ? '<a href="https://huggingface.co/' + esc(t.hfId) + '" target="_blank" rel="noopener noreferrer" style="color:var(--text);text-decoration:underline">' + esc(t.hfId) + ' ↗</a>' : (t.isOpenWeight ? "开源权重" : "闭源");
      var modStr = (t.modalities && t.modalities.length) ? t.modalities.join(" / ") : "text";
      var origHtml = t.desc ? '<details class="orig-desc"><summary>查看 OpenRouter 英文原文简介</summary><p>' + esc(cleanText(t.desc)) + ' <a href="https://openrouter.ai/' + esc(t.modelId) + '" target="_blank" rel="noopener noreferrer" style="color:var(--brand-2);white-space:nowrap">在 OpenRouter 查看完整文档 ↗</a></p></details>' : "";
      var verTable = '<div class="panel"><h2>' + esc(t.maker) + ' 旗下版本（' + sibs.length + '）</h2><p class="official-note">数据来源：OpenRouter 模型目录接口（快照 ' + fmtDateTime(getLive().updatedAt) + '）；AA 指数来自 Artificial Analysis。</p><div class="ver-table-wrap"><table class="ver-table"><thead><tr><th>模型版本</th><th>Model ID</th><th>上下文</th><th>最大输出</th><th>输入/输出 (1M)</th><th>开源</th><th>操作</th></tr></thead><tbody>' +
        sibs.map(function (s) {
          var cmpAct = s.id === t.id ? '<span class="chip" style="opacity:.7">当前版本</span>' : '<a class="btn btn-ghost btn-sm" href="#/compare?ids=' + esc(t.id + "," + s.id) + '">对比</a>';
          return '<tr class="' + (s.id === t.id ? "is-cur" : "") + '"><td><a class="ver-name" href="#/tool/' + esc(s.id) + '">' + esc(s.name) + '</a></td><td class="model-ver-id">' + esc(s.modelId) + '</td><td class="mono-val">' + fmtCtx(s.context) + '</td><td class="mono-val">' + (s.maxOut ? fmtCtx(s.maxOut) : "—") + '</td><td class="mono-val">' + esc(fmtPricePair(s)) + '</td><td>' + (s.isOpenWeight ? '<span class="chip open">开源</span>' : '<span class="chip">闭源</span>') + '</td><td>' + cmpAct + '</td></tr>';
        }).join("") + '</tbody></table></div></div>';
      var chatCh = t.cat === "llm-cn" ? "cn-models" : "global-models";
      mainBlocks = '<div class="detail-hero">' + logo(t, "lg") + '<div style="min-width:0;flex:1"><h1>' + esc(t.name) + '</h1><p class="model-ver-id" style="margin-bottom:8px">' + esc(t.modelId) + ' · 发布日期 ' + fmtDate(t.created) + '</p><p>' + esc(modelZhBrief(t)) + '</p>' + origHtml +
        '<div class="actions"><a class="btn btn-primary" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">访问厂商网站 ↗</a><a class="btn btn-ghost" href="' + cmpUrl + '">加入版本对比</a><a class="btn btn-ghost" href="#/chat?ch=' + chatCh + '&card=' + encodeURIComponent(t.id) + '">带卡进聊天</a><button type="button" class="btn btn-ghost" data-post-tool="' + esc(t.vendorKey) + '">讨论该版本</button></div></div></div>' +
        '<div class="metric-strip"><div><span>上下文窗口</span><b>' + fmtCtx(t.context) + '</b><small>原生最大 Token</small></div><div><span>最大输出</span><b>' + (t.maxOut ? fmtCtx(t.maxOut) : "—") + '</b><small>单次生成上限</small></div><div><span>输入价 / 1M</span><b>' + fmtPrice(t.inputPerM) + '</b><small>缓存读 ' + fmtPrice(t.cacheReadPerM) + '</small></div><div><span>输出价 / 1M</span><b>' + fmtPrice(t.outputPerM) + '</b><small>美元 OpenRouter 报价</small></div></div>' +
        '<div class="facts"><div><span>所属厂商</span><b>' + esc(t.maker) + '</b></div><div><span>地区</span><b>' + esc(t.region) + '</b></div><div><span>输入模态</span><b>' + esc(modStr) + '</b></div><div><span>开源权重 / HF</span><b>' + hfHtml + '</b></div></div>' + modelDossierHtml(t) + openDeployHtml(t) + ((t.cat === "llm-cn" && window.CN_LIGHT_UI) ? window.CN_LIGHT_UI.ratingWidgetHtml(t) : "") + aaHtml + verTable;
      sideList = otherSample;
    } else {
      sideList = allTools().filter(function (x) { return x.cat === t.cat && x.id !== t.id; }).slice(0, 5);
      var toolCh = ["coding", "mcp", "browser", "client"].indexOf(t.cat) !== -1 ? "coding-mcp" : (["image", "video", "audio"].indexOf(t.cat) !== -1 ? "prompts" : "general");
      mainBlocks = '<div class="detail-hero">' + logo(t, "lg") + '<div style="min-width:0;flex:1"><h1>' + esc(t.name) + '</h1><p>' + esc(t.desc) + '</p>' +
        '<div class="actions"><a class="btn btn-primary" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">访问官网 ↗</a><a class="btn btn-ghost" href="#/chat?ch=' + toolCh + '&card=' + encodeURIComponent(t.id) + '">带卡进聊天</a><button type="button" class="btn btn-ghost" data-post-tool="' + esc(t.id) + '">讨论这个工具</button></div></div></div>' +
        '<div class="facts"><div><span>所属分类</span><b>' + esc(c.name) + '</b></div><div><span>开发商</span><b>' + esc(t.maker) + '</b></div><div><span>地区</span><b>' + esc(t.region) + '</b></div><div><span>定价模式</span><b>' + (PRICE[t.price] ? PRICE[t.price][0] : "其他") + '</b></div></div>' +
        mcpHtml + '<div class="panel"><h2>核心特性</h2><ul class="feature-list">' + (t.features || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + '</ul></div>';
    }
    app.innerHTML = '<div class="wrap" style="padding-top:26px"><div class="crumb"><a href="#/">首页</a> / <a href="#/cat/' + c.id + '">' + esc(c.name) + '</a> / ' + esc(t.name) + '</div><div class="detail-grid"><div>' + mainBlocks +
      '<div class="panel" style="padding:0;overflow:hidden"><div class="replies-head" style="display:flex;justify-content:space-between;align-items:center"><span>相关讨论（' + relPosts.length + '）</span><a href="#/forum" style="color:var(--brand-2)">全部讨论 →</a></div>' +
      (relPosts.length ? relPosts.map(topicRow).join("") : '<div class="empty">暂无关于 ' + esc(t.name) + ' 的讨论，<a href="javascript:void(0)" data-post-tool="' + esc(isLlm ? t.vendorKey : t.id) + '" style="color:var(--brand-2)">发起第一篇</a>。</div>') + '</div>' +
      giscusPanelHtml("tool-" + t.id + " · " + t.name, "发表关于 " + t.name + " 的实测评价，全网访客可见") + '</div>' +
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
  function chromaModelCard(m) {
    var pf = (m.inputPerM === 0 && m.outputPerM === 0) ? '<span class="cc-chip free">免费 ($0)</span>' : ('<span class="cc-chip mono-val">' + esc(fmtPricePair(m)) + '/M</span>');
    var wt = m.isOpenWeight ? '<span class="cc-chip open">开源权重</span>' : '';
    return '<a class="item-card" href="#/tool/' + esc(m.id) + '">' +
      '<div class="cc-head">' + logo(m, "sm") + '<div class="cc-title"><b>' + esc(m.name) + '</b><small>' + esc(m.maker) + ' · ' + esc(m.modelId) + '</small></div></div>' +
      '<p class="cc-desc">' + esc(modelZhBrief(m)) + '</p>' +
      '<div class="cc-foot"><span class="cc-chip mono-val">' + esc(fmtCtx(m.context)) + '</span>' + pf + wt + '</div></a>';
  }
  function chromaToolCard(t) {
    var pCls = t.price === "free" ? " free" : (t.price === "open" ? " open" : "");
    return '<a class="item-card" href="#/tool/' + esc(t.id) + '">' +
      '<div class="cc-head">' + logo(t, "sm") + '<div class="cc-title"><b>' + esc(t.name) + '</b><small>' + esc(t.maker) + '</small></div></div>' +
      '<p class="cc-desc">' + esc(t.desc) + '</p>' +
      '<div class="cc-foot"><span class="cc-chip' + pCls + '">' + esc(PRICE[t.price] ? PRICE[t.price][0] : "工具") + '</span><span class="cc-chip">' + esc(t.region) + '</span></div></a>';
  }
  function modelLedgerRow(m) {
    var pf = (m.inputPerM === 0 && m.outputPerM === 0) ? "免费" : esc(fmtPricePair(m));
    var wt = m.isOpenWeight ? '<span class="ml-tag open">开源</span>' : '<span class="ml-tag">闭源</span>';
    return '<a class="ml-row" href="#/tool/' + esc(m.id) + '">' +
      '<div class="ml-main">' + logo(m, "sm") + '<div class="ml-info"><div class="ml-title"><b>' + esc(m.name) + '</b><code>' + esc(m.modelId) + '</code></div><div class="ml-brief">' + esc(m.maker) + ' · ' + esc(modelZhBrief(m)) + '</div></div></div>' +
      '<span class="ml-cell mono-val">' + esc(fmtCtx(m.context)) + '</span>' +
      '<span class="ml-cell mono-val">' + pf + '</span>' +
      '<span class="ml-cell ml-right">' + wt + '</span></a>';
  }
  function modelsContentHtml() {
    var lv = getLive(), q = ui.modelsQuery.trim().toLowerCase();
    var isTable = ui.modelsDisplay === "table";
    var head = '<div class="ml-head"><span>模型版本</span><span>上下文</span><span>输入 / 输出 (1M)</span><span style="text-align:right">权重</span></div>';
    if (ui.modelsView === "latest") {
      var allLatest = (lv.latestModels || []).filter(function (m) {
        if (ui.modelsVendor !== "all" && m.vendor !== ui.modelsVendor) return false;
        if (!q) return true;
        return [m.name, m.id, m.vendor, m.desc].join(" ").toLowerCase().indexOf(q) !== -1;
      }).map(resolveLatestTarget);
      if (!allLatest.length) return '<div class="empty-line"><span>没有匹配的新发布模型。</span></div>';
      return isTable
        ? '<div class="model-ledger">' + head + allLatest.map(modelLedgerRow).join("") + '</div>'
        : chromaWrap(allLatest.map(chromaModelCard).join(""), 3);
    }
    var allVer = officialModels().filter(function (m) {
      if (ui.modelsRegion !== "all" && m.region !== ui.modelsRegion) return false;
      if (ui.modelsOpen === "open" && !m.isOpenWeight) return false;
      if (ui.modelsOpen === "free" && !(m.inputPerM === 0 && m.outputPerM === 0)) return false;
      if (ui.modelsVendor !== "all" && m.maker !== ui.modelsVendor && m.vendorKey !== ui.modelsVendor) return false;
      if (!q) return true;
      return [m.name, m.modelId, m.maker, m.desc].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var limit = ui.modelsLimit || 18, visibleVer = allVer.slice(0, limit), remain = allVer.length - visibleVer.length;
    var moreBtn = remain > 0 ? '<div class="ledger-more"><button type="button" class="btn btn-ghost btn-sm" data-more-models>加载更多（' + visibleVer.length + ' / ' + allVer.length + '）</button></div>' : "";
    if (!visibleVer.length) return '<div class="empty-line"><span>当前筛选下暂无模型版本。</span></div>';
    return (isTable
      ? '<div class="model-ledger">' + head + visibleVer.map(modelLedgerRow).join("") + '</div>'
      : chromaWrap(visibleVer.map(chromaModelCard).join(""), 3)) + moreBtn;
  }
  function renderModelsPage() {
    var lv = getLive(), vSet = ["all"];
    officialModels().forEach(function (m) { if (vSet.indexOf(m.maker) === -1) vSet.push(m.maker); });
    (lv.latestModels || []).forEach(function (m) { if (m.vendor && vSet.indexOf(m.vendor) === -1) vSet.push(m.vendor); });
    var isTable = ui.modelsDisplay === "table";
    app.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><h1>模型目录</h1><p>国内外在售大模型版本、上下文窗口与 API 定价</p></div>' +
      '<div class="sub-meta-row"><span class="mono-val">OpenRouter · ' + fmtDateTime(lv.updatedAt) + '</span><button type="button" class="sub-sync-btn" data-sync-live>刷新</button></div></header>' +
      '<div class="sub-bar">' +
        '<div class="sub-bar-row"><div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="modelsSearch" type="search" aria-label="搜索模型名称、Model ID 或厂商" value="' + esc(ui.modelsQuery) + '" placeholder="搜索模型名称、Model ID 或厂商..." autocomplete="off"></div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div class="lb-tabs"><button type="button" class="lb-tab' + (ui.modelsView === "all" ? " active" : "") + '" data-mview="all">全部版本</button><button type="button" class="lb-tab' + (ui.modelsView === "latest" ? " active" : "") + '" data-mview="latest">近期发布</button></div>' +
        '<div class="mdisp-tabs" role="group" aria-label="显示方式"><button type="button" class="mdisp-btn' + (isTable ? " active" : "") + '" data-mdisp="table">列表</button><button type="button" class="mdisp-btn' + (!isTable ? " active" : "") + '" data-mdisp="cards">网格</button></div></div></div>' +
        '<div class="sub-bar-row"><div class="tabs" style="margin:0">' +
          [["all", "全部"], ["国产", "国产"], ["海外", "海外"]].map(function (r) { return '<button type="button" class="tab' + (ui.modelsRegion === r[0] ? " active" : "") + '" data-mr="' + r[0] + '">' + r[1] + '</button>'; }).join("") +
          '<span class="eyebrow-sep" style="padding:0 4px">·</span>' +
          [["all", "全部"], ["open", "开源"], ["free", "免费"]].map(function (o) { return '<button type="button" class="tab' + (ui.modelsOpen === o[0] ? " active" : "") + '" data-mo="' + o[0] + '">' + o[1] + '</button>'; }).join("") +
        '</div><select id="modelsVendorSel" class="sub-select" aria-label="筛选厂商">' + vSet.map(function (v) { return '<option value="' + esc(v) + '"' + (ui.modelsVendor === v ? " selected" : "") + '>' + (v === "all" ? "全部厂商" : esc(v)) + '</option>'; }).join("") + '</select></div>' +
      '</div><div id="modelsContent">' + modelsContentHtml() + '</div></div>';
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
    TOOLS.concat(userTools).forEach(function (t) {
      var m = String(t.url || "").match(/github\.com\/([^/?#]+\/[^/?#]+)/i);
      if (m) curatedRepos[m[1].toLowerCase()] = true;
    });
    var mode = ui.pluginMode || "practical";
    var matchQ = function (arr) { return !q || arr.join(" ").toLowerCase().indexOf(q) !== -1; };
    if (mode === "practical") {
      var curated = TOOLS.concat(userTools).filter(function (t) {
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
      '<header class="sub-head"><div><h1>插件与开源</h1><p>AI 编程、MCP Server、桌面客户端与活跃开源项目</p></div>' +
      '<div class="sub-meta-row"><a class="btn btn-ghost btn-sm" href="#/submit">提交工具 →</a></div></header>' +
      '<div class="sub-bar">' +
        '<div class="sub-bar-row"><div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="pluginsSearch" type="search" aria-label="搜索插件、MCP 或开源仓库" value="' + esc(ui.pluginsQuery) + '" placeholder="搜索插件、MCP 或 GitHub 仓库..." autocomplete="off"></div>' +
        '<div class="lb-tabs">' + modes.map(function (m) { return '<button type="button" class="lb-tab' + (mode === m[0] ? " active" : "") + '" data-pmode="' + m[0] + '">' + m[1] + '</button>'; }).join("") + '</div></div>' +
        '<div class="sub-bar-row"><div class="tabs" style="margin:0">' + subTabs + '</div></div>' +
      '</div><div id="pluginsContent">' + pluginsContentHtml() + '</div></div>';
  }
  function defaultCompareIds() {
    var ms = officialModels(), pick = function (vk) { var x = ms.find(function (m) { return m.vendorKey === vk && !/cyber/i.test(m.modelId || ""); }) || ms.find(function (m) { return m.vendorKey === vk; }); return x ? x.id : ""; };
    var arr = [pick("openai"), pick("anthropic"), pick("deepseek")].filter(Boolean);
    return arr.length >= 2 ? arr : ms.slice(0, 3).map(function (m) { return m.id; });
  }
  function renderCompare() {
    var ms = officialModels();
    if (!ui.compareIds.length) ui.compareIds = defaultCompareIds();
    var picked = ui.compareIds.map(toolById).filter(Boolean);
    if (picked.length < 2) picked = ms.slice(0, 2);
    var opts = function (selId, allowEmpty) {
      return (allowEmpty ? '<option value="">— 不选（仅对比 2 个版本）—</option>' : "") + ms.map(function (m) {
        return '<option value="' + esc(m.id) + '"' + (m.id === selId ? " selected" : "") + '>' + esc(m.maker + " · " + m.name) + '</option>';
      }).join("");
    };
    var findV = function (vk) { var x = ms.find(function (m) { return m.vendorKey === vk && !/cyber/i.test(m.modelId || ""); }) || ms.find(function (m) { return m.vendorKey === vk; }); return x ? x.id : ""; };
    var presets = [
      [[findV("openai"), findV("anthropic"), findV("google")].filter(Boolean), "OpenAI / Claude / Gemini"],
      [[findV("deepseek"), findV("qwen"), findV("moonshotai")].filter(Boolean), "DeepSeek / Qwen / Kimi"],
      [ms.filter(function (m) { return m.vendorKey === "openai"; }).slice(0, 3).map(function (m) { return m.id; }), "OpenAI 内部"]
    ].filter(function (p) { return p[0].length >= 2; });
    var maxCtx = Math.max.apply(null, picked.map(function (m) { return Number(m.context) || 0; }));
    var priced = picked.map(function (m) { return m.inputPerM; }).filter(function (v) { return typeof v === "number" && !isNaN(v); });
    var minIn = priced.length ? Math.min.apply(null, priced) : null;
    var showAddCol = picked.length < 3;
    function row(lbl, fn) { return "<tr><th>" + lbl + "</th>" + picked.map(function (m) { return "<td>" + fn(m) + "</td>"; }).join("") + (showAddCol ? '<td class="cmp-empty-col"></td>' : "") + "</tr>"; }
    app.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><h1>模型对比</h1><p>同屏对比上下文窗口、API 定价与开源规格</p></div>' +
      '<div class="cmp-presets-inline">' + presets.map(function (p) { return '<button type="button" class="tab" data-cmp-preset="' + esc(p[0].join(",")) + '">' + esc(p[1]) + '</button>'; }).join("") + '</div></header>' +
      '<div class="cmp-sheet"><div class="cmp-table-wrap"><table class="cmp-table"><thead><tr><th class="cmp-label-th">规格项</th>' + picked.map(function (m, idx) {
        return '<th><div class="cmp-col-head"><select class="cmp-col-sel" data-cmp-slot="' + idx + '" aria-label="选择对比模型 ' + (idx + 1) + '">' + opts(m.id, idx === 2) + '</select><div class="cmp-model-meta">' + logo(m, "sm") + '<div><b>' + esc(m.name) + '</b><small>' + esc(m.maker) + '</small></div></div></div></th>';
      }).join("") + (showAddCol ? '<th><select class="cmp-col-sel" data-cmp-slot="2" aria-label="添加第 3 个对比模型"><option value="">＋ 添加对比模型</option>' + ms.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.maker + " · " + m.name) + '</option>'; }).join("") + '</select></th>' : "") + '</tr></thead><tbody>' +
        row("Model ID", function (m) { return '<code>' + esc(m.modelId) + '</code>'; }) +
        row("发布日期", function (m) { return '<span class="mono-val">' + fmtDate(m.created) + '</span>'; }) +
        row("上下文窗口", function (m) { var best = maxCtx > 0 && (Number(m.context) || 0) === maxCtx; return '<b class="mono-val' + (best ? " cmp-best" : "") + '">' + fmtCtx(m.context) + '</b>'; }) +
        row("最大输出", function (m) { return '<span class="mono-val">' + (m.maxOut ? fmtCtx(m.maxOut) : "未公布") + '</span>'; }) +
        row("输入 / 输出 (1M)", function (m) { var best = minIn != null && typeof m.inputPerM === "number" && m.inputPerM === minIn; return '<b class="mono-val' + (best ? " cmp-best" : "") + '">' + esc(fmtPricePair(m)) + '</b><div class="metric-sub">缓存读 ' + fmtPrice(m.cacheReadPerM) + '</div>'; }) +
        row("开源权重", function (m) { return m.isOpenWeight ? '<span class="chip open">开源权重</span>' + (m.hfId ? '<div class="metric-sub">' + esc(m.hfId) + '</div>' : "") : '<span class="chip">闭源</span>'; }) +
        row("输入模态", function (m) { return esc((m.modalities && m.modalities.length) ? m.modalities.join(" / ") : "text"); }) +
        row("AA 智能指数", function (m) { return m.aaIntelligence != null ? '<b class="mono-val">' + m.aaIntelligence + '</b>' : '<span style="color:var(--muted)">未公布</span>'; }) +
        row("AA 编程代理", function (m) { return m.aaCoding != null ? '<b class="mono-val">' + m.aaCoding + '</b>' : '<span style="color:var(--muted)">未公布</span>'; }) +
        row("快捷操作", function (m) { return '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="' + esc(m.url) + '" target="_blank" rel="noopener noreferrer">官网 ↗</a><a class="btn btn-ghost btn-sm" href="#/tool/' + esc(m.id) + '">详情</a></div>'; }) +
      '</tbody></table></div></div></div>';
  }

  function renderSubmit() {
    var catOpts = cfg.categories.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join("");
    var last = ui.lastSubmitted;
    var resHtml = last ? '<div class="result-card"><h3>已生成推荐卡片！</h3><p>已临时加入本地目录（已投稿 ' + userTools.length + ' 款）。复制下方 JSON 发给站长即可收录：</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><a class="btn btn-primary btn-sm" href="#/tool/' + esc(last.id) + '">查看详情页</a><button type="button" class="btn btn-ghost btn-sm" id="copySubJsonBtn">复制投稿 JSON</button></div><div class="code-box"><pre class="code-pre" style="max-height:180px">' + esc(JSON.stringify(last, null, 2)) + '</pre></div></div>' : "";
    app.innerHTML = '<div class="wrap" style="padding-top:26px"><div class="crumb"><a href="#/">首页</a> / 提交新工具</div><div class="page-head" style="padding-top:4px"><h1>提交新工具 / 插件</h1><p>填写官网网址与简介，右侧实时预览卡片效果。</p></div><div class="submit-grid"><form class="panel" id="submitToolForm"><div class="form-grid"><div class="field"><label>工具名称 *</label><input id="stName" required maxlength="32" placeholder="例如：RayCast AI" /></div><div class="field"><label>所属分类 *</label><select id="stCat">' + catOpts + '</select></div></div><div class="form-grid"><div class="field"><label>官网网址 *</label><input id="stUrl" type="url" required placeholder="https://..." /></div><div class="field"><label>开发商 / 作者</label><input id="stMaker" maxlength="24" placeholder="例如：官方团队" /></div></div><div class="form-grid"><div class="field"><label>地区</label><select id="stRegion"><option value="国产">国产</option><option value="海外">海外</option></select></div><div class="field"><label>定价模式</label><select id="stPrice"><option value="freemium">免费 + 付费</option><option value="free">免费</option><option value="open">开源</option><option value="paid">付费</option></select></div></div><div class="field"><label>一句话简介 *</label><textarea id="stDesc" rows="3" required maxlength="120" placeholder="简洁说明它最核心的用途..."></textarea></div><div class="field"><label>MCP JSON 配置（选填）</label><textarea id="stMcp" rows="3" style="font-family:var(--mono);font-size:12px" placeholder=\'{"mcpServers": { ... }}\'></textarea></div><button type="submit" class="btn btn-primary" style="width:100%;margin-top:6px">生成推荐卡片并提交</button></form><div class="preview-sticky"><div class="panel" style="margin:0"><h2>卡片实时预览</h2><div id="submitPreviewBox"></div></div>' + resHtml + '</div></div></div>';
    updateSubmitPreview();
  }
  function updateSubmitPreview() {
    var box = document.getElementById("submitPreviewBox"); if (!box) return;
    var name = (document.getElementById("stName").value || "").trim() || "示例工具名称", maker = (document.getElementById("stMaker").value || "").trim() || "开发团队", desc = (document.getElementById("stDesc").value || "").trim() || "一句话介绍这个工具的核心用途。", region = document.getElementById("stRegion").value || "国产", price = document.getElementById("stPrice").value || "freemium";
    box.innerHTML = '<div class="tool-card" style="pointer-events:none"><div class="tool-top"><span class="logo-tile fallback" style="background:' + colorOf(name) + '">' + esc(name.charAt(0)) + '</span><div style="min-width:0;flex:1"><h3 class="tool-name">' + esc(name) + '</h3><div class="tool-maker">' + esc(maker) + '</div></div></div><p class="tool-desc">' + esc(desc) + '</p><div class="tool-foot">' + priceChip(price) + '<span class="chip">' + esc(region) + '</span></div></div>';
  }
  function giscusPanelHtml(term, subtitle) {
    var c = cfg.comments;
    if (!c || !c.enabled) return "";
    var discUrl = c.discussionsUrl || ("https://github.com/" + c.repo + "/discussions");
    return '<section class="panel giscus-panel"><div class="giscus-head"><div><h2 style="margin:0">实时全网讨论区</h2><p class="giscus-note">' + esc(subtitle || "所有访客可见 · 使用 GitHub 账号即可评论与点赞") + '</p></div><a class="giscus-link" href="' + esc(discUrl) + '" target="_blank" rel="noopener noreferrer">在 GitHub Discussions 查看 ↗</a></div><div id="giscusHost" class="giscus-host" data-giscus-term="' + esc(term) + '"></div></section>';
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
  function renderForum() {
    var list = posts.filter(function (p) { return ui.node === "all" || p.node === ui.node; }).slice().sort(function (a, b) {
      return ui.forumSort === "hot" ? (((b.likes || 0) + (b.replies || []).length * 3) - ((a.likes || 0) + (a.replies || []).length * 3)) : (b.createdAt - a.createdAt);
    });
    var discNewUrl = (cfg.comments && cfg.comments.discussionsUrl ? cfg.comments.discussionsUrl : "https://github.com/haoranc372-jpg/modelhub/discussions") + "/new?category=general";
    app.innerHTML = '<div class="wrap" style="padding-top:26px"><div class="crumb"><a href="#/">首页</a> / 讨论区</div><div class="detail-grid"><div><div class="section-head" style="margin-bottom:14px"><h2>社区讨论<small>' + list.length + ' 篇</small></h2><div style="display:flex;gap:6px"><button type="button" class="tab' + (ui.forumSort === "latest" ? " active" : "") + '" data-fsort="latest">最新</button><button type="button" class="tab' + (ui.forumSort === "hot" ? " active" : "") + '" data-fsort="hot">最热</button></div></div><div class="tabs">' + cfg.nodes.map(function (n) { return '<button type="button" class="tab' + (ui.node === n.id ? " active" : "") + '" data-node="' + n.id + '">' + esc(n.name) + '</button>'; }).join("") + '</div>' + (list.length ? '<div class="topic-list">' + list.map(topicRow).join("") + '</div>' : '<div class="panel empty">该节点下暂无讨论。</div>') + '</div><aside class="side-stack"><div class="panel"><h2>参与讨论</h2><p style="font-size:13px">分享真实官方模型版本实测、MCP 配置或避坑经验。</p><button type="button" class="btn btn-primary" style="width:100%" data-open-post>发布新话题</button><a class="btn btn-ghost" style="width:100%;margin-top:8px" href="' + esc(discNewUrl) + '" target="_blank" rel="noopener noreferrer">发起全网公开新帖 ↗</a></div>' + adSide() + '</aside></div></div>';
  }
  function renderThread(id) {
    var p = posts.find(function (x) { return x.id === id; });
    if (!p) { app.innerHTML = '<div class="wrap"><div class="page-head"><h1>未找到该话题</h1><p><a href="#/forum" style="color:var(--brand-2)">返回讨论区 →</a></p></div></div>'; return; }
    var liked = !!likes[p.id], rs = p.replies || [], term = "topic-" + p.id + " · " + p.title;
    var localReplyHtml = location.protocol === "file:" ? '<form class="reply-form" id="replyForm" data-topic="' + p.id + '"><input id="rfAuthor" maxlength="20" placeholder="昵称（选填，默认匿名用户）"><textarea id="rfText" rows="3" maxlength="1000" required placeholder="写下你的观点或实测补充..."></textarea><div style="display:flex;justify-content:flex-end"><button class="btn btn-primary btn-sm" type="submit">提交回复</button></div></form>' : "";
    var srcBadge = /^t\d{1,2}$/.test(p.id) ? '<span class="source-pill">编辑整理</span>' : '<span class="source-pill">社区帖</span>';
    app.innerHTML = '<div class="wrap" style="padding-top:26px"><div class="crumb"><a href="#/">首页</a> / <a href="#/forum">讨论区</a> / ' + esc(nodeName(p.node)) + '</div><div class="detail-grid"><div><article class="panel thread"><h1>' + esc(p.title) + '</h1><div class="thread-meta"><span class="avatar sm" style="background:' + colorOf(p.author) + '" aria-hidden="true">' + esc((p.author || "匿").charAt(0)) + '</span><b>' + esc(p.author) + '</b><span>·</span><span>' + ago(p.createdAt) + '</span><span>·</span><span>' + (p.views || 0) + ' 次浏览</span>' + srcBadge + '<span class="node" style="margin-left:auto">' + esc(nodeName(p.node)) + '</span></div><div class="thread-body">' + esc(p.body) + '</div><div class="thread-actions"><button type="button" class="btn btn-ghost btn-sm like-btn' + (liked ? " on" : "") + '" data-like="' + p.id + '">赞同 · ' + (p.likes || 0) + '</button></div></article><section class="panel replies"><div class="replies-head">' + rs.length + ' 条整理回复</div>' + (rs.length ? rs.map(function (r) { return '<div class="reply"><span class="avatar sm" style="background:' + colorOf(r.author) + '" aria-hidden="true">' + esc((r.author || "匿").charAt(0)) + '</span><div class="reply-body"><div class="reply-meta"><b>' + esc(r.author) + '</b>' + ago(r.t) + '</div><p class="reply-text">' + esc(r.text) + '</p></div></div>'; }).join("") : '<div class="empty">暂无整理回复，欢迎在下方 GitHub Discussions 评论区率先发言。</div>') + localReplyHtml + '</section>' + giscusPanelHtml(term, "由 GitHub Discussions 驱动 · 所有访客可见，登录 GitHub 即可评论与点赞") + '</div><aside class="side-stack">' + adSide() + '</aside></div></div>';
    mountGiscus(term);
  }
  function renderAds() {
    app.innerHTML = '<div class="wrap" style="padding-top:26px;padding-bottom:60px"><div class="crumb"><a href="#/">首页</a> / 广告投放</div><div class="page-head" style="padding-top:4px"><h1>广告投放与商务合作</h1><p>面向大模型开发者、AI 编程用户与工具重度爱好者。</p></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))"><div class="panel"><h2>1. 双横幅精选位</h2><p>位于首页核心模型与多模态创作分区之间，支持定制背景、Banner 图片或原生赞助展示。</p></div><div class="panel"><h2>2. 工具网格原生位</h2><p>以工具卡片样式嵌入首页分类网格，与内容自然融合。</p></div><div class="panel"><h2>3. 侧边栏展示位</h2><p>覆盖首页快捷栏、全部模型版本/工具详情页与社区讨论页右侧。</p></div></div><div class="panel" style="margin-top:20px"><h2>合作方式与联系方式</h2><p>支持横幅图片、原生卡片与品牌定制合作；商务合作与广告投放请联系邮箱：<strong><a href="mailto:' + esc(cfg.ads.contact) + '">' + esc(cfg.ads.contact) + '</a></strong></p></div></div>';
  }

  var modal = document.getElementById("postModal"), pendingTool = "";
  function openPostModal(tid) {
    pendingTool = tid || "";
    document.getElementById("pfNode").innerHTML = cfg.nodes.filter(function (n) { return n.id !== "all"; }).map(function (n) { return '<option value="' + n.id + '">' + esc(n.name) + '</option>'; }).join("");
    var t = pendingTool ? toolById(pendingTool) : null;
    document.getElementById("pfTitle").value = t ? "关于 " + t.name + " 的使用体验：" : (pendingTool ? "关于 " + pendingTool + " 的讨论：" : "");
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
    setTimeout(function () { document.getElementById("pfTitle").focus(); }, 30);
  }
  function closePostModal() { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); pendingTool = ""; }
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
    if (segs[0] === "cat" && segs[1]) { ui.catFilter = "all"; ui.catVendor = "all"; setNav(""); var cc = catById(segs[1]); setPageMeta(cc.name, "浏览 " + cc.name + " 分类下的模型版本与实用工具。"); renderCat(segs[1]); return; }
    if (segs[0] === "tool" && segs[1]) { setNav(""); var tt = toolById(segs[1]); setPageMeta(tt ? tt.name : "详情", tt ? (tt.modelId ? modelZhBrief(tt) : tt.desc) : "模型与工具详情。"); renderTool(segs[1]); return; }
    if (segs[0] === "models" || segs[0] === "radar") { setNav("models"); setPageMeta("最新模型库", "按 OpenRouter 模型目录同步展示国内外在售模型版本、上下文窗口与 API 定价。"); renderModelsPage(); return; }
    if (segs[0] === "plugins") { setNav("plugins"); setPageMeta("插件与开源库", "高频实用 AI 插件、MCP JSON 一键配置、潜力新星与高星开源项目。"); renderPluginsPage(); return; }
    if (segs[0] === "compare") {
      var cm = qs.match(/(?:^|&)ids=([^&]*)/);
      if (cm && cm[1]) { var arr = decodeURIComponent(cm[1]).split(",").filter(Boolean).slice(0, 3); if (arr.length >= 2) ui.compareIds = arr; }
      setNav("compare"); setPageMeta("模型版本对比器", "同屏对比 2–3 个具体模型版本的上下文、输出上限、OpenRouter 定价与 AA 第三方指数。"); renderCompare(); return;
    }
    if (segs[0] === "submit") { setNav("submit"); setPageMeta("提交新工具与插件", "投稿 AI 工具、浏览器扩展或 MCP Server，实时生成推荐卡片。"); renderSubmit(); return; }
    if (segs[0] === "forum") { setNav("forum"); setPageMeta("社区讨论区", "国内外大模型对比、实测体验与插件避坑讨论。"); renderForum(); return; }
    if (segs[0] === "topic" && segs[1]) { setNav("forum"); var p = posts.find(function (x) { return x.id === segs[1]; }); if (p) { p.views = (p.views || 0) + 1; save(); } setPageMeta(p ? p.title : "话题详情", p ? String(p.body || "").slice(0, 120) : "社区话题详情。"); renderThread(segs[1]); return; }
    if (segs[0] === "search") { var m = qs.match(/(?:^|&)q=([^&]*)/), sq = m ? decodeURIComponent(m[1]) : ""; setNav(""); setPageMeta("搜索：" + (sq || "全部"), "搜索模型版本、插件与社区讨论。"); renderSearch(sq); return; }
    if (segs[0] === "ads") { setNav(""); setPageMeta("广告投放与商务合作", "面向大模型开发者与 AI 重度用户的原生赞助与合作方案。"); renderAds(); return; }
    setNav("home"); setPageMeta("", "围绕国内外主流 AI 大模型版本展开实测讨论、参数对比与 MCP 插件分享。"); renderHome();
  }
  document.getElementById("newPostBtn").addEventListener("click", function () { openPostModal(""); });
  document.getElementById("topSearchForm").addEventListener("submit", function (e) { e.preventDefault(); var v = document.getElementById("topSearchInput").value.trim(); if (v) location.hash = "#/search?q=" + encodeURIComponent(v); });
  document.getElementById("postForm").addEventListener("submit", function (e) {
    e.preventDefault(); var title = document.getElementById("pfTitle").value.trim(), body = document.getElementById("pfBody").value.trim(); if (!title || !body) return;
    var id = "t" + Date.now(); posts.unshift({ id: id, node: document.getElementById("pfNode").value, tools: pendingTool ? [pendingTool] : [], title: title, author: document.getElementById("pfAuthor").value.trim() || "匿名用户", createdAt: Date.now(), likes: 1, views: 1, body: body, replies: [] });
    likes[id] = true; save(); e.target.reset(); closePostModal(); toast("话题已发布"); location.hash = "#/topic/" + id;
  });
  document.addEventListener("submit", function (e) {
    if (e.target.id === "heroSearchForm") { e.preventDefault(); var v = document.getElementById("heroSearchInput").value.trim(); if (v) location.hash = "#/search?q=" + encodeURIComponent(v); }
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
    if (e.target.id === "replyForm") { e.preventDefault(); var id = e.target.getAttribute("data-topic"), p = posts.find(function (x) { return x.id === id; }); if (!p) return; var txt = document.getElementById("rfText").value.trim(); if (!txt) return; p.replies = p.replies || []; p.replies.push({ author: document.getElementById("rfAuthor").value.trim() || "匿名用户", text: txt, t: Date.now() }); save(); toast("回复已提交"); renderThread(id); }
    if (e.target.id === "submitToolForm") {
      e.preventDefault(); var name = document.getElementById("stName").value.trim(), url = document.getElementById("stUrl").value.trim(), desc = document.getElementById("stDesc").value.trim(); if (!name || !url || !desc) return;
      var mcpRaw = document.getElementById("stMcp").value.trim(), mcpObj = null; if (mcpRaw) { try { mcpObj = JSON.parse(mcpRaw); } catch (err) { toast("MCP JSON 格式有误"); return; } }
      var nt = { id: "user-" + Date.now(), name: name, cat: document.getElementById("stCat").value, maker: document.getElementById("stMaker").value.trim() || "社区投稿", price: document.getElementById("stPrice").value, region: document.getElementById("stRegion").value, url: url, desc: desc, features: [desc], logo: "" };
      if (mcpObj) nt.mcpConfig = mcpObj; userTools.push(nt); ui.lastSubmitted = nt; save(); toast("已生成推荐卡片！"); renderSubmit();
    }
  });
  document.addEventListener("input", function (e) {
    if (e.target.closest && e.target.closest("#submitToolForm")) updateSubmitPreview();
    if (e.target.id === "homeModelFilter") { ui.homeModelFilter = e.target.value; var hb = document.getElementById("homeModelTableBody"); if (hb) hb.innerHTML = homeModelRowsHtml(); return; }
    if (e.target.id === "modelsSearch") { ui.modelsQuery = e.target.value; ui.modelsLimit = 18; var mc = document.getElementById("modelsContent"); if (mc) { mc.innerHTML = modelsContentHtml(); if (window.RB_VERBATIM) window.RB_VERBATIM.mount(); } }
    if (e.target.id === "pluginsSearch") { ui.pluginsQuery = e.target.value; var pc = document.getElementById("pluginsContent"); if (pc) { pc.innerHTML = pluginsContentHtml(); if (window.RB_VERBATIM) window.RB_VERBATIM.mount(); } }
  });
  document.addEventListener("change", function (e) {
    if (e.target.closest && e.target.closest("#submitToolForm")) updateSubmitPreview();
    if (e.target.id === "modelsVendorSel") { ui.modelsVendor = e.target.value; ui.modelsLimit = 18; var mcV = document.getElementById("modelsContent"); if (mcV) { mcV.innerHTML = modelsContentHtml(); if (window.RB_VERBATIM) window.RB_VERBATIM.mount(); } return; }
    if (e.target.hasAttribute && e.target.hasAttribute("data-cmp-slot")) { var idx = Number(e.target.getAttribute("data-cmp-slot")), v = e.target.value; if (idx === 2 && !v) ui.compareIds = ui.compareIds.slice(0, 2); else ui.compareIds[idx] = v; renderCompare(); if (window.RB_VERBATIM) window.RB_VERBATIM.mount(); }
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) { closePostModal(); return; }
    if (e.target.closest("[data-open-post]")) { openPostModal(""); return; }
    if (e.target.id === "copySubJsonBtn" && ui.lastSubmitted) { copyText(JSON.stringify(ui.lastSubmitted, null, 2), "投稿 JSON 已复制"); return; }
    var sl = e.target.closest("[data-sync-live]"); if (sl && window.LIVE_SYNC) { toast("正在同步官方模型与高星开源..."); window.LIVE_SYNC.refresh(true).then(function () { toast("官方数据已同步"); }); return; }
    var hc = e.target.closest("[data-home-cat]"); if (hc) { ui.homeCat = hc.getAttribute("data-home-cat"); document.querySelectorAll(".cat-pill[data-home-cat]").forEach(function (x) { x.classList.toggle("active", x === hc); }); var cb = document.getElementById("homeCatalog"); if (cb) cb.innerHTML = homeCatalogHtml(); return; }
    var hf = e.target.closest("[data-home-filter]"); if (hf) { ui.homeFilter = hf.getAttribute("data-home-filter"); document.querySelectorAll(".sub-filter[data-home-filter]").forEach(function (x) { x.classList.toggle("active", x === hf); }); var cb2 = document.getElementById("homeCatalog"); if (cb2) cb2.innerHTML = homeCatalogHtml(); return; }
    var cv = e.target.closest("[data-cat-vendor]"); if (cv) { ui.catVendor = cv.getAttribute("data-cat-vendor"); var m1 = location.hash.match(/^#\/cat\/([^/?]+)/); if (m1) renderCat(m1[1]); return; }
    var cf = e.target.closest("[data-cat-filter]"); if (cf) { ui.catFilter = cf.getAttribute("data-cat-filter"); var m2 = location.hash.match(/^#\/cat\/([^/?]+)/); if (m2) renderCat(m2[1]); return; }
    var hm = e.target.closest("[data-hmodel]"); if (hm) { ui.homeTopicModel = hm.getAttribute("data-hmodel"); ui.homeTopicLimit = 12; var dm = document.getElementById("homeDiscussMain"); if (dm) dm.innerHTML = homeDiscussionsHtml(); return; }
    var hmt = e.target.closest("[data-hmtab]"); if (hmt) { ui.homeModelTab = hmt.getAttribute("data-hmtab"); document.querySelectorAll("[data-hmtab]").forEach(function (x) { x.classList.toggle("active", x === hmt); }); var hb2 = document.getElementById("homeModelTableBody"); if (hb2) hb2.innerHTML = homeModelRowsHtml(); return; }
    var hch = e.target.closest("[data-hchat-ch]"); if (hch) { ui.homeChatCh = hch.getAttribute("data-hchat-ch"); var hfEl = document.getElementById("homeLiveFeed"); if (hfEl) { hfEl.outerHTML = homeLiveFeedHtml(); if (window.RB_FX) window.RB_FX.refresh(); } return; }
    var hn = e.target.closest("[data-hnode]"); if (hn) { ui.homeTopicNode = hn.getAttribute("data-hnode"); ui.homeTopicLimit = 12; var dm2 = document.getElementById("homeDiscussMain"); if (dm2) dm2.innerHTML = homeDiscussionsHtml(); return; }
    var hs = e.target.closest("[data-hsort]"); if (hs) { ui.homeTopicSort = hs.getAttribute("data-hsort"); var dm3 = document.getElementById("homeDiscussMain"); if (dm3) dm3.innerHTML = homeDiscussionsHtml(); return; }
    var mtp = e.target.closest("[data-more-topics]"); if (mtp) { ui.homeTopicLimit = (ui.homeTopicLimit || 12) + 12; var dm4 = document.getElementById("homeDiscussMain"); if (dm4) dm4.innerHTML = homeDiscussionsHtml(); return; }
    var mmBtn = e.target.closest("[data-more-models]"); if (mmBtn) { ui.modelsLimit = (ui.modelsLimit || 18) + 18; var mc2 = document.getElementById("modelsContent"); if (mc2) { mc2.innerHTML = modelsContentHtml(); if (window.RB_VERBATIM) window.RB_VERBATIM.mount(); } return; }
    var mvw = e.target.closest("[data-mview]"); if (mvw) { ui.modelsView = mvw.getAttribute("data-mview"); ui.modelsLimit = 18; renderModelsPage(); if (window.RB_FX) window.RB_FX.refresh(); return; }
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
    var cpBtn = e.target.closest("[data-cmp-preset]"); if (cpBtn) { ui.compareIds = cpBtn.getAttribute("data-cmp-preset").split(","); renderCompare(); if (window.RB_VERBATIM) window.RB_VERBATIM.mount(); return; }
    var jn = e.target.closest("[data-jump-node]"); if (jn) { ui.node = jn.getAttribute("data-jump-node"); }
    var pt = e.target.closest("[data-post-tool]"); if (pt) { openPostModal(pt.getAttribute("data-post-tool")); return; }
    var nd = e.target.closest("[data-node]"); if (nd) { ui.node = nd.getAttribute("data-node"); renderForum(); return; }
    var fs = e.target.closest("[data-fsort]"); if (fs) { ui.forumSort = fs.getAttribute("data-fsort"); renderForum(); return; }
    var lk = e.target.closest("[data-like]"); if (lk) { var lid = lk.getAttribute("data-like"), lp = posts.find(function (x) { return x.id === lid; }); if (!lp) return; if (likes[lid]) { delete likes[lid]; lp.likes = Math.max(0, (lp.likes || 0) - 1); } else { likes[lid] = true; lp.likes = (lp.likes || 0) + 1; } save(); renderThread(lid); return; }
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
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closePostModal(); closeAcctMenu(); var am = document.getElementById("authModal"); if (am) { am.classList.remove("open"); am.setAttribute("aria-hidden", "true"); } } var tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase(); if (e.key === "/" && tag !== "input" && tag !== "textarea" && tag !== "select") { var hs = document.getElementById("heroSearchInput") || document.getElementById("topSearchInput"); if (hs) { e.preventDefault(); hs.focus(); } } });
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
      var hb = e.target.closest && e.target.closest("#heroBand"), st = document.getElementById("heroStage3d");
      if (hb && st) {
        var hr = hb.getBoundingClientRect(), nx = ((e.clientX - hr.left) / hr.width - 0.5) * 2, ny = ((e.clientY - hr.top) / hr.height - 0.5) * 2;
        st.style.animation = "none"; st.style.transform = "rotateY(" + (nx * 5.5).toFixed(2) + "deg) rotateX(" + (-ny * 4.5).toFixed(2) + "deg) translateY(-4px)";
        var f1 = hb.querySelector(".hero-float.f1"), f2 = hb.querySelector(".hero-float.f2");
        if (f1) f1.style.transform = "translate3d(" + (-nx * 10).toFixed(1) + "px," + (-ny * 7).toFixed(1) + "px,0)";
        if (f2) f2.style.transform = "translate3d(" + (nx * 12).toFixed(1) + "px," + (ny * 8).toFixed(1) + "px,0)";
      }
    }, { passive: true });
  }
  window.addEventListener("mj:chat-updated", function () {
    var cb = document.getElementById("homeLiveFeed");
    if (cb) { cb.outerHTML = homeLiveFeedHtml(); if (window.RB_FX) window.RB_FX.refresh(); }
  });
  window.addEventListener("mj:live-updated", function () {
    var raw = location.hash || "#/";
    if (raw === "#/" || raw === "#" || raw === "") { var dr = document.getElementById("homeDiscussRail"); if (dr) dr.innerHTML = homeRailHtml(); if (window.RB_FX) window.RB_FX.refresh(); }
    else if (raw.indexOf("#/models") === 0 || raw.indexOf("#/radar") === 0) { var mc = document.getElementById("modelsContent"); if (mc) { mc.innerHTML = modelsContentHtml(); if (window.RB_FX) window.RB_FX.refresh(); } }
    else if (raw.indexOf("#/plugins") === 0) { var pc = document.getElementById("pluginsContent"); if (pc) pc.innerHTML = pluginsContentHtml(); if (window.RB_FX) window.RB_FX.refresh(); }
    else if (raw.indexOf("#/compare") === 0) renderCompare();
  });
  window.addEventListener("hashchange", function () { route(); setTimeout(observeReveals, 30); });
  initMotion(); route(); observeReveals();
})();
