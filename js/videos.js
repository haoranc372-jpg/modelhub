/* 模界 ModelHub — UP主教程视频中心 & 详情页视频模块 */
window.VIDEO_GUIDES = [
  {
    id: "v-coding-1", platform: "bilibili", bvid: "BV1RPET6tEp2", cat: "coding", featured: true,
    fmt: "全套实战", tag: "VIBE CODING",
    title: "零基础 Vibe Coding 实战：Claude Code + Codex + Cursor",
    note: "从环境配置到项目落地，三大 AI 编程工具连贯实操",
    up: "尚硅谷", dur: "13h33m", play: 1573711, date: "2026-06",
    targets: ["cursor", "claudecode", "coding"]
  },
  {
    id: "v-coding-2", platform: "bilibili", bvid: "BV1L7xm64EHP", cat: "coding", featured: true,
    fmt: "进阶教程", tag: "DEEPSEEK",
    title: "DeepSeek Harness 教程：进阶用法与插件生态",
    note: "覆盖插件扩展、界面配置与多端联动实战",
    up: "WorkFisher", dur: "25:37", play: 2030523, date: "2026-11",
    targets: ["deepseek", "claudecode", "coding"]
  },
  {
    id: "v-mcp-1", platform: "bilibili", bvid: "BV1E7wtzaEdq", cat: "mcp", featured: true,
    fmt: "底层原理", tag: "AGENT SKILL",
    title: "从 LLM 到 Agent Skill：彻底打通底层调用逻辑",
    note: "讲清 Tool Calling、MCP 与 Skill 协作边界",
    up: "马克的技术工作坊", dur: "32:31", play: 2405809, date: "2026-03",
    targets: ["mcp", "context7", "playwright"]
  },
  {
    id: "v-model-1", platform: "bilibili", bvid: "BV1HdynBrEes", cat: "model", featured: true,
    fmt: "深度实测", tag: "GEMINI 3",
    title: "Gemini 3 深度实测与多场景玩法合集",
    note: "多模态理解、前端生成与推理表现一线实测",
    up: "秋芝2046", dur: "08:31", play: 568517, date: "2025-11",
    targets: ["google", "llm-global"]
  },
  {
    id: "v-coding-3", platform: "bilibili", bvid: "BV1w9MczyETB", cat: "coding",
    fmt: "零基础实战", tag: "CURSOR",
    title: "Vibe Coding 零基础项目实战：Claude Code / Codex / Cursor",
    note: "面向新手的完整项目编写与排错演示",
    up: "蛋黄酱拌巧克力", dur: "4h22m", play: 1035623, date: "2025-06",
    targets: ["cursor", "claudecode", "coding"]
  },
  {
    id: "v-coding-4", platform: "bilibili", bvid: "BV1DdcgeuEK5", cat: "coding",
    fmt: "插件实操", tag: "CLINE",
    title: "VSCode 插件 Cline 实操：快速搭建小程序",
    note: "11 分钟看懂 Cline 接自定义 API 与项目生成",
    up: "程序员寒山", dur: "11:33", play: 106440, date: "2025-01",
    targets: ["cline", "coding"]
  },
  {
    id: "v-model-2", platform: "bilibili", bvid: "BV1ijxi6tEFH", cat: "model",
    fmt: "一周体验", tag: "KIMI K3",
    title: "Kimi K3.1 Pro 发布一周真实上手体验",
    note: "长文本、响应速度与日常主力使用真实反馈",
    up: "小宇Boi", dur: "03:43", play: 211077, date: "2026-10",
    targets: ["moonshotai", "llm-cn"]
  },
  {
    id: "v-model-3", platform: "bilibili", bvid: "BV1gF6hY1Erc", cat: "model",
    fmt: "横评实测", tag: "DEEPSEEK V3",
    title: "DeepSeek V3 + Roo Cline 对比 Claude / o1 编程实测",
    note: "同题目横评代码完成度与 API 成本差异",
    up: "kate人不错", dur: "18:32", play: 92040, date: "2024-12",
    targets: ["deepseek", "anthropic", "openai", "cline", "llm-cn"]
  },
  {
    id: "v-model-4", platform: "bilibili", bvid: "BV1Xi9VYPET5", cat: "model",
    fmt: "多模横评", tag: "CLAUDE",
    title: "Claude 编程能力横评：对比 GPT / Gemini / Grok / DeepSeek",
    note: "多组工程任务盲测与真实翻车点复盘",
    up: "神烦老狗", dur: "20:41", play: 58717, date: "2025-02",
    targets: ["anthropic", "openai", "google", "deepseek", "llm-global"]
  },
  {
    id: "v-model-5", platform: "bilibili", bvid: "BV1mnpp6qEYn", cat: "model",
    fmt: "代码实测", tag: "QWEN CODER",
    title: "Qwen 编程版本实测：代码质量与吞吐速度",
    note: "侧重国产开源代码模型的生成速度与准确度",
    up: "AI观模者", dur: "13:33", play: 32346, date: "2026-10",
    targets: ["qwen", "llm-cn", "coding", "deploy"]
  },
  {
    id: "v-deploy-1", platform: "bilibili", bvid: "BV1NLXCYTEbj", cat: "deploy",
    fmt: "开发部署", tag: "OLLAMA + MCP",
    title: "MCP 开发实战：DeepSeek / Ollama / vLLM 接入全流程",
    note: "手写 MCP Client/Server，兼顾 Ollama 与 vLLM 本地部署",
    up: "九天Hector", dur: "1h55m", play: 196818, date: "2025-03",
    targets: ["ollama", "mcp", "deepseek", "deploy"]
  },
  {
    id: "v-mcp-2", platform: "bilibili", bvid: "BV1aDVhzdE6S", cat: "mcp",
    fmt: "系统课", tag: "MCP SERVER",
    title: "MCP Server 服务端开发零基础系统教程",
    note: "偏后端工程视角，适合系统搭建自定义 MCP 服务",
    up: "马士兵官方账号", dur: "15h44m", play: 167304, date: "2025-05",
    targets: ["mcp"]
  },
  {
    id: "v-wf-1", platform: "bilibili", bvid: "BV1KSKwzJEEV", cat: "workflow",
    fmt: "入门实操", tag: "N8N AGENT",
    title: "从 0 搭建一个 AI Agent：n8n 入门实操",
    note: "33 分钟跑通触发器、大模型节点与自动输出",
    up: "秋芝2046", dur: "33:41", play: 763042, date: "2025-06",
    targets: ["n8n", "workflow"]
  },
  {
    id: "v-wf-2", platform: "bilibili", bvid: "BV1toJ36YEnm", cat: "workflow",
    fmt: "部署实战", tag: "COZE / DIFY",
    title: "Coze 与 Dify 智能体项目实战与部署",
    note: "涵盖知识库、工作流编排与本地私有化部署",
    up: "尚硅谷", dur: "15h21m", play: 196104, date: "2026-06",
    targets: ["dify", "coze", "workflow", "deploy"]
  },
  {
    id: "v-wf-3", platform: "bilibili", bvid: "BV1z3PPzKES8", cat: "workflow",
    fmt: "效率实战", tag: "AI 情报局",
    title: "零成本搭建私人 AI 情报收集工作流",
    note: "3 分钟速览自动化抓取与每日信息汇总思路",
    up: "科技光标", dur: "02:39", play: 266272, date: "2026-03",
    targets: ["n8n", "dify", "workflow"]
  }
];

