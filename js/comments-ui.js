(function () {
  var st = { targetId: "", title: "", sort: "newest", replyTo: null, drafts: {}, sending: false, confirmDelId: "", confirmDelTimer: null, editId: "", editText: "", editSaving: false };
  var T = function (zh, en) { return window.MJ_I18N ? window.MJ_I18N.t(zh, en) : zh; };
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function colorOf(s) { var p = ["#334155", "#0f766e", "#1d4ed8", "#6d28d9", "#3f3f46", "#0369a1"], h = 0; s = String(s || "?"); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return p[h % p.length]; }
  function fmtTime(ts) {
    var d = new Date(ts); if (isNaN(d.getTime())) return "";
    var diff = Math.floor((Date.now() - d.getTime()) / 60000);
    if (diff < 1) return T("刚刚", "just now");
    if (diff < 60) return diff + T(" 分钟前", "m ago");
    if (diff < 1440) return Math.floor(diff / 60) + T(" 小时前", "h ago");
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function fmtBody(txt) {
    var s = esc(txt), blocks = [];
    s = s.replace(/`([^`\n]+)`/g, function (_m, code) {
      var idx = blocks.length; blocks.push("<code>" + code + "</code>"); return "\u0000CB" + idx + "\u0000";
    });
    s = s.replace(/https?:\/\/[^\s<"'，。；：！？（）【】《》、\u4e00-\u9fff]+/g, function (url) {
      var clean = url, trail = "", tm = clean.match(/([.,;:!?)\]]+)$/);
      if (tm) { trail = tm[1]; clean = clean.slice(0, -trail.length); }
      return clean ? '<a href="' + clean + '" target="_blank" rel="noopener noreferrer">' + clean + '</a>' + trail : url;
    }).replace(/\n/g, "<br>");
    return s.replace(/\u0000CB(\d+)\u0000/g, function (_m, i) { return blocks[Number(i)] || ""; });
  }
  function provBadge(p) {
    if (p === "github") return '<span class="prov-pill github">GitHub</span>';
    if (p === "google") return '<span class="prov-pill google">Google</span>';
    return '<span class="prov-pill guest">' + T("访客 · 仅本机", "Guest · Local") + '</span>';
  }
  function avatarHtml(name, av) {
    return av ? '<img class="cmt-av" src="' + esc(av) + '" alt="" width="32" height="32" loading="lazy">' : '<span class="cmt-av cmt-av-fb" style="background:' + colorOf(name) + '">' + esc((name || "?").charAt(0).toUpperCase()) + '</span>';
  }
  function itemHtml(c, curU) {
    var likes = c.likes || [], liked = !!(curU && likes.indexOf(curU.id) !== -1);
    var isAdmin = !!(window.AUTH_HUB && window.AUTH_HUB.isAdmin && window.AUTH_HUB.isAdmin());
    var isAuthor = !!(curU && c.userId === curU.id);
    var isCloudCmt = String(c.id || "").indexOf("c-") !== 0;
    var isDelConfirm = st.confirmDelId === c.id;
    var isEditing = isAuthor && st.editId === c.id;
    var pinBadge = c.isPinned ? '<span class="cmt-pin-badge">📌 ' + T("置顶说明", "Pinned") + '</span>' : "";
    var editedTag = c.editedAt ? '<span class="cmt-edited" title="' + esc(fmtTime(c.editedAt)) + '">(' + T("已编辑", "edited") + ')</span>' : "";
    var quote = c.replyTo
      ? (c.replyTo.id
        ? '<button type="button" class="chat-quote cmt-quote" data-cmt-jump="' + esc(c.replyTo.id) + '" title="' + T("定位原评论", "Jump to comment") + '"><b>' + esc(c.replyTo.userName) + '</b>：' + esc(c.replyTo.snippet) + '</button>'
        : '<div class="chat-quote cmt-quote"><b>' + esc(c.replyTo.userName) + '</b>：' + esc(c.replyTo.snippet) + '</div>')
      : "";
    var bodyHtml = isEditing
      ? '<form class="cmt-edit-form" id="cmtEditForm"><textarea id="cmtEditInput" maxlength="800" rows="3">' + esc(st.editText) + '</textarea>' +
        '<div class="cmt-edit-foot"><span class="chat-char-cnt' + (st.editText.length >= 680 ? " warn" : "") + '" id="cmtEditCnt">' + st.editText.length + ' / 800</span>' +
        '<div class="cmt-edit-acts"><button type="button" class="btn btn-ghost btn-sm" data-cmt-edit-cancel>' + T("取消", "Cancel") + '</button>' +
        '<button type="submit" class="btn btn-primary btn-sm"' + (st.editSaving ? " disabled" : "") + '>' + (st.editSaving ? T("保存中…", "Saving...") : T("保存", "Save")) + '</button></div></div></form>'
      : '<div class="cmt-text">' + fmtBody(c.content) + '</div>';
    var editBtn = (isAuthor && !isEditing) ? '<button type="button" class="msg-act" data-cmt-edit="' + esc(c.id) + '">' + T("编辑", "Edit") + '</button>' : "";
    var pinBtn = (isAdmin && isCloudCmt) ? '<button type="button" class="msg-act" data-cmt-pin="' + esc(c.id) + '" data-next-pin="' + (c.isPinned ? "0" : "1") + '">' + (c.isPinned ? T("取消置顶", "Unpin") : T("置顶", "Pin")) + '</button>' : "";
    var delBtn = (isAuthor || (isAdmin && isCloudCmt))
      ? '<button type="button" class="msg-act' + (isDelConfirm ? " msg-del-confirm" : "") + '" data-cmt-del="' + esc(c.id) + '">' + (isDelConfirm ? T("确认撤回?", "Confirm?") : T("撤回", "Delete")) + '</button>'
      : "";
    return '<article class="cmt-item' + (c.isPinned ? " is-pinned" : "") + '" data-cid="' + esc(c.id) + '">' + avatarHtml(c.userName, c.userAvatar) + '<div class="cmt-body">' +
      '<div class="cmt-meta"><b>' + esc(c.userName) + '</b>' + provBadge(c.userProvider) + pinBadge + '<time class="chat-ts">' + esc(fmtTime(c.createdAt)) + '</time>' + editedTag + '</div>' +
      quote + bodyHtml +
      '<div class="cmt-acts">' +
        '<button type="button" class="cmt-like-btn' + (liked ? " on" : "") + '" data-cmt-like="' + esc(c.id) + '">👍 <span>' + (likes.length || 0) + '</span></button>' +
        '<button type="button" class="msg-act" data-cmt-reply="' + esc(c.id) + '">' + T("回复", "Reply") + '</button>' +
        editBtn + pinBtn +
        '<button type="button" class="msg-act" data-cmt-report="' + esc(c.id) + '">' + T("举报", "Report") + '</button>' + delBtn +
      '</div></div></article>';
  }
  function discUrl() {
    var c = (window.SITE_CONFIG && window.SITE_CONFIG.comments) || {};
    return c.discussionsUrl || (c.repo ? "https://github.com/" + c.repo + "/discussions" : "");
  }
  function autoResize(el) {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(180, Math.max(64, el.scrollHeight)) + "px";
  }
  function renderInner() {
    var host = document.getElementById("commentsPanel");
    if (!host || !st.targetId || !window.AUTH_HUB) return;
    var oldInp = document.getElementById("cmtInput");
    var wasFocus = document.activeElement === oldInp;
    var s0 = (oldInp && oldInp.selectionStart != null) ? oldInp.selectionStart : null;
    var s1 = (oldInp && oldInp.selectionEnd != null) ? oldInp.selectionEnd : null;
    if (oldInp) st.drafts[st.targetId] = oldInp.value;
    var oldEdit = document.getElementById("cmtEditInput");
    var wasEditFocus = document.activeElement === oldEdit;
    var e0 = (oldEdit && oldEdit.selectionStart != null) ? oldEdit.selectionStart : null;
    var e1 = (oldEdit && oldEdit.selectionEnd != null) ? oldEdit.selectionEnd : null;
    if (oldEdit && st.editId) st.editText = oldEdit.value;
    var hub = window.AUTH_HUB, u = hub.getUser();
    var list = (hub.getComments ? hub.getComments(st.targetId) : []).slice();
    if (st.sort === "hot") list.sort(function (a, b) { return ((b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0)) || ((b.likes || []).length - (a.likes || []).length) || (b.createdAt - a.createdAt); });
    else list.sort(function (a, b) { return ((b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0)) || (b.createdAt - a.createdAt); });
    var modePill = hub.isCloudReady() ? '<span class="live-badge"><i class="live-dot"></i>' + T("实时同步", "Live") + '</span>' : '';
    var dLink = discUrl();
    var listHtml = list.length
      ? '<div class="cmt-list">' + list.map(function (c) { return itemHtml(c, u); }).join("") + '</div>'
      : '<div class="cmt-empty">' + T("暂无评论，来写下你的第一条实测反馈吧。", "No comments yet — share your first hands-on note.") + '</div>';
    var replyChip = st.replyTo
      ? '<div class="compose-chip cmt-reply-chip">' + T("回复 ", "Replying to ") + '<b>' + esc(st.replyTo.userName) + '</b>：' + esc(st.replyTo.snippet) + '<button type="button" data-cmt-unreply>&times;</button></div>'
      : "";
    var draft = st.drafts[st.targetId] || "";
    var userRow = u
      ? '<div class="cmt-user">' + avatarHtml(u.name, u.avatar) + '<b>' + esc(u.name) + '</b>' + provBadge(u.provider) + '</div>'
      : '<div class="cmt-user"><button type="button" class="btn btn-ghost btn-sm" data-open-auth>' + T("登录 / 昵称评论", "Sign in / Guest") + '</button><span class="cmt-hint">' + T("支持 GitHub、Google 或本地昵称", "GitHub, Google or local nickname") + '</span></div>';
    host.innerHTML =
      '<div class="cmt-head"><div class="cmt-head-l"><h2>' + T("评论区", "Comments") + ' <small class="mono-val">(' + list.length + ')</small></h2>' + modePill + '</div>' +
        '<div class="cmt-head-r"><div class="lb-tabs">' +
          '<button type="button" class="lb-tab' + (st.sort === "newest" ? " active" : "") + '" data-cmt-sort="newest">' + T("最新", "Newest") + '</button>' +
          '<button type="button" class="lb-tab' + (st.sort === "hot" ? " active" : "") + '" data-cmt-sort="hot">' + T("最热", "Top") + '</button></div>' +
          (dLink ? '<a class="cmt-ext-link" href="' + esc(dLink) + '" target="_blank" rel="noopener noreferrer">GitHub ↗</a>' : '') + '</div></div>' +
      '<form class="cmt-compose" id="cmtForm">' + userRow + replyChip +
        '<textarea id="cmtInput" maxlength="800" rows="2" placeholder="' + (u ? T("分享关于 " + (st.title || "此条目") + " 的真实体验、坑点或建议…（Ctrl+Enter 发送）", "Share your experience, tips, or feedback on " + (st.title || "this item") + "... (Ctrl+Enter to post)") : T("登录后发表评论…", "Sign in to post a comment...")) + '"></textarea>' +
        '<div class="cmt-foot"><span class="cmt-rule">' + T("最多 800 字 · 严禁破解、翻墙或违规额度 · ", "Max 800 chars · No cracks, bypasses or pirated APIs · ") + '<a href="#/legal">' + T("完整规范", "Rules") + '</a></span>' +
          '<div class="cmt-foot-r"><span class="chat-char-cnt' + (draft.length >= 680 ? " warn" : "") + '" id="cmtCharCnt">' + draft.length + ' / 800</span>' +
          '<button type="submit" class="btn btn-primary btn-sm" id="cmtSendBtn"' + (st.sending ? " disabled" : "") + '>' + (st.sending ? T("发送中…", "Posting...") : T("发表评论", "Post")) + '</button></div></div></form>' +
      listHtml;
    var inp = document.getElementById("cmtInput");
    if (inp) {
      inp.value = draft; autoResize(inp);
      if (wasFocus) { inp.focus(); if (s0 != null && s1 != null) { try { inp.setSelectionRange(Math.min(s0, inp.value.length), Math.min(s1, inp.value.length)); } catch (e) {} } }
    }
    var eInp = document.getElementById("cmtEditInput");
    if (eInp && wasEditFocus) {
      eInp.focus();
      if (e0 != null && e1 != null) { try { eInp.setSelectionRange(Math.min(e0, eInp.value.length), Math.min(e1, eInp.value.length)); } catch (e) {} }
    }
  }
  function panelHtml(targetId, title) {
    return '<section class="panel cmt-panel" id="commentsPanel" data-cmt-target="' + esc(targetId) + '" data-cmt-title="' + esc(title || "") + '"></section>';
  }
  function mount(targetId, title) {
    st.targetId = String(targetId || ""); st.title = String(title || "");
    st.replyTo = null; st.confirmDelId = ""; st.editId = ""; st.editText = ""; st.editSaving = false;
    renderInner();
    if (window.AUTH_HUB && window.AUTH_HUB.fetchComments) window.AUTH_HUB.fetchComments(st.targetId);
  }
  function bindEvents() {
    document.addEventListener("click", function (e) {
      if (!document.getElementById("commentsPanel")) return;
      var sb = e.target.closest("[data-cmt-sort]");
      if (sb) { st.sort = sb.getAttribute("data-cmt-sort"); renderInner(); return; }
      if (e.target.closest("[data-cmt-unreply]")) { st.replyTo = null; renderInner(); return; }
      var jp = e.target.closest("[data-cmt-jump]");
      if (jp) {
        var jid = jp.getAttribute("data-cmt-jump"), el = Array.prototype.find.call(document.querySelectorAll(".cmt-item"), function (n) { return n.getAttribute("data-cid") === jid; });
        if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.remove("chat-msg-flash"); void el.offsetWidth; el.classList.add("chat-msg-flash"); setTimeout(function () { el.classList.remove("chat-msg-flash"); }, 1600); }
        else if (window.MJ_TOAST) window.MJ_TOAST(T("原评论不在当前列表中", "Original comment not in view"));
        return;
      }
      var lk = e.target.closest("[data-cmt-like]");
      if (lk) {
        if (!window.CHAT_UI || !window.CHAT_UI.ensureAuth()) return;
        window.AUTH_HUB.toggleCommentLike(st.targetId, lk.getAttribute("data-cmt-like")).then(function (r) {
          if (r && !r.ok && r.error && r.error.message && window.MJ_TOAST) window.MJ_TOAST(r.error.message);
        });
        return;
      }
      var rp = e.target.closest("[data-cmt-reply]");
      if (rp) {
        var rc = (window.AUTH_HUB.getComments(st.targetId) || []).find(function (x) { return x.id === rp.getAttribute("data-cmt-reply"); });
        if (rc) { st.editId = ""; st.editText = ""; st.replyTo = { id: rc.id, userName: rc.userName, snippet: String(rc.content || "").slice(0, 42) }; renderInner(); var ci = document.getElementById("cmtInput"); if (ci) ci.focus(); }
        return;
      }
      var dl = e.target.closest("[data-cmt-del]");
      if (dl) {
        var did = dl.getAttribute("data-cmt-del");
        if (st.confirmDelId !== did) {
          st.confirmDelId = did; clearTimeout(st.confirmDelTimer);
          st.confirmDelTimer = setTimeout(function () { if (st.confirmDelId === did) { st.confirmDelId = ""; if (document.getElementById("commentsPanel")) renderInner(); } }, 3500);
          renderInner(); return;
        }
        st.confirmDelId = ""; clearTimeout(st.confirmDelTimer);
        window.AUTH_HUB.deleteComment(st.targetId, did).then(function (res) {
          if (res && res.ok) { if (window.MJ_TOAST) window.MJ_TOAST(T("已撤回评论", "Comment deleted")); }
          else if (window.MJ_TOAST) window.MJ_TOAST(T("撤回失败：", "Delete failed: ") + ((res && res.error && res.error.message) || T("请稍后重试", "Please retry")));
        });
        return;
      }
      var ed = e.target.closest("[data-cmt-edit]");
      if (ed) {
        var ec = (window.AUTH_HUB.getComments(st.targetId) || []).find(function (x) { return x.id === ed.getAttribute("data-cmt-edit"); });
        if (ec) { st.editId = ec.id; st.editText = ec.content || ""; renderInner(); var ei = document.getElementById("cmtEditInput"); if (ei) { ei.focus(); ei.setSelectionRange(ei.value.length, ei.value.length); } }
        return;
      }
      if (e.target.closest("[data-cmt-edit-cancel]")) { st.editId = ""; st.editText = ""; renderInner(); return; }
      var pn = e.target.closest("[data-cmt-pin]");
      if (pn && window.AUTH_HUB.togglePinComment) {
        var pid = pn.getAttribute("data-cmt-pin"), nextP = pn.getAttribute("data-next-pin") === "1";
        window.AUTH_HUB.togglePinComment(st.targetId, pid, nextP).then(function (r) {
          if (r && r.ok) { if (window.MJ_TOAST) window.MJ_TOAST(nextP ? T("已置顶该评论", "Comment pinned") : T("已取消置顶", "Comment unpinned")); }
          else if (window.MJ_TOAST) window.MJ_TOAST((r && r.error && r.error.message) || T("操作失败", "Action failed"));
        });
        return;
      }
      var rpt = e.target.closest("[data-cmt-report]");
      if (rpt) {
        var rid = rpt.getAttribute("data-cmt-report");
        var item = (window.AUTH_HUB.getComments(st.targetId) || []).find(function (x) { return x.id === rid; });
        var snip = item ? String(item.content || "").slice(0, 120) : "";
        if (window.MJ_FEEDBACK) window.MJ_FEEDBACK({ title: T("举报评论", "Report Comment"), subject: "[评论举报] " + st.targetId + " " + rid, body: "目标：" + st.targetId + "\n评论 ID：" + rid + "\n作者：" + (item ? item.userName : "未知") + "\n内容：" + snip + "\n\n【举报原因】：\n", reportMeta: { kind: "comment", targetId: st.targetId, itemId: rid, snippet: snip } });
      }
    });
    document.addEventListener("input", function (e) {
      if (e.target.id === "cmtEditInput") {
        st.editText = e.target.value;
        var ecnt = document.getElementById("cmtEditCnt");
        if (ecnt) { ecnt.textContent = e.target.value.length + " / 800"; ecnt.classList.toggle("warn", e.target.value.length >= 680); }
        return;
      }
      if (e.target.id !== "cmtInput") return;
      st.drafts[st.targetId] = e.target.value; autoResize(e.target);
      var cc = document.getElementById("cmtCharCnt");
      if (cc) { cc.textContent = e.target.value.length + " / 800"; cc.classList.toggle("warn", e.target.value.length >= 680); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.target.id === "cmtEditInput" && e.key === "Escape") { st.editId = ""; st.editText = ""; renderInner(); return; }
      if (e.target.id === "cmtEditInput" && e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault(); var ef = document.getElementById("cmtEditForm"); if (ef) ef.requestSubmit(); return;
      }
      if (e.target.id === "cmtInput" && e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault(); var f = document.getElementById("cmtForm"); if (f) f.requestSubmit();
      }
    });
    document.addEventListener("submit", function (e) {
      if (e.target.id === "cmtEditForm") {
        e.preventDefault(); if (st.editSaving || !st.editId) return;
        var valE = String(st.editText || "").trim();
        if (!valE) { if (window.MJ_TOAST) window.MJ_TOAST(T("评论内容不能为空", "Comment cannot be empty")); return; }
        st.editSaving = true; renderInner();
        window.AUTH_HUB.editComment(st.targetId, st.editId, valE).then(function (r) {
          st.editSaving = false;
          if (r && r.ok) { st.editId = ""; st.editText = ""; if (window.MJ_TOAST) window.MJ_TOAST(T("评论已更新", "Comment updated")); }
          else if (window.MJ_TOAST) window.MJ_TOAST((r && r.error && r.error.message) || T("保存失败", "Save failed"));
          if (document.getElementById("commentsPanel")) renderInner();
        }, function () { st.editSaving = false; if (document.getElementById("commentsPanel")) renderInner(); });
        return;
      }
      if (e.target.id !== "cmtForm") return;
      e.preventDefault(); if (st.sending || !window.CHAT_UI || !window.CHAT_UI.ensureAuth()) return;
      var inp = document.getElementById("cmtInput"), val = inp ? inp.value.trim() : "";
      if (!val) { if (window.MJ_TOAST) window.MJ_TOAST(T("请输入评论内容", "Please enter a comment")); return; }
      var tid = st.targetId; st.sending = true;
      var btn = document.getElementById("cmtSendBtn"); if (btn) { btn.disabled = true; btn.textContent = T("发送中…", "Posting..."); }
      window.AUTH_HUB.postComment(tid, { content: val, replyTo: st.replyTo }).then(function (res) {
        st.sending = false;
        if (res && res.ok) {
          st.drafts[tid] = ""; var cur = document.getElementById("cmtInput"); if (cur && st.targetId === tid) cur.value = "";
          st.replyTo = null;
          if (window.MJ_TOAST) window.MJ_TOAST(res.localOnly ? T("评论已保存在本地（登录 GitHub/Google 可全网同步）", "Saved locally (sign in with GitHub/Google to sync)") : T("评论已发布！", "Comment posted!"));
        } else if (window.MJ_TOAST) window.MJ_TOAST(T("发布失败：", "Post failed: ") + ((res && res.error && res.error.message) || T("请稍后重试", "Please retry")));
        if (document.getElementById("commentsPanel") && st.targetId === tid) renderInner();
      }, function () {
        st.sending = false; if (window.MJ_TOAST) window.MJ_TOAST(T("网络异常，请重试", "Network error"));
        if (document.getElementById("commentsPanel") && st.targetId === tid) renderInner();
      });
    });
    window.addEventListener("mj:comments-updated", function (ev) { if (document.getElementById("commentsPanel") && (!ev.detail || ev.detail.targetId === st.targetId)) renderInner(); });
    window.addEventListener("mj:auth-changed", function () {
      st.editId = ""; st.editText = ""; st.confirmDelId = ""; clearTimeout(st.confirmDelTimer);
      if (document.getElementById("commentsPanel")) renderInner();
    });
  }
  window.COMMENTS_UI = { panelHtml: panelHtml, mount: mount };
  bindEvents();
})();
