/* 模界 ModelHub — Lightweight UP Creator Tutorial Video Module */
window.VIDEO_GUIDES = [
  {
    id: "v-cline-1",
    platform: "bilibili",
    bvid: "BV1DdcgeuEK5",
    title: "VSCode AI 插件 Cline 实操教程",
    up: "程序员寒山",
    dur: "11:33",
    date: "2025-01",
    targets: ["cline", "coding"]
  },
  {
    id: "v-qwen-1",
    platform: "bilibili",
    bvid: "BV1mnpp6qEYn",
    title: "Qwen 编程版本实测与速度对比",
    up: "AI观模者",
    dur: "13:33",
    date: "2026-10",
    targets: ["qwen", "coding"]
  }
];

(function () {
  var K_CUSTOM = "mj_custom_videos_v1";
  var lastCtx = {};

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
  function toastMsg(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("show"); }, 2200);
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

  function videoUrls(v) {
    if (v.platform === "youtube" && v.ytId) {
      return {
        watch: "https://www.youtube.com/watch?v=" + encodeURIComponent(v.ytId),
        embed: "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(v.ytId) + "?autoplay=1&rel=0"
      };
    }
    return {
      watch: "https://www.bilibili.com/video/" + encodeURIComponent(v.bvid || ""),
      embed: "https://player.bilibili.com/player.html?bvid=" + encodeURIComponent(v.bvid || "") + "&high_quality=1&danmaku=0&autoplay=1"
    };
  }

  function ctxFromTool(t) {
    return {
      id: t.id || "",
      modelId: t.modelId || "",
      vendorKey: t.vendorKey || "",
      cat: t.cat || "",
      name: t.name || t.id || ""
    };
  }

  function matchVideos(ctx) {
    var all = (window.VIDEO_GUIDES || []).map(function (v) { return Object.assign({ isCustom: false }, v); })
      .concat(loadCustom().map(function (v) { return Object.assign({ isCustom: true }, v); }));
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

  function cardHtml(v) {
    var u = videoUrls(v);
    var isBili = v.platform !== "youtube";
    var platCls = isBili ? "bili" : "yt";
    var platTxt = isBili ? "B站" : "YouTube";
    var metaBits = [];
    if (v.up) metaBits.push(esc(v.up));
    if (v.dur) metaBits.push(esc(v.dur));
    if (v.date) metaBits.push(esc(v.date));
    var customBtns = v.isCustom
      ? '<button type="button" class="btn btn-ghost btn-sm" data-vid-copy="' + esc(v.id) + '">复制配置</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-vid-del="' + esc(v.id) + '">移除</button>'
      : '';
    return '<article class="vid-card" data-vid-id="' + esc(v.id) + '" data-vid-embed="' + esc(u.embed) + '" data-vid-plat="' + platCls + '">' +
      '<div class="vid-meta"><span class="vid-plat ' + platCls + '">' + platTxt + '</span>' +
        (metaBits.length ? '<span>' + metaBits.join(" · ") + '</span>' : '') +
        (v.isCustom ? '<span class="vid-local-tag">本地预览</span>' : '') +
      '</div>' +
      '<h3 class="vid-title">' + esc(v.title) + '</h3>' +
      '<div class="vid-acts">' +
        '<button type="button" class="btn btn-primary btn-sm" data-vid-play="' + esc(v.id) + '">▶ 站内预览</button>' +
        '<a class="btn btn-ghost btn-sm" href="' + esc(u.watch) + '" target="_blank" rel="noopener noreferrer">原站高清 ↗</a>' +
        customBtns +
      '</div>' +
      '<div class="vid-player-slot" hidden></div>' +
    '</article>';
  }

  function innerHtml(ctx) {
    var list = matchVideos(ctx);
    var kw = encodeURIComponent((ctx.name || "") + " 教程");
    var biliSearch = "https://search.bilibili.com/all?keyword=" + kw;
    var ytSearch = "https://www.youtube.com/results?search_query=" + kw;
    var body = list.length
      ? '<div class="vid-grid">' + list.map(cardHtml).join("") + '</div>'
      : '<div class="vid-empty">暂无精选视频，点右上角可搜 B站 / YouTube 或直接粘贴链接预览。</div>';
    return '<div class="vid-head">' +
        '<h2 style="margin:0">教程视频</h2>' +
        '<div class="vid-head-acts">' +
          '<a class="btn btn-ghost btn-sm" href="' + biliSearch + '" target="_blank" rel="noopener noreferrer">B站搜 ↗</a>' +
          '<a class="btn btn-ghost btn-sm" href="' + ytSearch + '" target="_blank" rel="noopener noreferrer">YouTube 搜 ↗</a>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-vid-toggle-add>+ 添加视频</button>' +
        '</div>' +
      '</div>' +
      '<form class="vid-add-form" id="vidAddForm" hidden>' +
        '<input id="vidUrlInput" type="text" required placeholder="粘贴 B站/YouTube 链接或 BV 号" autocomplete="off" />' +
        '<input id="vidTitleInput" type="text" required maxlength="80" placeholder="视频标题" autocomplete="off" />' +
        '<input id="vidUpInput" type="text" maxlength="32" placeholder="UP 主 / 作者（选填）" autocomplete="off" />' +
        '<button type="submit" class="btn btn-primary btn-sm">添加并预览</button>' +
      '</form>' + body;
  }

  function panelHtml(t) {
    if (!t) return "";
    var ctx = ctxFromTool(t);
    lastCtx = ctx;
    return '<section class="panel vid-panel" id="vidPanel" data-vid-target="' + esc(ctx.id) + '">' + innerHtml(ctx) + '</section>';
  }

  function rerenderPanel() {
    var el = document.getElementById("vidPanel");
    if (!el || !lastCtx.id) return;
    el.innerHTML = innerHtml(lastCtx);
  }

  function copyJson(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toastMsg("配置已复制，可粘入 js/videos.js"); }, function () { toastMsg("复制失败"); });
    } else {
      toastMsg("当前环境不支持一键复制");
    }
  }

  document.addEventListener("click", function (e) {
    var tog = e.target.closest("[data-vid-toggle-add]");
    if (tog) {
      var fm = document.getElementById("vidAddForm");
      if (fm) { fm.hidden = !fm.hidden; if (!fm.hidden) { var inp = document.getElementById("vidUrlInput"); if (inp) inp.focus(); } }
      return;
    }
    var play = e.target.closest("[data-vid-play]");
    if (play) {
      var card = play.closest(".vid-card");
      if (!card) return;
      var slot = card.querySelector(".vid-player-slot");
      if (!slot) return;
      var isOpen = card.classList.contains("is-playing");
      document.querySelectorAll(".vid-card.is-playing").forEach(function (other) {
        other.classList.remove("is-playing");
        var os = other.querySelector(".vid-player-slot");
        if (os) { os.innerHTML = ""; os.hidden = true; }
        var ob = other.querySelector("[data-vid-play]");
        if (ob) ob.textContent = "▶ 站内预览";
      });
      if (isOpen) return;
      var embed = card.getAttribute("data-vid-embed") || "";
      var isBili = card.getAttribute("data-vid-plat") === "bili";
      card.classList.add("is-playing");
      play.textContent = "收起预览";
      slot.hidden = false;
      slot.innerHTML = '<div class="vid-frame-wrap"><iframe src="' + esc(embed) + '" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="no-referrer" loading="lazy" title="教程视频预览"></iframe></div>' +
        (isBili ? '<p class="vid-note">外链播放器默认标清，看代码建议点「原站高清 ↗」。</p>' : '');
      return;
    }
    var cp = e.target.closest("[data-vid-copy]");
    if (cp) {
      var cid = cp.getAttribute("data-vid-copy");
      var found = loadCustom().find(function (x) { return x.id === cid; });
      if (found) copyJson(JSON.stringify(found, null, 2));
      return;
    }
    var dl = e.target.closest("[data-vid-del]");
    if (dl) {
      var did = dl.getAttribute("data-vid-del");
      saveCustom(loadCustom().filter(function (x) { return x.id !== did; }));
      rerenderPanel();
      toastMsg("已移除本地视频");
    }
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id !== "vidAddForm") return;
    e.preventDefault();
    var uInp = document.getElementById("vidUrlInput");
    var tInp = document.getElementById("vidTitleInput");
    var aInp = document.getElementById("vidUpInput");
    var parsed = parseVideoUrl(uInp ? uInp.value : "");
    if (!parsed) { toastMsg("请输入有效的 B站 BV 号或 YouTube 链接"); return; }
    var title = (tInp ? tInp.value : "").trim();
    if (!title) return;
    var up = (aInp ? aInp.value : "").trim();
    var now = new Date();
    var entry = Object.assign({
      id: "custom-" + Date.now(),
      title: title,
      up: up || "UP 主推荐",
      dur: "",
      date: now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0"),
      targets: [lastCtx.id].filter(Boolean)
    }, parsed);
    var list = loadCustom();
    list.unshift(entry);
    saveCustom(list);
    rerenderPanel();
    toastMsg("已添加本地预览，可点「复制配置」固化到站点");
  });

  window.VIDEO_UI = { panelHtml: panelHtml, parseVideoUrl: parseVideoUrl, matchVideos: matchVideos };
})();
