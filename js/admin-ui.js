(function () {
  var st = { tab: "reports", reportFilter: "open", q: "", data: { reports: [], comments: [], chats: [], ratings: [] }, loading: false, confirmKey: "", confirmTimer: null, root: null };
  var T = function (zh, en) { return window.MJ_I18N ? window.MJ_I18N.t(zh, en) : zh; };
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function fmtTime(iso) { var d = new Date(iso); return isNaN(d.getTime()) ? "—" : d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function kindBadge(k) { return k === "chat" ? T("聊天", "Chat") : (k === "rating" ? T("评分", "Rating") : T("评论", "Comment")); }
  function listHtml() {
    var q = st.q.trim().toLowerCase(), d = st.data;
    var match = function (arr) { return !q || arr.join(" ").toLowerCase().indexOf(q) !== -1; };
    if (st.tab === "reports") {
      var rs = (d.reports || []).filter(function (r) {
        if (st.reportFilter === "open" && r.status !== "open") return false;
        return match([r.kind, r.target_id, r.snippet, r.reason, r.reporter_name, r.status]);
      });
      if (!rs.length) return '<div class="empty-line"><span>' + (st.reportFilter === "open" ? T("暂无待处理举报。", "No open reports.") : T("暂无举报记录。", "No reports in queue.")) + '</span></div>';
      return '<div class="admin-list">' + rs.map(function (r) {
        var href = r.kind === "chat" ? ("#/chat?ch=" + encodeURIComponent(r.target_id)) : (r.kind === "comment" ? ("#/tool/" + encodeURIComponent(r.target_id)) : "#/cn-light");
        var delKey = "rpt:" + r.id, isCfm = st.confirmKey === delKey;
        var stCls = r.status === "open" ? "paid" : (r.status === "resolved" ? "open" : "");
        var stTxt = r.status === "open" ? T("待处理", "Open") : (r.status === "resolved" ? T("已处理", "Resolved") : T("已忽略", "Dismissed"));
        return '<div class="admin-row"><div class="admin-row-main"><div class="admin-meta"><span class="chip ' + stCls + '">' + stTxt + '</span><span class="chip">' + kindBadge(r.kind) + '</span><b>' + esc(r.reporter_name || "?") + '</b><a href="' + href + '">' + esc(r.target_id) + ' ↗</a><time class="mono-val">' + fmtTime(r.created_at) + '</time></div>' +
          (r.snippet ? '<p class="admin-snip">' + esc(r.snippet) + '</p>' : '') +
          (r.reason ? '<p class="admin-reason">' + T("理由：", "Reason: ") + esc(r.reason) + '</p>' : '') + '</div>' +
          '<div class="admin-acts">' +
            (r.status === "open" ? '<button type="button" class="btn btn-primary btn-sm" data-adm-resolve="' + esc(r.id) + '" data-adm-st="resolved">' + T("标已处理", "Resolve") + '</button><button type="button" class="btn btn-ghost btn-sm" data-adm-resolve="' + esc(r.id) + '" data-adm-st="dismissed">' + T("忽略", "Dismiss") + '</button>' : '') +
            '<button type="button" class="btn btn-ghost btn-sm' + (isCfm ? " btn-del-confirm" : "") + '" data-adm-del="' + esc(r.item_id) + '" data-adm-kind="' + esc(r.kind) + '" data-adm-target="' + esc(r.target_id) + '" data-adm-ckey="' + esc(delKey) + '" data-adm-rid="' + esc(r.id) + '" data-adm-rst="' + esc(r.status) + '">' + (isCfm ? T("确认删原帖?", "Confirm?") : T("删原内容", "Delete")) + '</button>' +
          '</div></div>';
      }).join("") + '</div>';
    }
    if (st.tab === "comments") {
      var cs = (d.comments || []).filter(function (c) { return match([c.target_id, c.user_name, c.content]); });
      if (!cs.length) return '<div class="empty-line"><span>' + T("暂无评论。", "No comments.") + '</span></div>';
      return '<div class="admin-list">' + cs.map(function (c) {
        var delKey = "cmt:" + c.id, isCfm = st.confirmKey === delKey;
        return '<div class="admin-row"><div class="admin-row-main"><div class="admin-meta">' + (c.is_pinned ? '<span class="cmt-pin-badge">📌 ' + T("置顶", "Pinned") + '</span>' : '') + '<b>' + esc(c.user_name) + '</b><a href="#/tool/' + encodeURIComponent(c.target_id) + '">' + esc(c.target_id) + ' ↗</a><time class="mono-val">' + fmtTime(c.created_at) + '</time></div><p class="admin-snip">' + esc(c.content) + '</p></div>' +
          '<div class="admin-acts"><button type="button" class="btn btn-ghost btn-sm" data-adm-pin="' + esc(c.id) + '" data-adm-target="' + esc(c.target_id) + '" data-adm-next="' + (c.is_pinned ? "0" : "1") + '">' + (c.is_pinned ? T("取消置顶", "Unpin") : T("置顶", "Pin")) + '</button>' +
          '<button type="button" class="btn btn-ghost btn-sm' + (isCfm ? " btn-del-confirm" : "") + '" data-adm-del="' + esc(c.id) + '" data-adm-kind="comment" data-adm-target="' + esc(c.target_id) + '" data-adm-ckey="' + esc(delKey) + '">' + (isCfm ? T("确认删除?", "Confirm?") : T("删除", "Delete")) + '</button></div></div>';
      }).join("") + '</div>';
    }
    var rows = (d.chats || []).map(function (m) { return { kind: "chat", id: m.id, target: m.channel || "general", author: m.user_name, text: m.content || (m.model_card ? "[Card] " + m.model_card.name : ""), ts: m.created_at }; })
      .concat((d.ratings || []).map(function (r) { return { kind: "rating", id: r.id, target: r.model_id, author: r.user_name, text: "★" + r.score + " " + (r.comment || ""), ts: r.updated_at }; }))
      .sort(function (a, b) { return new Date(b.ts) - new Date(a.ts); })
      .filter(function (x) { return match([x.kind, x.target, x.author, x.text]); });
    if (!rows.length) return '<div class="empty-line"><span>' + T("暂无记录。", "No items.") + '</span></div>';
    return '<div class="admin-list">' + rows.map(function (x) {
      var delKey = x.kind + ":" + x.id, isCfm = st.confirmKey === delKey;
      var href = x.kind === "chat" ? ("#/chat?ch=" + encodeURIComponent(x.target)) : "#/cn-light?tab=model";
      return '<div class="admin-row"><div class="admin-row-main"><div class="admin-meta"><span class="chip">' + kindBadge(x.kind) + '</span><b>' + esc(x.author) + '</b><a href="' + href + '">' + esc(x.target) + ' ↗</a><time class="mono-val">' + fmtTime(x.ts) + '</time></div><p class="admin-snip">' + esc(x.text) + '</p></div>' +
        '<div class="admin-acts"><button type="button" class="btn btn-ghost btn-sm' + (isCfm ? " btn-del-confirm" : "") + '" data-adm-del="' + esc(x.id) + '" data-adm-kind="' + x.kind + '" data-adm-target="' + esc(x.target) + '" data-adm-ckey="' + esc(delKey) + '">' + (isCfm ? T("确认删除?", "Confirm?") : T("删除", "Delete")) + '</button></div></div>';
    }).join("") + '</div>';
  }
  function load() {
    if (!window.AUTH_HUB || !window.AUTH_HUB.isAdmin || !window.AUTH_HUB.isAdmin()) return;
    st.loading = true; draw();
    window.AUTH_HUB.fetchAdminQueue().then(function (r) {
      st.loading = false;
      if (r && r.ok) st.data = r;
      else if (window.MJ_TOAST) window.MJ_TOAST((r && r.error && r.error.message) || T("加载失败", "Load failed"));
      if (document.getElementById("adminRoot")) draw();
    });
  }
  function draw() {
    if (!st.root) return;
    var hub = window.AUTH_HUB, isAdmin = !!(hub && hub.isAdmin && hub.isAdmin());
    if (!isAdmin) {
      st.root.innerHTML = '<div class="wrap sub-page" id="adminRoot"><header class="sub-head"><div><h1>' + T("管理员审核台", "Moderation Console") + '</h1><p>' + T("仅站长授权账号可访问。请使用管理员 Google 账号登录后重试。", "Restricted to site administrators. Sign in with the admin account to continue.") + '</p></div></header><div class="actions"><button type="button" class="btn btn-primary btn-sm" data-open-auth>' + T("切换 / 登录账号", "Sign in / Switch") + '</button><a class="btn btn-ghost btn-sm" href="#/">' + T("返回首页", "Home") + '</a></div></div>';
      return;
    }
    var openCnt = (st.data.reports || []).filter(function (r) { return r.status === "open"; }).length;
    var commCnt = (st.data.chats || []).length + (st.data.ratings || []).length;
    st.root.innerHTML = '<div class="wrap sub-page" id="adminRoot">' +
      '<header class="sub-head"><div><div class="crumb"><a href="#/">' + T("首页", "Home") + '</a> / ' + T("审核管理", "Moderation") + '</div><h1>' + T("管理员审核台", "Moderation Console") + '</h1><p>' + T("集中处理站内举报、置顶说明与全站评论/聊天/评分清理", "Review reports, pin comments, and moderate posts across the site") + '</p></div>' +
      '<div class="sub-meta-row"><a class="btn btn-ghost btn-sm" href="#/legal">' + T("规则参考 →", "Rules →") + '</a><button type="button" class="sub-sync-btn" data-adm-refresh>' + (st.loading ? T("加载中…", "Loading...") : T("刷新队列", "Refresh")) + '</button></div></header>' +
      '<div class="sub-bar"><div class="sub-bar-row">' +
        '<div class="sub-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="adminSearch" type="search" value="' + esc(st.q) + '" placeholder="' + T("搜索用户、内容、目标 ID...", "Search user, text or target ID...") + '" autocomplete="off"></div>' +
        '<div class="lb-tabs">' +
          '<button type="button" class="lb-tab' + (st.tab === "reports" ? " active" : "") + '" data-adm-tab="reports">' + T("待审举报", "Reports") + ' (' + openCnt + ')</button>' +
          '<button type="button" class="lb-tab' + (st.tab === "comments" ? " active" : "") + '" data-adm-tab="comments">' + T("全部评论", "Comments") + ' (' + (st.data.comments || []).length + ')</button>' +
          '<button type="button" class="lb-tab' + (st.tab === "community" ? " active" : "") + '" data-adm-tab="community">' + T("聊天与评分", "Chat & Ratings") + ' (' + commCnt + ')</button>' +
        '</div>' +
        (st.tab === "reports" ? '<div class="lb-tabs"><button type="button" class="lb-tab' + (st.reportFilter === "open" ? " active" : "") + '" data-adm-rflt="open">' + T("仅待处理", "Open") + '</button><button type="button" class="lb-tab' + (st.reportFilter === "all" ? " active" : "") + '" data-adm-rflt="all">' + T("全部", "All") + '</button></div>' : '') +
      '</div></div>' +
      '<div id="adminListWrap">' + (st.loading ? '<div class="empty-line"><span>' + T("正在拉取审核队列…", "Loading moderation queue...") + '</span></div>' : listHtml()) + '</div></div>';
  }
  function render(container) {
    st.root = container || st.root;
    draw();
    load();
  }
  document.addEventListener("input", function (e) {
    if (e.target.id === "adminSearch") { st.q = e.target.value; var w = document.getElementById("adminListWrap"); if (w) w.innerHTML = listHtml(); }
  });
  document.addEventListener("click", function (e) {
    if (!document.getElementById("adminRoot")) return;
    var tb = e.target.closest("[data-adm-tab]"); if (tb) { st.tab = tb.getAttribute("data-adm-tab"); st.confirmKey = ""; draw(); return; }
    var rf = e.target.closest("[data-adm-rflt]"); if (rf) { st.reportFilter = rf.getAttribute("data-adm-rflt"); draw(); return; }
    if (e.target.closest("[data-adm-refresh]")) { load(); return; }
    var rv = e.target.closest("[data-adm-resolve]"); if (rv && window.AUTH_HUB.resolveReport) {
      window.AUTH_HUB.resolveReport(rv.getAttribute("data-adm-resolve"), rv.getAttribute("data-adm-st")).then(function (r) {
        if (r && r.ok) { if (window.MJ_TOAST) window.MJ_TOAST(T("举报状态已更新", "Report updated")); load(); }
        else if (window.MJ_TOAST) window.MJ_TOAST((r && r.error && r.error.message) || T("操作失败", "Failed"));
      }); return;
    }
    var pn = e.target.closest("[data-adm-pin]"); if (pn && window.AUTH_HUB.togglePinComment) {
      window.AUTH_HUB.togglePinComment(pn.getAttribute("data-adm-target"), pn.getAttribute("data-adm-pin"), pn.getAttribute("data-adm-next") === "1").then(function (r) {
        if (r && r.ok) { if (window.MJ_TOAST) window.MJ_TOAST(T("置顶状态已更新", "Pin updated")); load(); }
        else if (window.MJ_TOAST) window.MJ_TOAST((r && r.error && r.error.message) || T("操作失败", "Failed"));
      }); return;
    }
    var dl = e.target.closest("[data-adm-del]"); if (dl && window.AUTH_HUB.adminDeleteContent) {
      var ck = dl.getAttribute("data-adm-ckey");
      if (st.confirmKey !== ck) {
        st.confirmKey = ck; clearTimeout(st.confirmTimer);
        st.confirmTimer = setTimeout(function () { if (st.confirmKey === ck) { st.confirmKey = ""; if (document.getElementById("adminListWrap")) document.getElementById("adminListWrap").innerHTML = listHtml(); } }, 3500);
        var lw = document.getElementById("adminListWrap"); if (lw) lw.innerHTML = listHtml(); return;
      }
      st.confirmKey = ""; clearTimeout(st.confirmTimer);
      var rid = dl.getAttribute("data-adm-rid"), rst = dl.getAttribute("data-adm-rst");
      window.AUTH_HUB.adminDeleteContent(dl.getAttribute("data-adm-kind"), dl.getAttribute("data-adm-target"), dl.getAttribute("data-adm-del")).then(function (r) {
        if (r && r.ok) {
          var after = (rid && rst === "open" && window.AUTH_HUB.resolveReport) ? window.AUTH_HUB.resolveReport(rid, "resolved") : Promise.resolve();
          after.then(function () { if (window.MJ_TOAST) window.MJ_TOAST(T("已删除该内容", "Deleted")); load(); });
        } else if (window.MJ_TOAST) window.MJ_TOAST((r && r.error && r.error.message) || T("删除失败", "Delete failed"));
      });
    }
  });
  window.addEventListener("mj:auth-changed", function () { if (document.getElementById("adminRoot")) render(); });
  window.ADMIN_UI = { render: render };
})();
