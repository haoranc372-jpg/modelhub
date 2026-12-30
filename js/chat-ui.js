(function () {
  var st = { channel: "general", query: "", replyTo: null, modelCard: null, pickerOpen: false, pickerQuery: "", pickerSub: "all", root: null, lastCh: "", lastDeepKey: "", forceScroll: true, drafts: {}, sending: false, confirmDelId: "", confirmDelTimer: null, atBottom: true, unreadCount: 0, composingSearch: false };
  var T = function (zh, en) { return window.MJ_I18N ? window.MJ_I18N.t(zh, en) : zh; };
  var VND = function (n) { return window.MJ_I18N ? window.MJ_I18N.vendor(n) : n; };
  var CH_EN = {
    general: ["General", "Daily chat & version news"],
    "cn-models": ["CN Models", "DeepSeek, Qwen, Kimi, GLM, MiniMax & more"],
    "global-models": ["Global Models", "GPT, Claude, Gemini, Llama, Grok & more"],
    "coding-mcp": ["Coding & MCP", "Cursor, Claude Code, MCP servers & plugins"],
    prompts: ["Prompts & Workflows", "System prompts, Dify/n8n & multimodal tips"]
  };
  function chName(c) { return (window.MJ_I18N && window.MJ_I18N.isEn() && CH_EN[c.id]) ? CH_EN[c.id][0] : c.name; }
  function chDesc(c) { return (window.MJ_I18N && window.MJ_I18N.isEn() && CH_EN[c.id]) ? CH_EN[c.id][1] : (c.desc || ""); }
  var EMOJIS = ["👍", "🔥", "💡", "🎯", "👏", "🤔"];
  var CN_VENDOR_RE = /deepseek|qwen|alibaba|moonshot|kimi|zhipu|glm|minimax|tencent|hunyuan|bytedance|doubao|baidu|ernie|stepfun|baichuan|01-ai|yi|inclusionai|ling|sensetime|siliconflow|快手|字节|阿里|腾讯|智谱|百川|月之暗面|阶跃|零一/i;
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function fmtTime(ts) { var d = new Date(ts); if (isNaN(d.getTime())) return ""; return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function fmtFullTime(ts) { var d = new Date(ts); if (isNaN(d.getTime())) return ""; return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + " " + fmtTime(ts); }
  function dayLabel(ts) {
    var d = new Date(ts); if (isNaN(d.getTime())) return "";
    var now = new Date(), td = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var md = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    if (md === td) return T("今天", "Today");
    if (md === td - 86400000) return T("昨天", "Yesterday");
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function fmtBody(txt) {
    var s = esc(txt), blocks = [];
    s = s.replace(/```(?:[\w+-]*)\n?([\s\S]*?)```/g, function (_m, code) {
      var idx = blocks.length; blocks.push("<pre><code>" + code.replace(/\n$/, "") + "</code></pre>"); return "\u0000BLK" + idx + "\u0000";
    });
    s = s.replace(/`([^`\n]+)`/g, function (_m, code) {
      var idx = blocks.length; blocks.push("<code>" + code + "</code>"); return "\u0000BLK" + idx + "\u0000";
    });
    s = s.replace(/https?:\/\/[^\s<"'，。；：！？（）【】《》、\u4e00-\u9fff]+/g, function (url) {
      var clean = url, trail = "";
      var tm = clean.match(/([.,;:!?)\]]+)$/);
      if (tm) { trail = tm[1]; clean = clean.slice(0, -trail.length); }
      return clean ? '<a href="' + clean + '" target="_blank" rel="noopener noreferrer">' + clean + '</a>' + trail : url;
    })
      .replace(/(^|[\s(（])@([^\s@:：,，。!?！？]{1,20})/g, '$1<span class="chat-mention">@$2</span>')
      .replace(/\n/g, "<br>");
    return s.replace(/\u0000BLK(\d+)\u0000/g, function (_m, i) { return blocks[Number(i)] || ""; });
  }
  function colorOf(s) { var p = ["#334155", "#0f766e", "#1d4ed8", "#6d28d9", "#3f3f46", "#0369a1"], h = 0; s = String(s || "?"); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return p[h % p.length]; }
  function allModels() {
    var lv = window.LIVE_SYNC ? window.LIVE_SYNC.getData() : (window.OFFICIAL_MODELS_SNAPSHOT || {});
    var base = (lv.officialModels || []).slice(), seen = {};
    var logoMap = { deepseek: "deepseek", qwen: "qwen", moonshotai: "kimi", "z-ai": "zhipu", minimax: "hailuo", tencent: "yuanbao", "bytedance-seed": "doubao", baidu: "yiyan", stepfun: "yuewen", openai: "chatgpt", anthropic: "claude", google: "gemini", "meta-llama": "llama", meta: "llama", mistralai: "mistral", "x-ai": "grok", perplexity: "perplexity" };
    var cnKeys = ["deepseek", "qwen", "moonshotai", "z-ai", "minimax", "tencent", "bytedance-seed", "baidu", "stepfun", "inclusionai"];
    base.forEach(function (m) { seen[m.modelId || m.id] = true; seen[m.id] = true; });
    (lv.latestModels || []).forEach(function (m) {
      var key = m.modelId || m.id; if (!key || seen[key]) return;
      seen[key] = true;
      var vKey = String(key).split("/")[0];
      var maker = m.vendor || m.maker || vKey || "未知";
      var isCn = cnKeys.indexOf(vKey) !== -1 || CN_VENDOR_RE.test(maker + " " + key);
      base.push({
        id: "latest-" + String(key).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        modelId: key, name: m.name || key, maker: maker, cat: isCn ? "llm-cn" : "llm-global",
        logo: m.logo || (logoMap[vKey] ? ("./assets/logos-svg/" + logoMap[vKey] + ".svg") : ""),
        context: m.context || 0, inputPerM: m.inputPerM != null ? m.inputPerM : null,
        outputPerM: m.outputPerM != null ? m.outputPerM : null, desc: m.desc || m.summary || ""
      });
    });
    return base.concat((window.MEDIA_MODELS || []).map(function (m) {
      return Object.assign({}, m, { cat: m.mediaType === "video" ? "video" : "image" });
    }));
  }
  function allTools() {
    var allow = ["coding", "mcp", "browser", "client"];
    var base = (window.TOOLS || []).filter(function (t) { return allow.indexOf(t.cat) !== -1; }).slice(), seen = {};
    base.forEach(function (t) { seen[t.id] = true; });
    try {
      var raw = localStorage.getItem("mj_user_tools_v1"), ut = raw ? JSON.parse(raw) : [];
      if (Array.isArray(ut)) ut.forEach(function (t) { if (t && t.id && !seen[t.id]) { seen[t.id] = true; base.push(t); } });
    } catch (e) {}
    return base.map(function (t) {
      if (window.TOOL_LOGOS && window.TOOL_LOGOS[t.id]) return Object.assign({}, t, { logo: window.TOOL_LOGOS[t.id] });
      return t;
    });
  }
  function pickDiverse(list, n, keyFn) {
    var used = {}, out = [], rest = [];
    list.forEach(function (x) {
      var k = keyFn(x);
      if (out.length < n && !used[k]) { used[k] = true; out.push(x); } else rest.push(x);
    });
    return out.concat(rest).slice(0, n);
  }
  function catLabel(c) {
    var m = { coding: ["AI 编程", "AI Coding"], mcp: ["MCP", "MCP"], browser: ["浏览器插件", "Browser"], client: ["客户端/工作流", "Client / WF"], image: ["AI 绘图", "Image"], video: ["AI 视频", "Video"], audio: ["语音/音乐", "Audio"] };
    return m[c] ? T(m[c][0], m[c][1]) : T("工具", "Tool");
  }
  function priceLabel(p) {
    var m = { free: ["免费", "Free"], freemium: ["免费+付费", "Freemium"], paid: ["付费", "Paid"], open: ["开源", "Open"] };
    return m[p] ? T(m[p][0], m[p][1]) : T("详情", "Details");
  }
  function itemMetaLine(x) {
    if (x.mediaType) {
      return (x.mediaType === "video" ? T("视频", "Video") : T("生图", "Image")) + " · " + (x.resolution || "") + (x.isOpenWeight ? T(" · 开源", " · Open") : "");
    }
    if (x.cat === "llm-cn" || x.cat === "llm-global") {
      var ctx = x.context >= 1000000 ? Math.round(x.context / 1048576) + "M" : (x.context ? Math.round(x.context / 1024) + "K" : "—");
      var pr = (x.inputPerM === 0 && x.outputPerM === 0) ? T("免费", "Free") : (x.inputPerM != null ? "$" + x.inputPerM + "/M" : T("未公布", "N/A"));
      return ctx + " · " + pr;
    }
    return catLabel(x.cat) + " · " + priceLabel(x.price);
  }
  function makerSubs(list, allLabel) {
    var cnt = {};
    list.forEach(function (m) { var mk = m.maker || "其他"; cnt[mk] = (cnt[mk] || 0) + 1; });
    var keys = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a] || a.localeCompare(b); });
    return [{ k: "all", n: allLabel + " (" + list.length + ")" }].concat(keys.map(function (k) { return { k: "mk:" + k, n: VND(k === "其他" ? T("其他", "Other") : k) + " (" + cnt[k] + ")" }; }));
  }
  function matchSub(x, sub) {
    if (!sub || sub === "all") return true;
    if (sub.indexOf("mk:") === 0) return (x.maker || "其他") === sub.slice(3);
    if (sub === "llm-cn") return x.cat === "llm-cn" || (!!x.mediaType && x.region === "国产");
    if (sub === "llm-global") return x.cat === "llm-global" || (!!x.mediaType && x.region === "海外");
    if (sub === "wf") return ["client"].indexOf(x.cat) !== -1;
    if (sub === "mm") return !!x.mediaType || ["image", "video", "audio"].indexOf(x.cat) !== -1;
    return x.cat === sub;
  }
  function channelCardSpec(chId) {
    var ms = allModels(), cn = ms.filter(function (m) { return m.cat === "llm-cn" || (!!m.mediaType && m.region === "国产"); }), gl = ms.filter(function (m) { return m.cat === "llm-global" || (!!m.mediaType && m.region === "海外"); });
    var ts = allTools(), byMaker = function (x) { return x.maker || x.id; };
    if (chId === "cn-models") return {
      items: cn, subs: makerSubs(cn, T("全部国模", "All CN")),
      btnLabel: T("＋ 国模卡", "+ CN Card"), searchPlaceholder: T("搜索全部国产大模型版本...", "Search all CN model versions..."),
      railTitle: T("快捷插入国模卡", "Quick CN Model Cards"), railLinkHref: "#/cn-light", railLinkText: T("评分榜 →", "Rankings →"),
      quickItems: pickDiverse(cn, 6, byMaker),
      starters: [T("DeepSeek 和 Qwen 最新版写代码体感差别大吗？", "How do latest DeepSeek & Qwen compare for coding?"), T("国产模型里长上下文性价比最高的是哪款？", "Which CN model offers the best long-context value?"), T("聊聊你主力在用的国产模型和踩过的坑", "Share your daily CN model setup and lessons learned")]
    };
    if (chId === "global-models") return {
      items: gl, subs: makerSubs(gl, T("全部海外", "All Global")),
      btnLabel: T("＋ 海外模型卡", "+ Global Card"), searchPlaceholder: T("搜索全部海外大模型版本...", "Search all global model versions..."),
      railTitle: T("快捷插入海外模型卡", "Quick Global Model Cards"), railLinkHref: "#/compare", railLinkText: T("对比器 →", "Compare →"),
      quickItems: pickDiverse(gl, 6, byMaker),
      starters: [T("GPT、Claude、Gemini 最新旗舰版你更偏爱谁？", "Which flagship do you prefer: GPT, Claude, or Gemini?"), T("海外闭源模型里哪个的 Agent 稳定性最好？", "Which global closed model is most reliable for agents?"), T("分享一下你日常切模型的省钱搭配", "Share your cost-saving model routing combo")]
    };
    if (chId === "coding-mcp") {
      var dev = ts.filter(function (t) { return ["coding", "mcp", "browser", "client"].indexOf(t.cat) !== -1; });
      var cCnt = function (c) { return dev.filter(function (t) { return t.cat === c; }).length; };
      var devHot = dev.filter(function (t) { return (t.cat === "coding" || t.cat === "mcp") && t.hot; }).concat(dev.filter(function (t) { return t.cat === "coding" || t.cat === "mcp"; }));
      var dedup = devHot.filter(function (v, i, a) { return a.indexOf(v) === i; });
      return {
        items: dev,
        subs: [{ k: "all", n: T("全部", "All") + " (" + dev.length + ")" }, { k: "coding", n: T("AI 编程", "AI Coding") + " (" + cCnt("coding") + ")" }, { k: "mcp", n: "MCP (" + cCnt("mcp") + ")" }, { k: "browser", n: T("浏览器插件", "Browser") + " (" + cCnt("browser") + ")" }, { k: "client", n: T("客户端/工作流", "Client / WF") + " (" + cCnt("client") + ")" }],
        btnLabel: T("＋ 插件/MCP卡", "+ Plugin/MCP"), searchPlaceholder: T("搜索全部编程工具 / MCP / 插件...", "Search coding tools, MCP & plugins..."),
        railTitle: T("快捷插入编程与 MCP 卡", "Quick Dev & MCP Cards"), railLinkHref: "#/plugins", railLinkText: T("插件库 →", "Plugins →"),
        quickItems: pickDiverse(dedup, 6, function (x) { return x.id; }),
        starters: [T("你目前常驻开启哪几个 MCP Server？", "Which MCP servers do you keep enabled daily?"), T("Cursor / Claude Code / Windsurf 怎么搭最顺手？", "Best workflow combining Cursor, Claude Code & Windsurf?"), T("遇到什么 MCP 报错或工具配置坑？贴出来一起排查", "Hit an MCP config bug? Paste it here to debug")]
      };
    }
    if (chId === "prompts") {
      var pref = ["dify", "coze", "n8n", "cherry", "openrouter"];
      var wf = ts.filter(function (t) { return t.cat === "client"; }).sort(function (a, b) { var ia = pref.indexOf(a.id), ib = pref.indexOf(b.id); return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib); });
      var mm = ms.filter(function (m) { return !!m.mediaType; });
      var all = wf.concat(ms);
      return {
        items: all,
        subs: [{ k: "all", n: T("全部", "All") + " (" + all.length + ")" }, { k: "wf", n: T("工作流/客户端", "Workflows") + " (" + wf.length + ")" }, { k: "mm", n: T("生图/视频", "Image/Video") + " (" + mm.length + ")" }, { k: "llm-cn", n: T("国产模型", "CN LLMs") + " (" + cn.length + ")" }, { k: "llm-global", n: T("海外模型", "Global LLMs") + " (" + gl.length + ")" }],
        btnLabel: T("＋ 工作流/模型卡", "+ Workflow/Model"), searchPlaceholder: T("搜索工作流、多模态工具或大模型...", "Search workflows, media or LLMs..."),
        railTitle: T("快捷插入工作流/模型卡", "Quick Workflow & Model Cards"), railLinkHref: "#/plugins", railLinkText: T("插件库 →", "Plugins →"),
        quickItems: wf.slice(0, 2).concat(mm.slice(0, 1), pickDiverse(cn, 1, byMaker), pickDiverse(gl, 2, byMaker)),
        starters: [T("分享一个你觉得最稳的 System Prompt 结构", "Share your most reliable System Prompt structure"), T("用 Dify / n8n 编排 Agent 有什么提速技巧？", "Any tips for speeding up Dify / n8n agent flows?"), T("生图/视频提示词怎么写更容易保持一致性？", "How do you keep consistency in image/video prompts?")]
      };
    }
    return {
      items: ms,
      subs: [{ k: "all", n: T("全部模型", "All Models") + " (" + ms.length + ")" }, { k: "llm-cn", n: T("国产", "CN") + " (" + cn.length + ")" }, { k: "llm-global", n: T("海外", "Global") + " (" + gl.length + ")" }].concat(makerSubs(ms, "").slice(1, 9)),
      btnLabel: T("＋ 模型卡", "+ Model Card"), searchPlaceholder: T("搜索全部国内外模型版本...", "Search all CN & global models..."),
      railTitle: T("快捷插入模型卡", "Quick Model Cards"), railLinkHref: "#/models", railLinkText: T("全部模型 →", "All Models →"),
      quickItems: pickDiverse(cn, 3, byMaker).concat(pickDiverse(gl, 3, byMaker)),
      starters: [T("最近哪款新发布的大模型最让你惊喜？", "Which recent model release surprised you most?"), T("贴出你今天在用的模型卡，聊聊真实感受", "Attach the model you're using today and share feedback"), T("国内外模型日常混用，你分别是怎么分工的？", "How do you split tasks between CN and global models?")]
    };
  }
  function provBadge(p) {
    if (p === "github") return '<span class="prov-pill github">GitHub</span>';
    if (p === "google") return '<span class="prov-pill google">Google</span>';
    return '<span class="prov-pill guest">' + T("访客 · 仅本机可见", "Guest · Local only") + '</span>';
  }
  function avatarHtml(uName, uAv) {
    return uAv ? '<img class="chat-av" src="' + esc(uAv) + '" alt="" width="34" height="34" loading="lazy">' : '<span class="chat-av chat-av-fb" style="background:' + colorOf(uName) + '">' + esc((uName || "?").charAt(0).toUpperCase()) + '</span>';
  }
  function makeCardObj(m) {
    return { id: m.id, modelId: m.modelId || "", name: m.name, maker: m.maker, logo: m.logo, meta: itemMetaLine(m), cat: m.cat, region: m.region || "", mediaType: m.mediaType || "" };
  }
  function msgHtml(m, curUser) {
    var quote = m.replyTo
      ? (m.replyTo.id
        ? '<button type="button" class="chat-quote" data-chat-jump="' + esc(m.replyTo.id) + '" title="' + T("定位原消息", "Jump to message") + '"><b>' + esc(m.replyTo.userName) + '</b>：' + esc(m.replyTo.snippet) + '</button>'
        : '<div class="chat-quote"><b>' + esc(m.replyTo.userName) + '</b>：' + esc(m.replyTo.snippet) + '</div>')
      : "";
    var mc = "";
    if (m.modelCard) {
      var cActs = "";
      if (m.modelCard.cat === "llm-cn" || (m.modelCard.mediaType && m.modelCard.region === "国产")) cActs += '<a href="#/cn-light">' + T("去打分", "Rate") + '</a>';
      if (m.modelCard.cat === "llm-cn" || m.modelCard.cat === "llm-global" || m.modelCard.mediaType) cActs += '<a href="#/compare?ids=' + esc(m.modelCard.id) + '">' + T("去对比", "Compare") + '</a>';
      var mcSub = [VND(m.modelCard.maker), m.modelCard.meta].filter(Boolean).join(" · ");
      mc = '<div class="chat-embed-row"><a class="chat-model-embed" href="#/tool/' + esc(m.modelCard.id) + '">' + (m.modelCard.logo ? '<img src="' + esc(m.modelCard.logo) + '" alt="" width="24" height="24">' : '') + '<div><b>' + esc(m.modelCard.name) + '</b><small>' + esc(mcSub) + '</small></div><span>' + T("查看详情 →", "Details →") + '</span></a>' + (cActs ? '<div class="chat-embed-acts">' + cActs + '</div>' : "") + '</div>';
    }
    var rMap = m.reactions || {};
    var reactHtml = EMOJIS.map(function (em) {
      var arr = rMap[em] || [], on = curUser && arr.indexOf(curUser.id) !== -1;
      return '<button type="button" class="react-chip' + (on ? " on" : "") + (arr.length ? " has" : "") + '" data-chat-react="' + em + '" data-mid="' + esc(m.id) + '">' + em + (arr.length ? ' <b>' + arr.length + '</b>' : '') + '</button>';
    }).join("");
    var isDelConfirm = st.confirmDelId === m.id;
    var isAdmin = !!(window.AUTH_HUB && window.AUTH_HUB.isAdmin && window.AUTH_HUB.isAdmin());
    var isCloudMsg = String(m.id || "").indexOf("m-") !== 0 && String(m.id || "").indexOf("sys-") !== 0;
    var delBtn = ((curUser && m.userId === curUser.id) || (isAdmin && isCloudMsg)) ? '<button type="button" class="msg-act' + (isDelConfirm ? " msg-del-confirm" : "") + '" data-chat-del="' + esc(m.id) + '">' + (isDelConfirm ? T("确认撤回?", "Confirm?") : T("撤回", "Delete")) + '</button>' : "";
    var mentionBtn = '<button type="button" class="msg-act" data-chat-mention="' + esc(m.userName) + '">@TA</button>';
    var copyBtn = m.content ? '<button type="button" class="msg-act" data-chat-copy="' + esc(m.id) + '">' + T("复制", "Copy") + '</button>' : "";
    var reportBtn = '<button type="button" class="msg-act msg-report" data-chat-report="' + esc(m.id) + '">' + T("举报", "Report") + '</button>';
    return '<div class="chat-msg" data-mid="' + esc(m.id) + '">' + avatarHtml(m.userName, m.userAvatar) + '<div class="chat-msg-body">' +
      '<div class="chat-msg-head"><b>' + esc(m.userName) + '</b>' + provBadge(m.userProvider) + '<span class="chat-ts" title="' + esc(fmtFullTime(m.createdAt)) + '">' + fmtTime(m.createdAt) + '</span>' +
      '<span class="chat-msg-acts">' + mentionBtn + '<button type="button" class="msg-act" data-chat-reply="' + esc(m.id) + '">' + T("回复", "Reply") + '</button>' + copyBtn + reportBtn + delBtn + '</span></div>' +
      quote + (m.content ? '<div class="chat-text">' + fmtBody(m.content) + '</div>' : "") + mc +
      '<div class="chat-reacts">' + reactHtml + '</div></div></div>';
  }
  function streamInnerHtml(chMsgs, spec, u) {
    var q = st.query.trim().toLowerCase();
    var list = chMsgs.filter(function (m) { return !q || [m.content, m.userName, m.modelCard ? m.modelCard.name : ""].join(" ").toLowerCase().indexOf(q) !== -1; });
    if (list.length) {
      var prevDay = "";
      return list.map(function (m) {
        var dl = dayLabel(m.createdAt), sep = "";
        if (dl && dl !== prevDay) { prevDay = dl; sep = '<div class="chat-day-sep"><span>' + esc(dl) + '</span></div>'; }
        return sep + msgHtml(m, u);
      }).join("");
    }
    if (q) {
      return '<div class="empty chat-empty-box"><p>' + T("没有匹配「" + esc(st.query) + "」的消息", 'No messages matching "' + esc(st.query) + '"') + '</p><button type="button" class="btn btn-ghost btn-sm" data-chat-clear-q>' + T("清空筛选", "Clear filter") + '</button></div>';
    }
    return '<div class="empty chat-empty-box"><p>' + T("暂无消息，发第一句话或选下方话题开场。", "No messages yet. Say hi or pick a starter below.") + '</p><div class="chat-starters">' +
      (spec.starters || []).map(function (s) { return '<button type="button" class="starter-chip" data-chat-starter="' + esc(s) + '">' + esc(s) + '</button>'; }).join("") +
      '</div></div>';
  }
  function pickerHtml() {
    if (!st.pickerOpen) return "";
    var spec = channelCardSpec(st.channel);
    var q = st.pickerQuery.trim().toLowerCase();
    var hits = spec.items.filter(function (m) {
      if (!matchSub(m, st.pickerSub)) return false;
      return !q || [m.name, m.maker, m.modelId || m.id, m.desc || ""].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var cntText = (q || st.pickerSub !== "all") ? T("匹配 " + hits.length + " / " + spec.items.length + " 款", hits.length + " / " + spec.items.length + " matched") : T("共 " + spec.items.length + " 款", spec.items.length + " items");
    var tabsHtml = (spec.subs || []).map(function (sb) {
      return '<button type="button" class="mp-tab' + (st.pickerSub === sb.k ? " active" : "") + '" data-chat-psub="' + esc(sb.k) + '">' + esc(sb.n) + '</button>';
    }).join("");
    return '<div class="model-picker-pop"><div class="mp-head"><input id="chatPickerSearch" type="search" placeholder="' + esc(spec.searchPlaceholder) + '" value="' + esc(st.pickerQuery) + '"><span class="mp-meta" id="chatPickerMeta">' + esc(cntText) + '</span><button type="button" class="icon-btn" data-chat-picker-close>&times;</button></div>' +
      (tabsHtml ? '<div class="mp-tabs">' + tabsHtml + '</div>' : "") +
      '<div class="mp-list" id="chatPickerList">' +
      (hits.length ? hits.map(function (m) {
        return '<button type="button" class="mp-item" data-chat-pick-model="' + esc(m.id) + '">' + (m.logo ? '<img src="' + esc(m.logo) + '" alt="" width="20" height="20" loading="lazy">' : '') + '<b>' + esc(m.name) + '</b><small>' + esc(VND(m.maker)) + ' · ' + esc(itemMetaLine(m)) + '</small></button>';
      }).join("") : '<div class="empty" style="padding:14px">' + T("当前筛选下没有匹配的卡片", "No matching cards") + '</div>') + '</div></div>';
  }
  function render(container, opts) {
    st.root = container || st.root; if (!st.root || !window.AUTH_HUB) return;
    var hub = window.AUTH_HUB, u = hub.getUser(), chs = hub.getChannels();
    var prevInp = document.getElementById("chatInput");
    var wasInputFocused = document.activeElement === prevInp;
    var selS = (prevInp && prevInp.selectionStart != null) ? prevInp.selectionStart : null;
    var selE = (prevInp && prevInp.selectionEnd != null) ? prevInp.selectionEnd : null;
    if (prevInp && st.lastCh) st.drafts[st.lastCh] = prevInp.value;
    if (opts && opts.key && opts.key !== st.lastDeepKey) {
      st.lastDeepKey = opts.key;
      if (opts.ch && chs.some(function (c) { return c.id === opts.ch; })) { st.channel = opts.ch; st.pickerOpen = false; st.pickerQuery = ""; st.pickerSub = "all"; st.forceScroll = true; }
      if (opts.card) {
        var found = allModels().concat(allTools()).find(function (x) { return x.id === opts.card; });
        if (found) st.modelCard = makeCardObj(found);
      }
    }
    var curCh = chs.find(function (c) { return c.id === st.channel; }) || chs[0];
    var prevStream = document.getElementById("chatStream");
    var wasNearBottom = !prevStream || (prevStream.scrollHeight - prevStream.scrollTop - prevStream.clientHeight < 80);
    var savedScroll = prevStream ? prevStream.scrollTop : 0;
    var chMsgs = hub.getMessages(curCh.id);
    var authors = {}; chMsgs.forEach(function (m) { authors[m.userId] = true; });
    var chStats = chMsgs.length ? T(chMsgs.length + " 条消息 · " + Object.keys(authors).length + " 位参与", chMsgs.length + " msgs · " + Object.keys(authors).length + " users") : T("等待第一条发言", "No messages yet");
    var modePill = hub.isCloudReady() ? '<span class="live-badge"><i class="live-dot"></i>' + T("全网实时在线", "Live Sync") + '</span>' : '<span class="live-badge"><i class="live-dot syncing"></i>' + T("离线预览模式", "Offline Preview") + '</span>';
    var accCard = u
      ? '<div class="chat-acc">' + avatarHtml(u.name, u.avatar) + '<div><b>' + esc(u.name) + '</b>' + provBadge(u.provider) + '</div></div><button type="button" class="btn btn-ghost btn-sm" style="width:100%" data-auth-logout>' + T("退出登录", "Sign out") + '</button>'
      : '<p style="font-size:12.5px;color:var(--sub);margin:0 0 10px">' + T("登录后可发言、回应与引用。", "Sign in to post, react, and reply.") + '</p><button type="button" class="btn btn-primary btn-sm" style="width:100%" data-open-auth>' + T("登录 / 昵称体验", "Sign in / Guest") + '</button>';
    var spec = channelCardSpec(curCh.id);
    var streamHtml = streamInnerHtml(chMsgs, spec, u);
    var hotMap = {};
    chMsgs.forEach(function (m) { if (m.modelCard && m.modelCard.id) { var k = m.modelCard.id; hotMap[k] = hotMap[k] || { card: m.modelCard, n: 0 }; hotMap[k].n++; } });
    var hotCards = Object.keys(hotMap).map(function (k) { return hotMap[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 4);
    var hotPanel = hotCards.length ? '<div class="rail-panel"><div class="rail-head"><h3>' + T("本频道热议卡片", "Trending Cards") + '</h3></div><div class="chat-hot-models">' +
      hotCards.map(function (h) { return '<a class="chat-hm-btn" href="#/tool/' + esc(h.card.id) + '">' + (h.card.logo ? '<img src="' + esc(h.card.logo) + '" alt="" width="18" height="18">' : '') + '<span>' + esc(h.card.name) + '</span><small style="margin-left:auto;color:var(--muted)">' + h.n + '</small></a>'; }).join("") +
      '</div></div>' : "";
    st.root.innerHTML = '<div class="wrap" style="padding-top:22px;padding-bottom:48px"><div class="chat-shell">' +
      '<aside class="chat-channels"><div class="side-title">' + T("聊天频道", "Channels") + '</div>' + chs.map(function (c) {
        var cnt = hub.getMessages(c.id).length;
        return '<button type="button" class="chat-ch-btn' + (c.id === curCh.id ? " active" : "") + '" data-chat-ch="' + esc(c.id) + '"><span># ' + esc(chName(c)) + '</span><small>' + cnt + '</small></button>';
      }).join("") + '<a class="chat-ch-link" href="#/cn-light">🏆 ' + T("国模之光评分 →", "Rate CN Models →") + '</a></aside>' +
      '<section class="chat-main"><div class="chat-head"><div><h1># ' + esc(chName(curCh)) + '</h1><p>' + esc(chDesc(curCh)) + ' <span class="chat-ch-meta">· ' + esc(chStats) + '</span></p></div><div class="chat-head-r">' + modePill + '<input id="chatSearchInput" type="search" placeholder="' + T("筛选当前频道消息...", "Filter messages...") + '" value="' + esc(st.query) + '"></div></div>' +
      '<div class="chat-stream-wrap"><div class="chat-stream" id="chatStream">' + streamHtml + '</div><button type="button" class="chat-jump-btn" id="chatJumpBottom" data-chat-bottom hidden>↓ ' + T("回到最新", "Jump to latest") + '</button></div>' +
      '<div class="chat-compose-wrap">' + pickerHtml() +
        (st.replyTo ? '<div class="compose-chip">' + T("回复 ", "Replying to ") + '<b>' + esc(st.replyTo.userName) + '</b>：' + esc(st.replyTo.snippet) + '<button type="button" data-chat-unreply>&times;</button></div>' : "") +
        (st.modelCard ? '<div class="compose-chip">' + T("已附带卡片：", "Attached: ") + '<b>' + esc(st.modelCard.name) + '</b><button type="button" data-chat-unmodel>&times;</button></div>' : "") +
        '<form class="chat-composer" id="chatComposeForm"><button type="button" class="btn btn-ghost btn-sm" data-chat-picker title="' + T("插入对应频道全部卡片", "Attach a card") + '">' + esc(spec.btnLabel) + '</button>' +
        '<textarea id="chatInput" rows="1" maxlength="1000" placeholder="' + (u ? T("在 #" + chName(curCh) + " 发消息…（Enter 发送，Shift+Enter 换行）", "Message #" + chName(curCh) + "... (Enter to send, Shift+Enter newline)") : T("登录后发言…", "Sign in to chat...")) + '"></textarea>' +
        '<button type="submit" class="btn btn-primary btn-sm" id="chatSendBtn"' + (st.sending ? " disabled" : "") + '>' + (st.sending ? T("发送中…", "Sending...") : T("发送", "Send")) + '</button></form>' +
        '<div class="chat-rule-note chat-rule-row"><span>' + T("严禁发布破解、翻墙、违规 API 或盗版额度（已启用 2 秒频控与敏感词拦截）· ", "No cracks, bypasses, or pirated APIs (2s cooldown & auto-filter active) · ") + '<a href="#/legal">' + T("合规与免责声明", "Legal") + '</a></span><span class="chat-char-cnt" id="chatCharCnt">0 / 1000</span></div></div></section>' +
      '<aside class="chat-rail"><div class="rail-panel"><div class="rail-head"><h3>' + T("当前账号", "Account") + '</h3></div>' + accCard + '</div>' + hotPanel +
      '<div class="rail-panel"><div class="rail-head"><h3>' + esc(spec.railTitle) + '</h3><a href="' + esc(spec.railLinkHref) + '">' + esc(spec.railLinkText) + '</a></div><div class="chat-hot-models">' +
        spec.quickItems.map(function (m) { return '<button type="button" class="chat-hm-btn" data-chat-pick-model="' + esc(m.id) + '">' + (m.logo ? '<img src="' + esc(m.logo) + '" alt="" width="18" height="18">' : '') + '<span>' + esc(m.name) + '</span></button>'; }).join("") +
        '<button type="button" class="chat-rail-all" data-chat-picker>' + T("展开全部 " + spec.items.length + " 款 →", "View all " + spec.items.length + " →") + '</button>' +
      '</div></div></aside></div></div>';
    var stream = document.getElementById("chatStream");
    if (stream) {
      if (st.forceScroll || st.lastCh !== curCh.id || wasNearBottom) stream.scrollTop = stream.scrollHeight;
      else stream.scrollTop = savedScroll;
      st.atBottom = (stream.scrollHeight - stream.scrollTop - stream.clientHeight) < 80;
      stream.addEventListener("scroll", updateJumpBtn, { passive: true });
      updateJumpBtn();
    }
    var inp = document.getElementById("chatInput");
    if (inp) {
      inp.value = st.drafts[curCh.id] || "";
      autoResize(inp); syncCharCnt(inp);
      if (wasInputFocused && !st.pickerOpen) {
        inp.focus();
        if (selS != null && selE != null) { try { inp.setSelectionRange(Math.min(selS, inp.value.length), Math.min(selE, inp.value.length)); } catch (e) {} }
      }
    }
    st.lastCh = curCh.id; st.forceScroll = false;
  }
  function ensureAuth() {
    if (window.AUTH_HUB && window.AUTH_HUB.getUser()) return true;
    var am = document.getElementById("authModal"); if (am) { am.classList.add("open"); am.setAttribute("aria-hidden", "false"); }
    return false;
  }
  function autoResize(inp) {
    if (!inp) return;
    inp.style.height = "auto";
    inp.style.height = Math.min(110, Math.max(38, inp.scrollHeight)) + "px";
  }
  function updateJumpBtn() {
    var stream = document.getElementById("chatStream"), btn = document.getElementById("chatJumpBottom");
    if (!stream || !btn) return;
    var gap = stream.scrollHeight - stream.scrollTop - stream.clientHeight;
    st.atBottom = gap < 80;
    btn.hidden = st.atBottom;
  }
  function refreshStreamOnly() {
    var stream = document.getElementById("chatStream");
    if (!stream || !window.AUTH_HUB) return;
    stream.innerHTML = streamInnerHtml(window.AUTH_HUB.getMessages(st.channel), channelCardSpec(st.channel), window.AUTH_HUB.getUser());
    stream.scrollTop = stream.scrollHeight;
    updateJumpBtn();
  }
  function copyMsg(text) {
    var done = function () { if (window.MJ_TOAST) window.MJ_TOAST(T("已复制消息", "Copied")); };
    var fallback = function () {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.cssText = "position:fixed;left:-9999px;opacity:0";
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) done(); else if (window.MJ_TOAST) window.MJ_TOAST(T("复制失败，请手动选中复制", "Copy failed"));
      } catch (e) { if (window.MJ_TOAST) window.MJ_TOAST(T("复制失败，请手动选中复制", "Copy failed")); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }
  function syncCharCnt(inp) {
    var cc = document.getElementById("chatCharCnt"), ln = inp ? inp.value.length : 0;
    if (cc) { cc.textContent = ln + " / 1000"; cc.classList.toggle("warn", ln >= 850); }
  }
  function updatePickerPop() {
    var pop = document.querySelector(".model-picker-pop");
    if (!pop) return;
    pop.outerHTML = pickerHtml();
    var inp = document.getElementById("chatPickerSearch");
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  function bindEvents() {
    document.addEventListener("click", function (e) {
      if (!st.root || !document.getElementById("chatStream")) return;
      if (st.pickerOpen && !e.target.closest(".model-picker-pop") && !e.target.closest("[data-chat-picker]")) { st.pickerOpen = false; render(); return; }
      var ch = e.target.closest("[data-chat-ch]"); if (ch) {
        st.channel = ch.getAttribute("data-chat-ch"); st.replyTo = null; st.pickerOpen = false; st.pickerQuery = ""; st.pickerSub = "all"; st.forceScroll = true; st.confirmDelId = "";
        if (window.history && history.replaceState) history.replaceState(null, "", "#/chat?ch=" + encodeURIComponent(st.channel));
        render(); return;
      }
      if (e.target.closest("[data-chat-bottom]")) {
        var bs = document.getElementById("chatStream");
        if (bs) { bs.scrollTo({ top: bs.scrollHeight, behavior: "smooth" }); }
        return;
      }
      if (e.target.closest("[data-chat-clear-q]")) {
        st.query = ""; var siClr = document.getElementById("chatSearchInput"); if (siClr) { siClr.value = ""; siClr.focus(); }
        refreshStreamOnly(); return;
      }
      var jp = e.target.closest("[data-chat-jump]"); if (jp) {
        var jid = jp.getAttribute("data-chat-jump"), elJ = Array.prototype.find.call(document.querySelectorAll(".chat-msg"), function (n) { return n.getAttribute("data-mid") === jid; });
        if (elJ) {
          elJ.scrollIntoView({ behavior: "smooth", block: "center" });
          elJ.classList.remove("chat-msg-flash"); void elJ.offsetWidth; elJ.classList.add("chat-msg-flash");
          setTimeout(function () { elJ.classList.remove("chat-msg-flash"); }, 1600);
        } else if (window.MJ_TOAST) window.MJ_TOAST(T("原消息不在当前列表中", "Original message is not in current view"));
        return;
      }
      if (e.target.closest("[data-chat-picker]")) { st.pickerOpen = !st.pickerOpen; render(); if (st.pickerOpen) { var pi = document.getElementById("chatPickerSearch"); if (pi) pi.focus(); } return; }
      if (e.target.closest("[data-chat-picker-close]")) { st.pickerOpen = false; render(); return; }
      var ps = e.target.closest("[data-chat-psub]"); if (ps) { st.pickerSub = ps.getAttribute("data-chat-psub"); updatePickerPop(); return; }
      var pm = e.target.closest("[data-chat-pick-model]"); if (pm) {
        var m = allModels().concat(allTools()).find(function (x) { return x.id === pm.getAttribute("data-chat-pick-model"); });
        if (m) { st.modelCard = makeCardObj(m); st.pickerOpen = false; render(); var ci = document.getElementById("chatInput"); if (ci) ci.focus(); }
        return;
      }
      var mt = e.target.closest("[data-chat-mention]"); if (mt) {
        var name = mt.getAttribute("data-chat-mention"), inpM = document.getElementById("chatInput");
        if (inpM) { var pre = inpM.value && !/\s$/.test(inpM.value) ? " " : ""; inpM.value += pre + "@" + name + " "; st.drafts[st.channel] = inpM.value; autoResize(inpM); syncCharCnt(inpM); inpM.focus(); }
        return;
      }
      var cp = e.target.closest("[data-chat-copy]"); if (cp) {
        var cm = window.AUTH_HUB.getMessages(st.channel).find(function (x) { return x.id === cp.getAttribute("data-chat-copy"); });
        if (cm && cm.content) copyMsg(cm.content);
        return;
      }
      var stBtn = e.target.closest("[data-chat-starter]"); if (stBtn) {
        var inpS = document.getElementById("chatInput");
        if (inpS) { inpS.value = stBtn.getAttribute("data-chat-starter"); st.drafts[st.channel] = inpS.value; autoResize(inpS); syncCharCnt(inpS); inpS.focus(); }
        return;
      }
      if (e.target.closest("[data-chat-unreply]")) { st.replyTo = null; render(); return; }
      if (e.target.closest("[data-chat-unmodel]")) { st.modelCard = null; render(); return; }
      var rp = e.target.closest("[data-chat-reply]"); if (rp) {
        var rm = window.AUTH_HUB.getMessages(st.channel).find(function (x) { return x.id === rp.getAttribute("data-chat-reply"); });
        if (rm) { st.replyTo = { id: rm.id, userName: rm.userName, snippet: String(rm.content || (rm.modelCard ? rm.modelCard.name : "")).slice(0, 42) }; render(); var ci2 = document.getElementById("chatInput"); if (ci2) ci2.focus(); }
        return;
      }
      var dl = e.target.closest("[data-chat-del]"); if (dl) {
        var dId = dl.getAttribute("data-chat-del");
        if (st.confirmDelId !== dId) {
          st.confirmDelId = dId; clearTimeout(st.confirmDelTimer);
          st.confirmDelTimer = setTimeout(function () { if (st.confirmDelId === dId) { st.confirmDelId = ""; if (document.getElementById("chatStream")) refreshStreamOnly(); } }, 3500);
          refreshStreamOnly(); return;
        }
        st.confirmDelId = ""; clearTimeout(st.confirmDelTimer);
        window.AUTH_HUB.deleteMessage(st.channel, dId).then(function (res) {
          if (res && res.ok) { if (window.MJ_TOAST) window.MJ_TOAST(T("已撤回消息", "Message deleted")); }
          else if (window.MJ_TOAST) window.MJ_TOAST(T("撤回失败：", "Delete failed: ") + ((res && res.error && res.error.message) || T("请稍后重试", "Please retry")));
        });
        return;
      }
      var rpMsg = e.target.closest("[data-chat-report]"); if (rpMsg) {
        var rMid = rpMsg.getAttribute("data-chat-report");
        var rItem = (window.AUTH_HUB.getMessages(st.channel) || []).find(function (x) { return x.id === rMid; });
        var contact = (window.SITE_CONFIG && window.SITE_CONFIG.ads && window.SITE_CONFIG.ads.contact) || "haoranc372@gmail.com";
        var subj = "[聊天举报] #" + st.channel + " " + rMid;
        var body = "频道：#" + st.channel + "\n消息 ID：" + rMid + "\n发送者：" + (rItem ? rItem.userName : "未知") + "\n发送时间：" + (rItem ? fmtFullTime(rItem.createdAt) : "未知") + "\n消息摘要：" + (rItem ? String(rItem.content || (rItem.modelCard ? rItem.modelCard.name : "")).slice(0, 120) : "") + "\n\n【举报原因（破解/翻墙/违规API/盗版额度/广告引流等）】：\n";
        if (window.MJ_FEEDBACK) {
          var snipChat = rItem ? String(rItem.content || (rItem.modelCard ? rItem.modelCard.name : "")).slice(0, 120) : "";
          window.MJ_FEEDBACK({ title: T("举报聊天消息", "Report Message"), subject: subj, body: body, reportMeta: { kind: "chat", targetId: st.channel, itemId: rMid, snippet: snipChat } });
        } else {
          window.location.href = "mailto:" + encodeURIComponent(contact) + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
          if (window.MJ_TOAST) window.MJ_TOAST(T("已打开举报邮件，核实后 24 小时内处理", "Report email opened"));
        }
        return;
      }
      var rc = e.target.closest("[data-chat-react]"); if (rc) {
        if (!ensureAuth()) return;
        window.AUTH_HUB.toggleReaction(st.channel, rc.getAttribute("data-mid"), rc.getAttribute("data-chat-react")).then(function (r) {
          if (r && !r.ok && r.error && r.error.message && window.MJ_TOAST) window.MJ_TOAST(r.error.message);
        });
        return;
      }
    });
    document.addEventListener("input", function (e) {
      if (e.target.id === "chatSearchInput") { st.query = e.target.value; refreshStreamOnly(); }
      if (e.target.id === "chatPickerSearch") { st.pickerQuery = e.target.value; updatePickerPop(); }
      if (e.target.id === "chatInput") { st.drafts[st.channel] = e.target.value; autoResize(e.target); syncCharCnt(e.target); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && st.pickerOpen && document.getElementById("chatStream")) { st.pickerOpen = false; render(); return; }
      if (e.target.id === "chatInput" && e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault(); var form = document.getElementById("chatComposeForm"); if (form) form.requestSubmit();
      }
    });
    document.addEventListener("submit", function (e) {
      if (e.target.id !== "chatComposeForm") return;
      e.preventDefault(); if (st.sending || !ensureAuth()) return;
      var inp = document.getElementById("chatInput"), val = inp ? inp.value.trim() : "";
      if (!val && !st.modelCard) { if (window.MJ_TOAST) window.MJ_TOAST(T("请输入内容或附带模型卡", "Enter a message or attach a card")); return; }
      st.sending = true;
      var sendBtn = document.getElementById("chatSendBtn");
      if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = T("发送中…", "Sending..."); }
      var chNow = st.channel;
      window.AUTH_HUB.sendMessage(chNow, { content: val, replyTo: st.replyTo, modelCard: st.modelCard }).then(function (res) {
        st.sending = false;
        if (res && res.ok) {
          st.drafts[chNow] = "";
          var curInp = document.getElementById("chatInput");
          if (curInp && st.channel === chNow) curInp.value = "";
          st.replyTo = null; st.modelCard = null; st.forceScroll = true;
        }
        else if (window.MJ_TOAST) window.MJ_TOAST(T("发送失败：", "Send failed: ") + ((res && res.error && res.error.message) || T("请先登录后重试", "Please sign in and retry")));
        if (document.getElementById("chatStream")) render();
      }, function () {
        st.sending = false;
        if (window.MJ_TOAST) window.MJ_TOAST(T("网络异常，请重试", "Network error"));
        if (document.getElementById("chatStream")) render();
      });
    });
    window.addEventListener("mj:chat-updated", function () { if (document.getElementById("chatStream")) render(); });
    window.addEventListener("mj:auth-changed", function () {
      st.confirmDelId = ""; clearTimeout(st.confirmDelTimer);
      if (document.getElementById("chatStream")) render();
    });
    window.addEventListener("mj:live-updated", function () { if (document.getElementById("chatStream")) render(); });
  }
  window.CHAT_UI = { render: render, ensureAuth: ensureAuth, bindEvents: bindEvents };
  bindEvents();
})();
