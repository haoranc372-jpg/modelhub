(function () {
  var st = { channel: "general", query: "", replyTo: null, modelCard: null, pickerOpen: false, pickerQuery: "", pickerSub: "all", root: null, lastCh: "", lastDeepKey: "", forceScroll: true };
  var EMOJIS = ["👍", "🔥", "💡", "🎯", "👏", "🤔"];
  var CN_VENDOR_RE = /deepseek|qwen|alibaba|moonshot|kimi|zhipu|glm|minimax|tencent|hunyuan|bytedance|doubao|baidu|ernie|stepfun|baichuan|01-ai|yi|inclusionai|ling|sensetime|siliconflow|快手|字节|阿里|腾讯|智谱|百川|月之暗面|阶跃|零一/i;
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function fmtTime(ts) { var d = new Date(ts); if (isNaN(d.getTime())) return ""; return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function fmtFullTime(ts) { var d = new Date(ts); if (isNaN(d.getTime())) return ""; return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + " " + fmtTime(ts); }
  function dayLabel(ts) {
    var d = new Date(ts); if (isNaN(d.getTime())) return "";
    var now = new Date(), td = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var md = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    if (md === td) return "今天";
    if (md === td - 86400000) return "昨天";
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function fmtBody(txt) {
    var s = esc(txt), blocks = [];
    s = s.replace(/```(?:[\w+-]*)\n?([\s\S]*?)```/g, function (_m, code) {
      var idx = blocks.length; blocks.push("<pre><code>" + code.replace(/\n$/, "") + "</code></pre>"); return "\u0000BLK" + idx + "\u0000";
    });
    s = s.replace(/`([^`\n]+)`/g, "<code>$1</code>")
      .replace(/(https?:\/\/[^\s<"]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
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
  var CAT_LABEL = { coding: "AI 编程", mcp: "MCP", browser: "浏览器插件", client: "客户端/工作流", image: "AI 绘图", video: "AI 视频", audio: "语音/音乐" };
  var PRICE_LABEL = { free: "免费", freemium: "免费+付费", paid: "付费", open: "开源" };
  function itemMetaLine(x) {
    if (x.mediaType) {
      return (x.mediaType === "video" ? "视频" : "生图") + " · " + (x.resolution || "") + (x.isOpenWeight ? " · 开源" : "");
    }
    if (x.cat === "llm-cn" || x.cat === "llm-global") {
      var ctx = x.context >= 1000000 ? Math.round(x.context / 1048576) + "M" : (x.context ? Math.round(x.context / 1024) + "K" : "—");
      var pr = (x.inputPerM === 0 && x.outputPerM === 0) ? "免费" : (x.inputPerM != null ? "$" + x.inputPerM + "/M" : "未公布");
      return ctx + " · " + pr;
    }
    return (CAT_LABEL[x.cat] || "工具") + " · " + (PRICE_LABEL[x.price] || "详情");
  }
  function makerSubs(list, allLabel) {
    var cnt = {};
    list.forEach(function (m) { var mk = m.maker || "其他"; cnt[mk] = (cnt[mk] || 0) + 1; });
    var keys = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a] || a.localeCompare(b); });
    return [{ k: "all", n: allLabel + " (" + list.length + ")" }].concat(keys.map(function (k) { return { k: "mk:" + k, n: k + " (" + cnt[k] + ")" }; }));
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
      items: cn, subs: makerSubs(cn, "全部国模"),
      btnLabel: "＋ 国模卡", searchPlaceholder: "搜索全部国产大模型版本...",
      railTitle: "快捷插入国模卡", railLinkHref: "#/cn-light", railLinkText: "评分榜 →",
      quickItems: pickDiverse(cn, 6, byMaker),
      starters: ["DeepSeek 和 Qwen 最新版写代码体感差别大吗？", "国产模型里长上下文性价比最高的是哪款？", "聊聊你主力在用的国产模型和踩过的坑"]
    };
    if (chId === "global-models") return {
      items: gl, subs: makerSubs(gl, "全部海外"),
      btnLabel: "＋ 海外模型卡", searchPlaceholder: "搜索全部海外大模型版本...",
      railTitle: "快捷插入海外模型卡", railLinkHref: "#/compare", railLinkText: "对比器 →",
      quickItems: pickDiverse(gl, 6, byMaker),
      starters: ["GPT、Claude、Gemini 最新旗舰版你更偏爱谁？", "海外闭源模型里哪个的 Agent 稳定性最好？", "分享一下你日常切模型的省钱搭配"]
    };
    if (chId === "coding-mcp") {
      var dev = ts.filter(function (t) { return ["coding", "mcp", "browser", "client"].indexOf(t.cat) !== -1; });
      var cCnt = function (c) { return dev.filter(function (t) { return t.cat === c; }).length; };
      var devHot = dev.filter(function (t) { return (t.cat === "coding" || t.cat === "mcp") && t.hot; }).concat(dev.filter(function (t) { return t.cat === "coding" || t.cat === "mcp"; }));
      var dedup = devHot.filter(function (v, i, a) { return a.indexOf(v) === i; });
      return {
        items: dev,
        subs: [{ k: "all", n: "全部 (" + dev.length + ")" }, { k: "coding", n: "AI 编程 (" + cCnt("coding") + ")" }, { k: "mcp", n: "MCP (" + cCnt("mcp") + ")" }, { k: "browser", n: "浏览器插件 (" + cCnt("browser") + ")" }, { k: "client", n: "客户端/工作流 (" + cCnt("client") + ")" }],
        btnLabel: "＋ 插件/MCP卡", searchPlaceholder: "搜索全部编程工具 / MCP / 插件...",
        railTitle: "快捷插入编程与 MCP 卡", railLinkHref: "#/plugins", railLinkText: "插件库 →",
        quickItems: pickDiverse(dedup, 6, function (x) { return x.id; }),
        starters: ["你目前常驻开启哪几个 MCP Server？", "Cursor / Claude Code / Windsurf 怎么搭最顺手？", "遇到什么 MCP 报错或工具配置坑？贴出来一起排查"]
      };
    }
    if (chId === "prompts") {
      var pref = ["dify", "coze", "n8n", "cherry", "openrouter"];
      var wf = ts.filter(function (t) { return t.cat === "client"; }).sort(function (a, b) { var ia = pref.indexOf(a.id), ib = pref.indexOf(b.id); return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib); });
      var mm = ms.filter(function (m) { return !!m.mediaType; });
      var all = wf.concat(ms);
      return {
        items: all,
        subs: [{ k: "all", n: "全部 (" + all.length + ")" }, { k: "wf", n: "工作流/客户端 (" + wf.length + ")" }, { k: "mm", n: "生图/视频 (" + mm.length + ")" }, { k: "llm-cn", n: "国产模型 (" + cn.length + ")" }, { k: "llm-global", n: "海外模型 (" + gl.length + ")" }],
        btnLabel: "＋ 工作流/模型卡", searchPlaceholder: "搜索工作流、多模态工具或大模型...",
        railTitle: "快捷插入工作流/模型卡", railLinkHref: "#/plugins", railLinkText: "插件库 →",
        quickItems: wf.slice(0, 2).concat(mm.slice(0, 1), pickDiverse(cn, 1, byMaker), pickDiverse(gl, 2, byMaker)),
        starters: ["分享一个你觉得最稳的 System Prompt 结构", "用 Dify / n8n 编排 Agent 有什么提速技巧？", "生图/视频提示词怎么写更容易保持一致性？"]
      };
    }
    return {
      items: ms,
      subs: [{ k: "all", n: "全部模型 (" + ms.length + ")" }, { k: "llm-cn", n: "国产 (" + cn.length + ")" }, { k: "llm-global", n: "海外 (" + gl.length + ")" }].concat(makerSubs(ms, "").slice(1, 9)),
      btnLabel: "＋ 模型卡", searchPlaceholder: "搜索全部国内外模型版本...",
      railTitle: "快捷插入模型卡", railLinkHref: "#/models", railLinkText: "全部模型 →",
      quickItems: pickDiverse(cn, 3, byMaker).concat(pickDiverse(gl, 3, byMaker)),
      starters: ["最近哪款新发布的大模型最让你惊喜？", "贴出你今天在用的模型卡，聊聊真实感受", "国内外模型日常混用，你分别是怎么分工的？"]
    };
  }
  function provBadge(p) {
    if (p === "github") return '<span class="prov-pill github">GitHub</span>';
    if (p === "google") return '<span class="prov-pill google">Google</span>';
    return '<span class="prov-pill guest">访客 · 仅本机可见</span>';
  }
  function avatarHtml(uName, uAv) {
    return uAv ? '<img class="chat-av" src="' + esc(uAv) + '" alt="" width="34" height="34" loading="lazy">' : '<span class="chat-av chat-av-fb" style="background:' + colorOf(uName) + '">' + esc((uName || "?").charAt(0).toUpperCase()) + '</span>';
  }
  function msgHtml(m, curUser) {
    var quote = m.replyTo ? '<div class="chat-quote"><b>' + esc(m.replyTo.userName) + '</b>：' + esc(m.replyTo.snippet) + '</div>' : "";
    var mc = "";
    if (m.modelCard) {
      var cActs = "";
      if (m.modelCard.cat === "llm-cn" || (m.modelCard.mediaType && m.modelCard.region === "国产")) cActs += '<a href="#/cn-light">去打分</a>';
      if (m.modelCard.cat === "llm-cn" || m.modelCard.cat === "llm-global" || m.modelCard.mediaType) cActs += '<a href="#/compare?ids=' + esc(m.modelCard.id) + '">去对比</a>';
      mc = '<div class="chat-embed-row"><a class="chat-model-embed" href="#/tool/' + esc(m.modelCard.id) + '">' + (m.modelCard.logo ? '<img src="' + esc(m.modelCard.logo) + '" alt="" width="24" height="24">' : '') + '<div><b>' + esc(m.modelCard.name) + '</b><small>' + esc(m.modelCard.maker) + ' · ' + esc(m.modelCard.meta) + '</small></div><span>查看详情 →</span></a>' + (cActs ? '<div class="chat-embed-acts">' + cActs + '</div>' : "") + '</div>';
    }
    var rMap = m.reactions || {};
    var reactHtml = EMOJIS.map(function (em) {
      var arr = rMap[em] || [], on = curUser && arr.indexOf(curUser.id) !== -1;
      return '<button type="button" class="react-chip' + (on ? " on" : "") + (arr.length ? " has" : "") + '" data-chat-react="' + em + '" data-mid="' + esc(m.id) + '">' + em + (arr.length ? ' <b>' + arr.length + '</b>' : '') + '</button>';
    }).join("");
    var delBtn = (curUser && m.userId === curUser.id) ? '<button type="button" class="msg-act" data-chat-del="' + esc(m.id) + '">撤回</button>' : "";
    var mentionBtn = '<button type="button" class="msg-act" data-chat-mention="' + esc(m.userName) + '">@TA</button>';
    var copyBtn = m.content ? '<button type="button" class="msg-act" data-chat-copy="' + esc(m.id) + '">复制</button>' : "";
    var reportBtn = '<button type="button" class="msg-act msg-report" data-chat-report="' + esc(m.id) + '">举报</button>';
    return '<div class="chat-msg" data-mid="' + esc(m.id) + '">' + avatarHtml(m.userName, m.userAvatar) + '<div class="chat-msg-body">' +
      '<div class="chat-msg-head"><b>' + esc(m.userName) + '</b>' + provBadge(m.userProvider) + '<span class="chat-ts" title="' + esc(fmtFullTime(m.createdAt)) + '">' + fmtTime(m.createdAt) + '</span>' +
      '<span class="chat-msg-acts">' + mentionBtn + '<button type="button" class="msg-act" data-chat-reply="' + esc(m.id) + '">回复</button>' + copyBtn + reportBtn + delBtn + '</span></div>' +
      quote + (m.content ? '<div class="chat-text">' + fmtBody(m.content) + '</div>' : "") + mc +
      '<div class="chat-reacts">' + reactHtml + '</div></div></div>';
  }
  function pickerHtml() {
    if (!st.pickerOpen) return "";
    var spec = channelCardSpec(st.channel);
    var q = st.pickerQuery.trim().toLowerCase();
    var hits = spec.items.filter(function (m) {
      if (!matchSub(m, st.pickerSub)) return false;
      return !q || [m.name, m.maker, m.modelId || m.id, m.desc || ""].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var cntText = (q || st.pickerSub !== "all") ? ("匹配 " + hits.length + " / " + spec.items.length + " 款") : ("共 " + spec.items.length + " 款");
    var tabsHtml = (spec.subs || []).map(function (sb) {
      return '<button type="button" class="mp-tab' + (st.pickerSub === sb.k ? " active" : "") + '" data-chat-psub="' + esc(sb.k) + '">' + esc(sb.n) + '</button>';
    }).join("");
    return '<div class="model-picker-pop"><div class="mp-head"><input id="chatPickerSearch" type="search" placeholder="' + esc(spec.searchPlaceholder) + '" value="' + esc(st.pickerQuery) + '"><span class="mp-meta" id="chatPickerMeta">' + esc(cntText) + '</span><button type="button" class="icon-btn" data-chat-picker-close>&times;</button></div>' +
      (tabsHtml ? '<div class="mp-tabs">' + tabsHtml + '</div>' : "") +
      '<div class="mp-list" id="chatPickerList">' +
      (hits.length ? hits.map(function (m) {
        return '<button type="button" class="mp-item" data-chat-pick-model="' + esc(m.id) + '">' + (m.logo ? '<img src="' + esc(m.logo) + '" alt="" width="20" height="20" loading="lazy">' : '') + '<b>' + esc(m.name) + '</b><small>' + esc(m.maker) + ' · ' + esc(itemMetaLine(m)) + '</small></button>';
      }).join("") : '<div class="empty" style="padding:14px">当前筛选下没有匹配的卡片</div>') + '</div></div>';
  }
  function render(container, opts) {
    st.root = container || st.root; if (!st.root || !window.AUTH_HUB) return;
    var hub = window.AUTH_HUB, u = hub.getUser(), chs = hub.getChannels();
    if (opts && opts.key && opts.key !== st.lastDeepKey) {
      st.lastDeepKey = opts.key;
      if (opts.ch && chs.some(function (c) { return c.id === opts.ch; })) { st.channel = opts.ch; st.pickerOpen = false; st.pickerQuery = ""; st.pickerSub = "all"; st.forceScroll = true; }
      if (opts.card) {
        var found = allModels().concat(allTools()).find(function (x) { return x.id === opts.card; });
        if (found) st.modelCard = { id: found.id, name: found.name, maker: found.maker, logo: found.logo, meta: itemMetaLine(found), cat: found.cat, region: found.region || "", mediaType: found.mediaType || "" };
      }
    }
    var curCh = chs.find(function (c) { return c.id === st.channel; }) || chs[0];
    var prevStream = document.getElementById("chatStream");
    var wasNearBottom = !prevStream || (prevStream.scrollHeight - prevStream.scrollTop - prevStream.clientHeight < 80);
    var savedScroll = prevStream ? prevStream.scrollTop : 0;
    var chMsgs = hub.getMessages(curCh.id);
    var authors = {}; chMsgs.forEach(function (m) { authors[m.userId] = true; });
    var chStats = chMsgs.length ? (chMsgs.length + " 条消息 · " + Object.keys(authors).length + " 位参与") : "等待第一条发言";
    var q = st.query.trim().toLowerCase();
    var list = chMsgs.filter(function (m) { return !q || [m.content, m.userName, m.modelCard ? m.modelCard.name : ""].join(" ").toLowerCase().indexOf(q) !== -1; });
    var modePill = hub.isCloudReady() ? '<span class="live-badge"><i class="live-dot"></i>全网实时在线</span>' : '<span class="live-badge"><i class="live-dot syncing"></i>离线预览模式</span>';
    var accCard = u
      ? '<div class="chat-acc">' + avatarHtml(u.name, u.avatar) + '<div><b>' + esc(u.name) + '</b>' + provBadge(u.provider) + '</div></div><button type="button" class="btn btn-ghost btn-sm" style="width:100%" data-auth-logout>退出登录</button>'
      : '<p style="font-size:12.5px;color:var(--sub);margin:0 0 10px">登录后可发言、回应与引用。</p><button type="button" class="btn btn-primary btn-sm" style="width:100%" data-open-auth>登录 / 昵称体验</button>';
    var spec = channelCardSpec(curCh.id);
    var streamHtml = "", prevDay = "";
    if (list.length) {
      streamHtml = list.map(function (m) {
        var dl = dayLabel(m.createdAt), sep = "";
        if (dl && dl !== prevDay) { prevDay = dl; sep = '<div class="chat-day-sep"><span>' + esc(dl) + '</span></div>'; }
        return sep + msgHtml(m, u);
      }).join("");
    } else if (q) {
      streamHtml = '<div class="empty">没有匹配「' + esc(st.query) + '」的消息</div>';
    } else {
      streamHtml = '<div class="empty chat-empty-box"><p>暂无消息，发第一句话或选下方话题开场。</p><div class="chat-starters">' +
        (spec.starters || []).map(function (s) { return '<button type="button" class="starter-chip" data-chat-starter="' + esc(s) + '">' + esc(s) + '</button>'; }).join("") +
        '</div></div>';
    }
    var hotMap = {};
    chMsgs.forEach(function (m) { if (m.modelCard && m.modelCard.id) { var k = m.modelCard.id; hotMap[k] = hotMap[k] || { card: m.modelCard, n: 0 }; hotMap[k].n++; } });
    var hotCards = Object.keys(hotMap).map(function (k) { return hotMap[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 4);
    var hotPanel = hotCards.length ? '<div class="rail-panel"><div class="rail-head"><h3>本频道热议卡片</h3></div><div class="chat-hot-models">' +
      hotCards.map(function (h) { return '<a class="chat-hm-btn" href="#/tool/' + esc(h.card.id) + '">' + (h.card.logo ? '<img src="' + esc(h.card.logo) + '" alt="" width="18" height="18">' : '') + '<span>' + esc(h.card.name) + '</span><small style="margin-left:auto;color:var(--muted)">' + h.n + '</small></a>'; }).join("") +
      '</div></div>' : "";
    st.root.innerHTML = '<div class="wrap" style="padding-top:22px;padding-bottom:48px"><div class="chat-shell">' +
      '<aside class="chat-channels"><div class="side-title">聊天频道</div>' + chs.map(function (c) {
        var cnt = hub.getMessages(c.id).length;
        return '<button type="button" class="chat-ch-btn' + (c.id === curCh.id ? " active" : "") + '" data-chat-ch="' + esc(c.id) + '"><span># ' + esc(c.name) + '</span><small>' + cnt + '</small></button>';
      }).join("") + '<a class="chat-ch-link" href="#/cn-light">🏆 国模之光评分 →</a></aside>' +
      '<section class="chat-main"><div class="chat-head"><div><h1># ' + esc(curCh.name) + '</h1><p>' + esc(curCh.desc || "") + ' <span class="chat-ch-meta">· ' + esc(chStats) + '</span></p></div><div class="chat-head-r">' + modePill + '<input id="chatSearchInput" type="search" placeholder="筛选当前频道消息..." value="' + esc(st.query) + '"></div></div>' +
      '<div class="chat-stream" id="chatStream">' + streamHtml + '</div>' +
      '<div class="chat-compose-wrap">' + pickerHtml() +
        (st.replyTo ? '<div class="compose-chip">回复 <b>' + esc(st.replyTo.userName) + '</b>：' + esc(st.replyTo.snippet) + '<button type="button" data-chat-unreply>&times;</button></div>' : "") +
        (st.modelCard ? '<div class="compose-chip">已附带卡片：<b>' + esc(st.modelCard.name) + '</b><button type="button" data-chat-unmodel>&times;</button></div>' : "") +
        '<form class="chat-composer" id="chatComposeForm"><button type="button" class="btn btn-ghost btn-sm" data-chat-picker title="插入对应频道全部卡片">' + esc(spec.btnLabel) + '</button>' +
        '<textarea id="chatInput" rows="1" maxlength="1000" placeholder="' + (u ? ("在 #" + curCh.name + " 发消息…（Enter 发送）") : "登录后发言…") + '"></textarea>' +
        '<button type="submit" class="btn btn-primary btn-sm">发送</button></form>' +
        '<div class="chat-rule-note">请遵守社区规范：严禁发布破解、翻墙、违规 API 或盗版额度 · <a href="#/legal">合规与免责声明</a></div></div></section>' +
      '<aside class="chat-rail"><div class="rail-panel"><div class="rail-head"><h3>当前账号</h3></div>' + accCard + '</div>' + hotPanel +
      '<div class="rail-panel"><div class="rail-head"><h3>' + esc(spec.railTitle) + '</h3><a href="' + esc(spec.railLinkHref) + '">' + esc(spec.railLinkText) + '</a></div><div class="chat-hot-models">' +
        spec.quickItems.map(function (m) { return '<button type="button" class="chat-hm-btn" data-chat-pick-model="' + esc(m.id) + '">' + (m.logo ? '<img src="' + esc(m.logo) + '" alt="" width="18" height="18">' : '') + '<span>' + esc(m.name) + '</span></button>'; }).join("") +
        '<button type="button" class="chat-rail-all" data-chat-picker>展开全部 ' + spec.items.length + ' 款 →</button>' +
      '</div></div></aside></div></div>';
    var stream = document.getElementById("chatStream");
    if (stream) {
      if (st.forceScroll || st.lastCh !== curCh.id || wasNearBottom) stream.scrollTop = stream.scrollHeight;
      else stream.scrollTop = savedScroll;
    }
    st.lastCh = curCh.id; st.forceScroll = false;
  }
  function ensureAuth() {
    if (window.AUTH_HUB && window.AUTH_HUB.getUser()) return true;
    var am = document.getElementById("authModal"); if (am) { am.classList.add("open"); am.setAttribute("aria-hidden", "false"); }
    return false;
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
      var ch = e.target.closest("[data-chat-ch]"); if (ch) { st.channel = ch.getAttribute("data-chat-ch"); st.replyTo = null; st.pickerOpen = false; st.pickerQuery = ""; st.pickerSub = "all"; st.forceScroll = true; render(); return; }
      if (e.target.closest("[data-chat-picker]")) { st.pickerOpen = !st.pickerOpen; render(); if (st.pickerOpen) { var pi = document.getElementById("chatPickerSearch"); if (pi) pi.focus(); } return; }
      if (e.target.closest("[data-chat-picker-close]")) { st.pickerOpen = false; render(); return; }
      var ps = e.target.closest("[data-chat-psub]"); if (ps) { st.pickerSub = ps.getAttribute("data-chat-psub"); updatePickerPop(); return; }
      var pm = e.target.closest("[data-chat-pick-model]"); if (pm) {
        var m = allModels().concat(allTools()).find(function (x) { return x.id === pm.getAttribute("data-chat-pick-model"); });
        if (m) { st.modelCard = { id: m.id, name: m.name, maker: m.maker, logo: m.logo, meta: itemMetaLine(m), cat: m.cat, region: m.region || "", mediaType: m.mediaType || "" }; st.pickerOpen = false; render(); var ci = document.getElementById("chatInput"); if (ci) ci.focus(); }
        return;
      }
      var mt = e.target.closest("[data-chat-mention]"); if (mt) {
        var name = mt.getAttribute("data-chat-mention"), inpM = document.getElementById("chatInput");
        if (inpM) { var pre = inpM.value && !/\s$/.test(inpM.value) ? " " : ""; inpM.value += pre + "@" + name + " "; inpM.focus(); }
        return;
      }
      var cp = e.target.closest("[data-chat-copy]"); if (cp) {
        var cm = window.AUTH_HUB.getMessages(st.channel).find(function (x) { return x.id === cp.getAttribute("data-chat-copy"); });
        if (cm && cm.content && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(cm.content).then(function () { if (window.MJ_TOAST) window.MJ_TOAST("已复制消息"); });
        }
        return;
      }
      var stBtn = e.target.closest("[data-chat-starter]"); if (stBtn) {
        var inpS = document.getElementById("chatInput");
        if (inpS) { inpS.value = stBtn.getAttribute("data-chat-starter"); inpS.focus(); }
        return;
      }
      if (e.target.closest("[data-chat-unreply]")) { st.replyTo = null; render(); return; }
      if (e.target.closest("[data-chat-unmodel]")) { st.modelCard = null; render(); return; }
      var rp = e.target.closest("[data-chat-reply]"); if (rp) {
        var rm = window.AUTH_HUB.getMessages(st.channel).find(function (x) { return x.id === rp.getAttribute("data-chat-reply"); });
        if (rm) { st.replyTo = { id: rm.id, userName: rm.userName, snippet: String(rm.content || (rm.modelCard ? rm.modelCard.name : "")).slice(0, 42) }; render(); var ci2 = document.getElementById("chatInput"); if (ci2) ci2.focus(); }
        return;
      }
      var dl = e.target.closest("[data-chat-del]"); if (dl) { window.AUTH_HUB.deleteMessage(st.channel, dl.getAttribute("data-chat-del")); return; }
      var rpMsg = e.target.closest("[data-chat-report]"); if (rpMsg) {
        var rMid = rpMsg.getAttribute("data-chat-report");
        var rItem = (window.AUTH_HUB.getMessages(st.channel) || []).find(function (x) { return x.id === rMid; });
        var contact = (window.SITE_CONFIG && window.SITE_CONFIG.ads && window.SITE_CONFIG.ads.contact) || "haoranc372@gmail.com";
        var subj = "[聊天举报] #" + st.channel + " " + rMid;
        var body = "频道：#" + st.channel + "\n消息 ID：" + rMid + "\n发送者：" + (rItem ? rItem.userName : "未知") + "\n发送时间：" + (rItem ? fmtFullTime(rItem.createdAt) : "未知") + "\n消息摘要：" + (rItem ? String(rItem.content || (rItem.modelCard ? rItem.modelCard.name : "")).slice(0, 120) : "") + "\n\n【举报原因（破解/翻墙/违规API/盗版额度/广告引流等）】：\n";
        if (window.MJ_FEEDBACK) {
          window.MJ_FEEDBACK({ title: "举报聊天消息", subject: subj, body: body });
        } else {
          window.location.href = "mailto:" + encodeURIComponent(contact) + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
          if (window.MJ_TOAST) window.MJ_TOAST("已打开举报邮件，核实后 24 小时内处理");
        }
        return;
      }
      var rc = e.target.closest("[data-chat-react]"); if (rc) { if (!ensureAuth()) return; window.AUTH_HUB.toggleReaction(st.channel, rc.getAttribute("data-mid"), rc.getAttribute("data-chat-react")); return; }
    });
    document.addEventListener("input", function (e) {
      if (e.target.id === "chatSearchInput") { st.query = e.target.value; render(); var si = document.getElementById("chatSearchInput"); if (si) { si.focus(); si.setSelectionRange(si.value.length, si.value.length); } }
      if (e.target.id === "chatPickerSearch") { st.pickerQuery = e.target.value; updatePickerPop(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.target.id === "chatInput" && e.key === "Enter" && !e.shiftKey) {
        e.preventDefault(); var form = document.getElementById("chatComposeForm"); if (form) form.requestSubmit();
      }
    });
    document.addEventListener("submit", function (e) {
      if (e.target.id !== "chatComposeForm") return;
      e.preventDefault(); if (!ensureAuth()) return;
      var inp = document.getElementById("chatInput"), val = inp ? inp.value.trim() : "";
      if (!val && !st.modelCard) return;
      window.AUTH_HUB.sendMessage(st.channel, { content: val, replyTo: st.replyTo, modelCard: st.modelCard }).then(function (res) {
        if (res && res.ok) { st.replyTo = null; st.modelCard = null; st.forceScroll = true; render(); }
        else if (window.MJ_TOAST) window.MJ_TOAST("发送失败：" + ((res && res.error && res.error.message) || "请先登录后重试"));
      });
    });
    window.addEventListener("mj:chat-updated", function () { if (document.getElementById("chatStream")) render(); });
    window.addEventListener("mj:auth-changed", function () { if (document.getElementById("chatStream")) render(); });
  }
  window.CHAT_UI = { render: render, ensureAuth: ensureAuth, bindEvents: bindEvents };
  bindEvents();
})();