(function () {
  var K_CUSTOM = "mj_custom_videos_v1";
  var VID_CATS = [
    ["all", "全部"],
    ["coding", "AI 编程"],
    ["model", "大模型实测"],
    ["mcp", "MCP 插件"],
    ["deploy", "本地部署"],
    ["workflow", "工作流"]
  ];
  var CAT_MAP = { coding: "AI 编程", model: "大模型实测", mcp: "MCP 插件", deploy: "本地部署", workflow: "工作流" };
  var VENDOR_NAMES = {
    deepseek: "DeepSeek", qwen: "Qwen", moonshotai: "Kimi", openai: "OpenAI",
    anthropic: "Claude", google: "Gemini", "z-ai": "智谱", minimax: "MiniMax",
    tencent: "混元", "bytedance-seed": "豆包", baidu: "文心", stepfun: "阶跃"
  };
  var lastCtx = {};
  var pageSt = { q: "", plat: "all", cat: "all", up: "all", sort: "featured", featId: "", root: null };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function loadCustom() {
    try { var r = localStorage.getItem(K_CUSTOM); var a = r ? JSON.parse(r) : []; return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function saveCustom(list) {
    try { localStorage.setItem(K_CUSTOM, JSON.stringify(list)); } catch (e) {}
  }
  function allVideos() {
    return (window.VIDEO_GUIDES || []).map(function (v) { return Object.assign({ isCustom: false }, v); })
      .concat(loadCustom().map(function (v) { return Object.assign({ isCustom: true }, v); }));
  }
  function toastMsg(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }
  function fmtPlay(n) {
    n = Number(n) || 0;
    if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, "") + "万播放";
    if (n > 0) return n + "播放";
    return "";
  }
  function parseVideoUrl(raw) {
    var s = String(raw || "").trim();
    if (!s) return null;
    var bv = s.match(/(BV[0-9A-Za-z]{10})/);
    if (bv) return { platform: "bilibili", bvid: bv[1] };
    var yt = s.match(/(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|youtu\.be\/)([0-9A-Za-z_-]{11})/);
    if (yt) return { platform: "youtube", ytId: yt[1] };
    if (/^[0-9A-Za-z_-]{11}$/.test(s)) return { platform: "youtube", ytId: s };
    return null;
  }
  function extractShareMeta(raw) {
    var base = parseVideoUrl(raw);
    if (!base) return null;
    var s = String(raw || "");
    var m = s.match(/[【《「]([^】》」]{4,72})[】》」]/);
    var title = m ? m[1].replace(/\s+/g, " ").trim() : "";
    return Object.assign({ title: title }, base);
  }
  function videoUrls(v) {
    if (v.platform === "youtube" && v.ytId) {
      return {
        watch: "https://www.youtube.com/watch?v=" + encodeURIComponent(v.ytId),
        embed: "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(v.ytId) + "?rel=0"
      };
    }
    return {
      watch: "https://www.bilibili.com/video/" + encodeURIComponent(v.bvid || ""),
      embed: "https://player.bilibili.com/player.html?bvid=" + encodeURIComponent(v.bvid || "") + "&high_quality=1&danmaku=0&autoplay=0"
    };
  }
  function resolveToolLink(targets) {
    if (!targets || !targets.length) return null;
    var tools = window.TOOLS || [];
    for (var i = 0; i < targets.length; i++) {
      var k = targets[i];
      var hit = tools.find(function (t) { return t.id === k; });
      if (hit) return { label: hit.name, href: "#/tool/" + encodeURIComponent(hit.id) };
      if (VENDOR_NAMES[k]) {
        var live = window.LIVE_SYNC ? window.LIVE_SYNC.getData() : (window.OFFICIAL_MODELS_SNAPSHOT || {});
        var ms = live.officialModels || [];
        var mh = ms.find(function (m) { return m.vendorKey === k && !/cyber/i.test(m.modelId || ""); }) || ms.find(function (m) { return m.vendorKey === k; });
        if (mh) return { label: VENDOR_NAMES[k], href: "#/tool/" + encodeURIComponent(mh.id) };
      }
    }
    return null;
  }
  function matchesCat(v, cat) {
    if (cat === "all") return true;
    return v.cat === cat || (v.targets || []).indexOf(cat) !== -1;
  }
  function ctxFromTool(t) {
    return { id: t.id || "", modelId: t.modelId || "", vendorKey: t.vendorKey || "", cat: t.cat || "", name: t.name || t.id || "" };
  }
  function matchVideos(ctx) {
    var all = allVideos();
    var exact = [], broad = [], seen = {};
    var exactKeys = [ctx.id, ctx.modelId, ctx.vendorKey].filter(Boolean);
    all.forEach(function (v) {
      var key = v.id || v.bvid || v.ytId;
      if (!key || seen[key]) return;
      var tg = v.targets || [];
      if (tg.some(function (k) { return exactKeys.indexOf(k) !== -1; })) {
        seen[key] = true; exact.push(v);
      } else if (ctx.cat && tg.indexOf(ctx.cat) !== -1) {
        seen[key] = true; broad.push(v);
      }
    });
    return exact.concat(broad).slice(0, 4);
  }
  function playIconSvg(sz) {
    return '<svg viewBox="0 0 24 24" width="' + (sz || 18) + '" height="' + (sz || 18) + '" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
  }
  function thumbHtml(v, playAttr) {
    var isBili = v.platform !== "youtube";
    var playTxt = fmtPlay(v.play);
    var catKey = CAT_MAP[v.cat] ? v.cat : "coding";
    var wm = esc(v.tag || (isBili ? "BILIBILI" : "YOUTUBE"));
    return '<button type="button" class="vid-thumb" data-cat="' + catKey + '" ' + playAttr + ' aria-label="站内预览：' + esc(v.title) + '">' +
      '<span class="vid-wm" aria-hidden="true">' + wm + '</span>' +
      '<span class="vid-thumb-top">' +
        '<span class="vid-plat ' + (isBili ? "bili" : "yt") + '">' + (isBili ? "B站" : "YouTube") + '</span>' +
        (v.fmt ? '<span class="vid-fmt">' + esc(v.fmt) + '</span>' : '') +
      '</span>' +
      '<span class="vid-play-fab">' + playIconSvg(20) + '</span>' +
      '<span class="vid-thumb-bot">' +
        '<span class="vid-play-cnt">' + esc(playTxt || (v.isCustom ? "本地预览" : "")) + '</span>' +
        (v.dur ? '<span class="vid-dur">' + esc(v.dur) + '</span>' : '') +
      '</span>' +
    '</button>';
  }

  function cardHtml(v, showMeta) {
    var u = videoUrls(v);
    var isBili = v.platform !== "youtube";
    var link = showMeta ? resolveToolLink(v.targets) : null;
    var avChar = esc((v.up || "U").charAt(0).toUpperCase());
    var customBtns = v.isCustom
      ? '<button type="button" class="btn btn-ghost btn-sm" data-vid-copy="' + esc(v.id) + '">复制</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-vid-del="' + esc(v.id) + '">移除</button>'
      : '';
    return '<article class="vid-card" data-vid-id="' + esc(v.id) + '" data-vid-embed="' + esc(u.embed) + '" data-vid-watch="' + esc(u.watch) + '" data-vid-up="' + esc(v.up || "原作者") + '" data-vid-plat="' + (isBili ? "bili" : "yt") + '">' +
      thumbHtml(v, 'data-vid-play="' + esc(v.id) + '"') +
      '<div class="vid-player-slot" hidden></div>' +
      '<div class="vid-body">' +
        '<h3 class="vid-title">' + esc(v.title) + '</h3>' +
        (v.note ? '<p class="vid-takeaway">' + esc(v.note) + '</p>' : '') +
        '<div class="vid-up-row">' +
          '<span class="vid-up-av" aria-hidden="true">' + avChar + '</span>' +
          '<div class="vid-up-meta"><b>' + esc(v.up || "UP 主推荐") + '</b><time>' + esc(v.date || "") + '</time></div>' +
          '<a class="vid-ext-link" href="' + esc(u.watch) + '" target="_blank" rel="noopener noreferrer">' + (isBili ? "去 B站观看 ↗" : "去 YouTube ↗") + '</a>' +
        '</div>' +
        ((link || customBtns) ? '<div class="vid-foot">' +
          (link ? '<a class="vid-ref-chip" href="' + esc(link.href) + '">' + esc(link.label) + ' →</a>' : '<span></span>') +
          (customBtns ? '<div class="vid-foot-acts">' + customBtns + '</div>' : '') +
        '</div>' : '') +
      '</div>' +
    '</article>';
  }

  function featuredHtml(all) {
    var list = all.filter(function (v) { return v.featured; });
    if (!list.length) list = all.slice(0, 4);
    var cur = list.find(function (v) { return v.id === pageSt.featId; }) || list[0];
    if (!cur) return "";
    pageSt.featId = cur.id;
    var u = videoUrls(cur);
    var link = resolveToolLink(cur.targets);
    var isBili = cur.platform !== "youtube";
    var plRows = list.slice(0, 4).map(function (v, idx) {
      var active = v.id === cur.id;
      return '<button type="button" class="vid-pl-item' + (active ? " active" : "") + '" data-vid-feat="' + esc(v.id) + '">' +
        '<span class="vid-pl-idx">' + String(idx + 1).padStart(2, "0") + '</span>' +
        '<span class="vid-pl-info"><b>' + esc(v.title) + '</b><small>' + esc(v.up) + (v.dur ? ' · ' + esc(v.dur) : '') + (v.play ? ' · ' + fmtPlay(v.play) : '') + '</small></span>' +
      '</button>';
    }).join("");
    return '<section class="vid-featured" aria-label="编辑精选视频">' +
      '<div class="vid-stage" data-stage-embed="' + esc(u.embed) + '" data-stage-watch="' + esc(u.watch) + '" data-stage-up="' + esc(cur.up || "原作者") + '" data-stage-plat="' + (isBili ? "bili" : "yt") + '">' +
        '<div class="vid-stage-screen" id="vidStageScreen">' + thumbHtml(cur, 'data-vid-stage-play="' + esc(cur.id) + '"') + '</div>' +
        '<div class="vid-stage-body">' +
          '<div class="vid-stage-head">' +
            '<span class="vid-cat-chip">' + esc(CAT_MAP[cur.cat] || "精选") + '</span>' +
            '<span class="vid-stage-meta">' + esc(cur.up) + (cur.play ? ' · ' + fmtPlay(cur.play) : '') + ' · ' + esc(cur.date || "") + '</span>' +
          '</div>' +
          '<h2 class="vid-stage-title">' + esc(cur.title) + '</h2>' +
          (cur.note ? '<p class="vid-takeaway">' + esc(cur.note) + '</p>' : '') +
          '<div class="vid-stage-acts">' +
            '<a class="btn btn-primary btn-sm" href="' + esc(u.watch) + '" target="_blank" rel="noopener noreferrer">去原站观看 ↗</a>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-vid-stage-play="' + esc(cur.id) + '">官方播放器预览</button>' +
            (link ? '<a class="btn btn-ghost btn-sm" href="' + esc(link.href) + '">查看 ' + esc(link.label) + ' →</a>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<aside class="vid-playlist">' +
        '<div class="vid-pl-head"><span>编辑精选</span><small>' + list.slice(0, 4).length + ' 条必看</small></div>' +
        '<div class="vid-pl-list">' + plRows + '</div>' +
      '</aside>' +
    '</section>';
  }

  function addFormHtml(isPage) {
    var catOpts = VID_CATS.filter(function (c) { return c[0] !== "all"; }).map(function (c) {
      return '<option value="' + c[0] + '">' + c[1] + '</option>';
    }).join("");
    return '<div class="vid-add-wrap" id="vidAddWrap" hidden>' +
      '<form class="vid-add-form' + (isPage ? " vid-add-form-page" : "") + '" id="vidAddForm" data-vid-mode="' + (isPage ? "page" : "detail") + '">' +
        '<input id="vidUrlInput" type="text" required placeholder="粘贴 B站分享文案 / 链接 / BV号 / YouTube链接" autocomplete="off" />' +
        '<button type="button" class="btn btn-ghost btn-sm" data-vid-fetch>自动提取</button>' +
        '<input id="vidTitleInput" type="text" required maxlength="80" placeholder="视频标题" autocomplete="off" />' +
        '<input id="vidUpInput" type="text" maxlength="32" placeholder="UP 主（选填）" autocomplete="off" />' +
        (isPage ? '<select id="vidCatInput" aria-label="视频分类">' + catOpts + '</select><input id="vidTargetInput" type="text" maxlength="40" placeholder="关联 ID（选填）" autocomplete="off" />' : '') +
        '<button type="submit" class="btn btn-primary btn-sm">添加预览</button>' +
      '</form>' +
      '<label class="vid-agree"><input id="vidAgreeChk" type="checkbox" required /> 我确认仅填写合法公开的原站链接，不含盗版搬运或违法违规内容（仅本地浏览器预览，不自动公开发布）</label>' +
      '<div class="vid-parse-hint" id="vidParseHint">纯本地解析 B站分享口令（识别 BV 号与【标题】）或 YouTube 链接，不向第三方代理发送数据。</div>' +
    '</div>';
  }

  function innerDetailHtml(ctx) {
    var list = matchVideos(ctx);
    var kw = encodeURIComponent((ctx.name || "") + " 教程");
    var biliSearch = "https://search.bilibili.com/all?keyword=" + kw;
    var ytSearch = "https://www.youtube.com/results?search_query=" + kw;
    var body = list.length
      ? '<div class="vid-grid">' + list.map(function (v) { return cardHtml(v, false); }).join("") + '</div>'
      : '<div class="vid-empty">暂无相关精选视频，可搜 B站 / YouTube 或点「+ 添加视频」粘贴链接预览。</div>';
    return '<div class="vid-head">' +
        '<h2 style="margin:0">UP 主实测与教程</h2>' +
        '<div class="vid-head-acts">' +
          '<a class="btn btn-ghost btn-sm" href="' + biliSearch + '" target="_blank" rel="noopener noreferrer">B站搜 ↗</a>' +
          '<a class="btn btn-ghost btn-sm" href="' + ytSearch + '" target="_blank" rel="noopener noreferrer">YouTube 搜 ↗</a>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-vid-toggle-add>+ 添加视频</button>' +
        '</div>' +
      '</div>' + addFormHtml(false) + body +
      '<p class="vid-detail-legal">视频均跳转原站或调用官方播放器，版权归原 UP 主 · <a href="#/legal">版权与下架声明 →</a></p>';
  }

  function panelHtml(t) {
    if (!t) return "";
    var ctx = ctxFromTool(t);
    lastCtx = ctx;
    return '<section class="panel vid-panel" id="vidPanel" data-vid-target="' + esc(ctx.id) + '">' + innerDetailHtml(ctx) + '</section>';
  }

  function pageFiltered(all) {
    var q = pageSt.q.trim().toLowerCase();
    var arr = all.filter(function (v) {
      if (pageSt.plat !== "all" && v.platform !== pageSt.plat) return false;
      if (!matchesCat(v, pageSt.cat)) return false;
      if (pageSt.up !== "all" && v.up !== pageSt.up) return false;
      if (!q) return true;
      return [v.title, v.note || "", v.up || "", v.tag || "", v.bvid || "", v.ytId || "", (v.targets || []).join(" ")].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    if (pageSt.sort === "play") {
      arr = arr.slice().sort(function (a, b) { return (b.play || 0) - (a.play || 0); });
    } else if (pageSt.sort === "date") {
      arr = arr.slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
    } else {
      arr = arr.slice().sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.play || 0) - (a.play || 0); });
    }
    return arr;
  }

  function pageContentHtml(all) {
    var filtered = pageFiltered(all || allVideos());
    if (!filtered.length) return '<div class="vid-empty">当前筛选下暂无视频，可切换条件或点右上角「+ 添加视频」。</div>';
    return '<div class="vid-grid vid-page-grid">' + filtered.map(function (v) { return cardHtml(v, true); }).join("") + '</div>';
  }

  function renderPage(container) {
    pageSt.root = container || pageSt.root;
    if (!pageSt.root) return;
    var all = allVideos();
    var ups = [];
    all.forEach(function (v) { if (v.up && ups.indexOf(v.up) === -1) ups.push(v.up); });
    var isDefaultView = !pageSt.q.trim() && pageSt.plat === "all" && pageSt.cat === "all" && pageSt.up === "all";
    var catTabs = VID_CATS.map(function (c) {
      var cnt = all.filter(function (v) { return matchesCat(v, c[0]); }).length;
      return '<button type="button" class="tab' + (pageSt.cat === c[0] ? " active" : "") + '" data-vid-cat="' + c[0] + '">' + c[1] + ' (' + cnt + ')</button>';
    }).join("");
    pageSt.root.innerHTML = '<div class="wrap sub-page">' +
      '<header class="sub-head"><div><h1>UP主视频</h1><p>精选 ' + all.length + ' 条高播放真实教程 · 覆盖 ' + ups.length + ' 位创作者</p></div>' +
      '<div class="sub-meta-row">' +
        '<a class="btn btn-ghost btn-sm" href="https://search.bilibili.com/all?keyword=' + encodeURIComponent("AI 编程 大模型 实测") + '" target="_blank" rel="noopener noreferrer">B站更多 ↗</a>' +
        '<button type="button" class="btn btn-primary btn-sm" data-vid-toggle-add>+ 添加视频</button>' +
      '</div></header>' +
      addFormHtml(true) +
      (isDefaultView ? featuredHtml(all) : '') +
      '<div class="sub-bar">' +
        '<div class="sub-bar-row">' +
          '<div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
          '<input id="videosSearch" type="search" aria-label="搜索视频标题、UP 主或关键词" value="' + esc(pageSt.q) + '" placeholder="搜索视频、UP 主或关键词..." autocomplete="off"></div>' +
          '<div class="vid-ctrl-group">' +
            '<div class="lb-tabs">' + [["featured", "精选"], ["play", "播放最高"], ["date", "最新"]].map(function (s) {
              return '<button type="button" class="lb-tab' + (pageSt.sort === s[0] ? " active" : "") + '" data-vid-sort="' + s[0] + '">' + s[1] + '</button>';
            }).join("") + '</div>' +
            '<div class="lb-tabs">' + [["all", "全部"], ["bilibili", "B站"], ["youtube", "YouTube"]].map(function (p) {
              return '<button type="button" class="lb-tab' + (pageSt.plat === p[0] ? " active" : "") + '" data-vid-plat="' + p[0] + '">' + p[1] + '</button>';
            }).join("") + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="sub-bar-row">' +
          '<div class="tabs" style="margin:0">' + catTabs + '</div>' +
          '<select id="vidUpSel" class="sub-select" aria-label="筛选 UP 主"><option value="all">全部 UP 主</option>' +
            ups.map(function (u) { return '<option value="' + esc(u) + '"' + (pageSt.up === u ? " selected" : "") + '>' + esc(u) + '</option>'; }).join("") +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div id="videosContent">' + pageContentHtml(all) + '</div>' +
      '<div class="vid-legal-bar">' +
        '<p><b>版权与合规声明：</b>本页仅提供公开教程索引、原站直达与平台官方外链播放器，不存储、不缓存、不搬运任何视频文件；视频著作权及商标权均归原 UP 主与原平台所有。播放数据为收录时公开快照仅供参考。权利人如需撤下链接，请联系 <a href="mailto:haoranc372@gmail.com">haoranc372@gmail.com</a>（24 小时内处理）· <a href="#/legal">完整声明 →</a></p>' +
      '</div>' +
      '<div class="vid-quick-bar">' +
        '<span>原站检索（支持原作者流量）</span>' +
        '<div class="vid-quick-links">' +
          '<a class="btn btn-ghost btn-sm" href="https://search.bilibili.com/all?keyword=' + encodeURIComponent("大模型实测") + '" target="_blank" rel="noopener noreferrer">B站搜实测 ↗</a>' +
          '<a class="btn btn-ghost btn-sm" href="https://search.bilibili.com/all?keyword=' + encodeURIComponent("Ollama LM Studio 本地部署") + '" target="_blank" rel="noopener noreferrer">B站搜部署 ↗</a>' +
          '<a class="btn btn-ghost btn-sm" href="https://www.youtube.com/results?search_query=' + encodeURIComponent("AI coding MCP tutorial") + '" target="_blank" rel="noopener noreferrer">YouTube 教程 ↗</a>' +
        '</div>' +
      '</div></div>';
  }

  function refreshActiveView() {
    if (document.getElementById("videosContent")) { renderPage(); return; }
    var el = document.getElementById("vidPanel");
    if (el && lastCtx.id) el.innerHTML = innerDetailHtml(lastCtx);
  }
  function copyJson(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toastMsg("配置已复制，可粘入 js/videos.js"); }, function () { toastMsg("复制失败"); });
    } else toastMsg("当前环境不支持一键复制");
  }
  function stopAllCardPlayers() {
    document.querySelectorAll(".vid-card.is-playing").forEach(function (other) {
      other.classList.remove("is-playing");
      var os = other.querySelector(".vid-player-slot");
      if (os) { os.innerHTML = ""; os.hidden = true; }
    });
  }
  function mountIframe(container, embed, isBili, closeBtnAttr, upName, watchUrl) {
    var srcLabel = isBili ? "B站官方外链播放器" : "YouTube 官方隐私播放器";
    container.innerHTML = '<div class="vid-frame-wrap"><iframe src="' + esc(embed) + '" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="no-referrer" loading="lazy" title="' + esc(srcLabel) + '"></iframe></div>' +
      '<div class="vid-playing-bar"><span>原作者：' + esc(upName || "UP 主") + ' · ' + srcLabel + '（本站不存储或转码视频）</span>' +
      '<div class="vid-playing-acts">' + (watchUrl ? '<a class="btn btn-ghost btn-sm" href="' + esc(watchUrl) + '" target="_blank" rel="noopener noreferrer">去原站支持 UP 主 ↗</a>' : '') +
      '<button type="button" class="btn btn-ghost btn-sm" ' + closeBtnAttr + '>收起</button></div></div>';
  }

  document.addEventListener("input", function (e) {
    if (e.target.id === "videosSearch") {
      pageSt.q = e.target.value;
      var vc = document.getElementById("videosContent");
      if (vc) vc.innerHTML = pageContentHtml();
      return;
    }
    if (e.target.id === "vidUrlInput") {
      var hint = document.getElementById("vidParseHint");
      var meta = extractShareMeta(e.target.value);
      if (!hint) return;
      if (!e.target.value.trim()) {
        hint.textContent = "纯本地解析 B站分享口令（识别 BV 号与【标题】）或 YouTube 链接，不向第三方代理发送数据。";
        return;
      }
      if (!meta) { hint.textContent = "未识别到有效的 B站 BV 号或 YouTube 视频 ID。"; return; }
      var tInp = document.getElementById("vidTitleInput");
      if (meta.title && tInp && !tInp.value.trim()) tInp.value = meta.title;
      hint.textContent = "已识别：" + (meta.platform === "bilibili" ? ("B站 " + meta.bvid) : ("YouTube " + meta.ytId)) + (meta.title ? (" · 已本地提取标题") : " · 请补填原视频标题与作者");
    }
  });

  document.addEventListener("change", function (e) {
    if (e.target.id === "vidUpSel") { pageSt.up = e.target.value; renderPage(); }
  });

  document.addEventListener("click", function (e) {
    var vp = e.target.closest("[data-vid-plat]");
    if (vp) { pageSt.plat = vp.getAttribute("data-vid-plat"); renderPage(); return; }
    var vs = e.target.closest("[data-vid-sort]");
    if (vs) { pageSt.sort = vs.getAttribute("data-vid-sort"); renderPage(); return; }
    var vc = e.target.closest("[data-vid-cat]");
    if (vc) { pageSt.cat = vc.getAttribute("data-vid-cat"); renderPage(); return; }
    var vf = e.target.closest("[data-vid-feat]");
    if (vf) { pageSt.featId = vf.getAttribute("data-vid-feat"); renderPage(); return; }
    var tog = e.target.closest("[data-vid-toggle-add]");
    if (tog) {
      var wrap = document.getElementById("vidAddWrap");
      if (wrap) { wrap.hidden = !wrap.hidden; if (!wrap.hidden) { var inp = document.getElementById("vidUrlInput"); if (inp) inp.focus(); } }
      return;
    }
    var fetchBtn = e.target.closest("[data-vid-fetch]");
    if (fetchBtn) {
      var uInp = document.getElementById("vidUrlInput"), tInp = document.getElementById("vidTitleInput"), hint = document.getElementById("vidParseHint");
      var meta = extractShareMeta(uInp ? uInp.value : "");
      if (!meta) { toastMsg("请先粘贴有效的原站视频链接或 BV 号"); return; }
      if (meta.title && tInp) tInp.value = meta.title;
      if (hint) {
        hint.textContent = meta.title
          ? ("已从分享文案本地提取：" + (meta.platform === "bilibili" ? meta.bvid : meta.ytId) + " 与标题，请补填原 UP 主后添加。")
          : ("已识别 " + (meta.platform === "bilibili" ? ("B站 " + meta.bvid) : ("YouTube " + meta.ytId)) + "（为遵守隐私与平台条款，请手动填写原标题与作者，不调用非官方代理接口）。");
      }
      toastMsg(meta.title ? "已本地提取标题" : "已识别 ID，请补填标题与作者");
      return;
    }
    var sPlay = e.target.closest("[data-vid-stage-play]");
    if (sPlay) {
      var stg = sPlay.closest(".vid-stage"), scr = document.getElementById("vidStageScreen");
      if (!stg || !scr) return;
      stopAllCardPlayers();
      mountIframe(scr, stg.getAttribute("data-stage-embed") || "", stg.getAttribute("data-stage-plat") === "bili", 'data-vid-stage-close="1"', stg.getAttribute("data-stage-up") || "", stg.getAttribute("data-stage-watch") || "");
      return;
    }
    if (e.target.closest("[data-vid-stage-close]")) { renderPage(); return; }
    var pClose = e.target.closest("[data-vid-card-close]");
    if (pClose) {
      var cardC = pClose.closest(".vid-card");
      if (cardC) { cardC.classList.remove("is-playing"); var sc = cardC.querySelector(".vid-player-slot"); if (sc) { sc.innerHTML = ""; sc.hidden = true; } }
      return;
    }
    var play = e.target.closest("[data-vid-play]");
    if (play) {
      var card = play.closest(".vid-card");
      if (!card) return;
      var slot = card.querySelector(".vid-player-slot");
      if (!slot) return;
      stopAllCardPlayers();
      card.classList.add("is-playing");
      slot.hidden = false;
      mountIframe(slot, card.getAttribute("data-vid-embed") || "", card.getAttribute("data-vid-plat") === "bili", 'data-vid-card-close="1"', card.getAttribute("data-vid-up") || "", card.getAttribute("data-vid-watch") || "");
      return;
    }
    var cp = e.target.closest("[data-vid-copy]");
    if (cp) {
      var found = loadCustom().find(function (x) { return x.id === cp.getAttribute("data-vid-copy"); });
      if (found) copyJson(JSON.stringify(found, null, 2));
      return;
    }
    var dl = e.target.closest("[data-vid-del]");
    if (dl) {
      var did = dl.getAttribute("data-vid-del");
      saveCustom(loadCustom().filter(function (x) { return x.id !== did; }));
      refreshActiveView();
      toastMsg("已移除本地视频");
    }
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id !== "vidAddForm") return;
    e.preventDefault();
    var chk = document.getElementById("vidAgreeChk");
    if (chk && !chk.checked) { toastMsg("请先勾选版权与合规确认"); return; }
    var mode = e.target.getAttribute("data-vid-mode") || "detail";
    var meta = extractShareMeta((document.getElementById("vidUrlInput") || {}).value || "");
    if (!meta) { toastMsg("请输入有效的 B站 BV 号或 YouTube 链接"); return; }
    var title = ((document.getElementById("vidTitleInput") || {}).value || "").trim() || meta.title;
    if (!title) { toastMsg("请输入视频标题"); return; }
    var up = ((document.getElementById("vidUpInput") || {}).value || "").trim();
    var cat = "coding", targets = [];
    if (mode === "page") {
      cat = ((document.getElementById("vidCatInput") || {}).value) || "coding";
      var rawTg = ((document.getElementById("vidTargetInput") || {}).value || "").trim();
      if (rawTg) targets = rawTg.split(/[,，\s]+/).filter(Boolean);
    } else {
      cat = lastCtx.cat === "mcp" ? "mcp" : (lastCtx.modelId ? "model" : "coding");
      if (lastCtx.id) targets = [lastCtx.id];
    }
    var now = new Date();
    var entry = {
      id: "custom-" + Date.now(), platform: meta.platform, cat: cat, fmt: "用户添加",
      tag: meta.platform === "bilibili" ? "BILIBILI" : "YOUTUBE",
      title: title, note: "", up: up || "UP 主推荐", dur: "", play: 0,
      date: now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0"),
      targets: targets
    };
    if (meta.bvid) entry.bvid = meta.bvid;
    if (meta.ytId) entry.ytId = meta.ytId;
    var list = loadCustom();
    list.unshift(entry);
    saveCustom(list);
    refreshActiveView();
    toastMsg("已添加本地预览，可点「复制」固化到站点");
  });

  window.VIDEO_UI = {
    panelHtml: panelHtml,
    renderPage: renderPage,
    parseVideoUrl: parseVideoUrl,
    extractShareMeta: extractShareMeta,
    matchVideos: matchVideos,
    VID_CATS: VID_CATS
  };
})();
