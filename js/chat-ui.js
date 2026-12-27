(function () {
  var st = { channel: "general", query: "", replyTo: null, modelCard: null, pickerOpen: false, pickerQuery: "", root: null };
  var EMOJIS = ["👍", "🔥", "💡", "🎯"];
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function fmtTime(ts) { var d = new Date(ts); if (isNaN(d.getTime())) return ""; return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function fmtBody(txt) { return esc(txt).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\n/g, "<br>"); }
  function colorOf(s) { var p = ["#334155", "#0f766e", "#1d4ed8", "#6d28d9", "#3f3f46", "#0369a1"], h = 0; s = String(s || "?"); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return p[h % p.length]; }
  function allModels() { var lv = window.LIVE_SYNC ? window.LIVE_SYNC.getData() : (window.OFFICIAL_MODELS_SNAPSHOT || {}); return (lv.officialModels || []); }
  function allTools() { return window.TOOLS || []; }
  var CAT_LABEL = { coding: "AI 编程", mcp: "MCP", browser: "浏览器插件", client: "客户端/工作流", image: "AI 绘图", video: "AI 视频", audio: "语音/音乐" };
  var PRICE_LABEL = { free: "免费", freemium: "免费+付费", paid: "付费", open: "开源" };
  function itemMetaLine(x) {
    if (x.cat === "llm-cn" || x.cat === "llm-global") {
      var ctx = x.context >= 1000000 ? Math.round(x.context / 1048576) + "M" : (x.context ? Math.round(x.context / 1024) + "K" : "—");
      var pr = (x.inputPerM === 0 && x.outputPerM === 0) ? "免费" : (x.inputPerM != null ? "$" + x.inputPerM + "/M" : "未公布");
      return ctx + " · " + pr;
    }
    return (CAT_LABEL[x.cat] || "工具") + " · " + (PRICE_LABEL[x.price] || "详情");
  }
  function channelCardSpec(chId) {
    var ms = allModels(), cn = ms.filter(function (m) { return m.cat === "llm-cn"; }), gl = ms.filter(function (m) { return m.cat === "llm-global"; });
    var ts = allTools();
    if (chId === "cn-models") return { items: cn, btnLabel: "＋ 国模卡", searchPlaceholder: "搜索国产大模型版本...", railTitle: "快捷插入国模卡", railLinkHref: "#/cn-light", railLinkText: "评分榜 →", quickItems: cn.slice(0, 4) };
    if (chId === "global-models") return { items: gl, btnLabel: "＋ 海外模型卡", searchPlaceholder: "搜索海外大模型版本...", railTitle: "快捷插入海外模型卡", railLinkHref: "#/compare", railLinkText: "对比器 →", quickItems: gl.slice(0, 4) };
    if (chId === "coding-mcp") {
      var dev = ts.filter(function (t) { return ["coding", "mcp", "browser", "client"].indexOf(t.cat) !== -1; });
      var qDev = dev.filter(function (t) { return (t.cat === "coding" || t.cat === "mcp") && t.hot; }).concat(dev.filter(function (t) { return t.cat === "coding" || t.cat === "mcp"; })).filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 4);
      return { items: dev, btnLabel: "＋ 插件/MCP卡", searchPlaceholder: "搜索编程工具 / MCP 插件...", railTitle: "快捷插入编程与 MCP 卡", railLinkHref: "#/plugins", railLinkText: "插件库 →", quickItems: qDev };
    }
    if (chId === "prompts") {
      var pref = ["dify", "coze", "n8n", "cherry", "openrouter"];
      var wf = ts.filter(function (t) { return pref.indexOf(t.id) !== -1 || t.cat === "client"; });
      wf.sort(function (a, b) { var ia = pref.indexOf(a.id), ib = pref.indexOf(b.id); return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib); });
      return { items: wf.concat(ms), btnLabel: "＋ 工作流/模型卡", searchPlaceholder: "搜索工作流工具或大模型...", railTitle: "快捷插入工作流/模型卡", railLinkHref: "#/plugins", railLinkText: "插件库 →", quickItems: wf.slice(0, 2).concat(cn.slice(0, 1), gl.slice(0, 1)) };
    }
    return { items: ms, btnLabel: "＋ 模型卡", searchPlaceholder: "搜索国内外在售模型版本...", railTitle: "快捷插入热门模型卡", railLinkHref: "#/models", railLinkText: "全部模型 →", quickItems: cn.slice(0, 2).concat(gl.slice(0, 2)) };
  }
  function provBadge(p) {
    if (p === "github") return '<span class="prov-pill github">GitHub</span>';
    if (p === "google") return '<span class="prov-pill google">Google</span>';
    return '<span class="prov-pill">访客</span>';
  }
  function avatarHtml(uName, uAv) {
    return uAv ? '<img class="chat-av" src="' + esc(uAv) + '" alt="" width="34" height="34" loading="lazy">' : '<span class="chat-av chat-av-fb" style="background:' + colorOf(uName) + '">' + esc((uName || "?").charAt(0).toUpperCase()) + '</span>';
  }
  function msgHtml(m, curUser) {
    var quote = m.replyTo ? '<div class="chat-quote"><b>' + esc(m.replyTo.userName) + '</b>：' + esc(m.replyTo.snippet) + '</div>' : "";
    var mc = m.modelCard ? '<a class="chat-model-embed" href="#/tool/' + esc(m.modelCard.id) + '">' + (m.modelCard.logo ? '<img src="' + esc(m.modelCard.logo) + '" alt="" width="24" height="24">' : '') + '<div><b>' + esc(m.modelCard.name) + '</b><small>' + esc(m.modelCard.maker) + ' · ' + esc(m.modelCard.meta) + '</small></div><span>查看详情 →</span></a>' : "";
    var rMap = m.reactions || {};
    var reactHtml = EMOJIS.map(function (em) {
      var arr = rMap[em] || [], on = curUser && arr.indexOf(curUser.id) !== -1;
      return '<button type="button" class="react-chip' + (on ? " on" : "") + (arr.length ? " has" : "") + '" data-chat-react="' + em + '" data-mid="' + esc(m.id) + '">' + em + (arr.length ? ' <b>' + arr.length + '</b>' : '') + '</button>';
    }).join("");
    var delBtn = (curUser && m.userId === curUser.id) ? '<button type="button" class="msg-act" data-chat-del="' + esc(m.id) + '">撤回</button>' : "";
    return '<div class="chat-msg" data-mid="' + esc(m.id) + '">' + avatarHtml(m.userName, m.userAvatar) + '<div class="chat-msg-body">' +
      '<div class="chat-msg-head"><b>' + esc(m.userName) + '</b>' + provBadge(m.userProvider) + '<span class="chat-ts">' + fmtTime(m.createdAt) + '</span>' +
      '<span class="chat-msg-acts"><button type="button" class="msg-act" data-chat-reply="' + esc(m.id) + '">回复</button>' + delBtn + '</span></div>' +
      quote + (m.content ? '<div class="chat-text">' + fmtBody(m.content) + '</div>' : "") + mc +
      '<div class="chat-reacts">' + reactHtml + '</div></div></div>';
  }
  function pickerHtml() {
    if (!st.pickerOpen) return "";
    var spec = channelCardSpec(st.channel);
    var q = st.pickerQuery.trim().toLowerCase();
    var hits = spec.items.filter(function (m) { return !q || [m.name, m.maker, m.modelId || m.id, m.desc || ""].join(" ").toLowerCase().indexOf(q) !== -1; }).slice(0, 12);
    return '<div class="model-picker-pop"><div class="mp-head"><input id="chatPickerSearch" type="search" placeholder="' + esc(spec.searchPlaceholder) + '" value="' + esc(st.pickerQuery) + '"><button type="button" class="icon-btn" data-chat-picker-close>&times;</button></div><div class="mp-list">' +
      (hits.length ? hits.map(function (m) {
        return '<button type="button" class="mp-item" data-chat-pick-model="' + esc(m.id) + '"><img src="' + esc(m.logo) + '" alt="" width="20" height="20"><b>' + esc(m.name) + '</b><small>' + esc(m.maker) + ' · ' + esc(itemMetaLine(m)) + '</small></button>';
      }).join("") : '<div class="empty" style="padding:14px">当前频道没有匹配的卡片</div>') + '</div></div>';
  }
  function render(container) {
    st.root = container || st.root; if (!st.root || !window.AUTH_HUB) return;
    var hub = window.AUTH_HUB, u = hub.getUser(), chs = hub.getChannels();
    var curCh = chs.find(function (c) { return c.id === st.channel; }) || chs[0];
    var q = st.query.trim().toLowerCase();
    var list = hub.getMessages(curCh.id).filter(function (m) { return !q || [m.content, m.userName, m.modelCard ? m.modelCard.name : ""].join(" ").toLowerCase().indexOf(q) !== -1; });
    var modePill = hub.isCloudReady() ? '<span class="live-badge"><i class="live-dot"></i>全网实时在线</span>' : '<span class="live-badge"><i class="live-dot syncing"></i>离线预览模式</span>';
    var accCard = u
      ? '<div class="chat-acc">' + avatarHtml(u.name, u.avatar) + '<div><b>' + esc(u.name) + '</b>' + provBadge(u.provider) + '</div></div><button type="button" class="btn btn-ghost btn-sm" style="width:100%" data-auth-logout>退出登录</button>'
      : '<p style="font-size:12.5px;color:var(--sub);margin:0 0 10px">登录后可发送消息、表情回应与引用回复，支持 GitHub / Google 登录。</p><button type="button" class="btn btn-primary btn-sm" style="width:100%" data-open-auth>登录 / 昵称体验</button>';
    var spec = channelCardSpec(curCh.id);
    st.root.innerHTML = '<div class="wrap" style="padding-top:22px;padding-bottom:48px"><div class="chat-shell">' +
      '<aside class="chat-channels"><div class="side-title">聊天频道</div>' + chs.map(function (c) {
        var cnt = hub.getMessages(c.id).length;
        return '<button type="button" class="chat-ch-btn' + (c.id === curCh.id ? " active" : "") + '" data-chat-ch="' + esc(c.id) + '"><span># ' + esc(c.name) + '</span><small>' + cnt + '</small></button>';
      }).join("") + '<a class="chat-ch-link" href="#/cn-light">🏆 去「国模之光」打分 →</a></aside>' +
      '<section class="chat-main"><div class="chat-head"><div><h1># ' + esc(curCh.name) + '</h1><p>' + esc(curCh.desc || "") + '</p></div><div class="chat-head-r">' + modePill + '<input id="chatSearchInput" type="search" placeholder="筛选当前频道消息..." value="' + esc(st.query) + '"></div></div>' +
      '<div class="chat-stream" id="chatStream">' + (list.length ? list.map(function (m) { return msgHtml(m, u); }).join("") : '<div class="empty">这个频道还没有消息，发第一句话开场吧。</div>') + '</div>' +
      '<div class="chat-compose-wrap">' + pickerHtml() +
        (st.replyTo ? '<div class="compose-chip">回复 <b>' + esc(st.replyTo.userName) + '</b>：' + esc(st.replyTo.snippet) + '<button type="button" data-chat-unreply>&times;</button></div>' : "") +
        (st.modelCard ? '<div class="compose-chip">已附带卡片：<b>' + esc(st.modelCard.name) + '</b><button type="button" data-chat-unmodel>&times;</button></div>' : "") +
        '<form class="chat-composer" id="chatComposeForm"><button type="button" class="btn btn-ghost btn-sm" data-chat-picker title="插入对应频道卡片">' + esc(spec.btnLabel) + '</button>' +
        '<textarea id="chatInput" rows="1" maxlength="1000" placeholder="' + (u ? ("在 #" + curCh.name + " 发消息…（Enter 发送，Shift+Enter 换行，支持 `代码`）") : "点击右侧或此处登录后发言…") + '"></textarea>' +
        '<button type="submit" class="btn btn-primary btn-sm">发送</button></form></div></section>' +
      '<aside class="chat-rail"><div class="rail-panel"><div class="rail-head"><h3>当前账号</h3></div>' + accCard + '</div>' +
      '<div class="rail-panel"><div class="rail-head"><h3>' + esc(spec.railTitle) + '</h3><a href="' + esc(spec.railLinkHref) + '">' + esc(spec.railLinkText) + '</a></div><div class="chat-hot-models">' +
        spec.quickItems.map(function (m) { return '<button type="button" class="chat-hm-btn" data-chat-pick-model="' + esc(m.id) + '"><img src="' + esc(m.logo) + '" alt="" width="18" height="18"><span>' + esc(m.name) + '</span></button>'; }).join("") +
      '</div></div></aside></div></div>';
    var stream = document.getElementById("chatStream"); if (stream) stream.scrollTop = stream.scrollHeight;
  }
  function ensureAuth() {
    if (window.AUTH_HUB && window.AUTH_HUB.getUser()) return true;
    var am = document.getElementById("authModal"); if (am) { am.classList.add("open"); am.setAttribute("aria-hidden", "false"); }
    return false;
  }
  function bindEvents() {
    document.addEventListener("click", function (e) {
      if (!st.root || !document.getElementById("chatStream")) return;
      var ch = e.target.closest("[data-chat-ch]"); if (ch) { st.channel = ch.getAttribute("data-chat-ch"); st.replyTo = null; st.pickerOpen = false; st.pickerQuery = ""; render(); return; }
      if (e.target.closest("[data-chat-picker]")) { st.pickerOpen = !st.pickerOpen; render(); return; }
      if (e.target.closest("[data-chat-picker-close]")) { st.pickerOpen = false; render(); return; }
      var pm = e.target.closest("[data-chat-pick-model]"); if (pm) {
        var m = allModels().concat(allTools()).find(function (x) { return x.id === pm.getAttribute("data-chat-pick-model"); });
        if (m) { st.modelCard = { id: m.id, name: m.name, maker: m.maker, logo: m.logo, meta: itemMetaLine(m) }; st.pickerOpen = false; render(); var ci = document.getElementById("chatInput"); if (ci) ci.focus(); }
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
      var rc = e.target.closest("[data-chat-react]"); if (rc) { if (!ensureAuth()) return; window.AUTH_HUB.toggleReaction(st.channel, rc.getAttribute("data-mid"), rc.getAttribute("data-chat-react")); return; }
    });
    document.addEventListener("input", function (e) {
      if (e.target.id === "chatSearchInput") { st.query = e.target.value; render(); }
      if (e.target.id === "chatPickerSearch") { st.pickerQuery = e.target.value; var pop = document.querySelector(".model-picker-pop"); if (pop) { pop.outerHTML = pickerHtml(); var inp = document.getElementById("chatPickerSearch"); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } } }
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
        if (res && res.ok) { st.replyTo = null; st.modelCard = null; render(); }
        else if (window.MJ_TOAST) window.MJ_TOAST("发送失败：" + ((res && res.error && res.error.message) || "请先登录后重试"));
      });
    });
    window.addEventListener("mj:chat-updated", function () { if (document.getElementById("chatStream")) render(); });
    window.addEventListener("mj:auth-changed", function () { if (document.getElementById("chatStream")) render(); });
  }
  window.CHAT_UI = { render: render, ensureAuth: ensureAuth, bindEvents: bindEvents };
  bindEvents();
})();
