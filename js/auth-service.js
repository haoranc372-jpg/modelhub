(function () {
  var cfg = window.SITE_CONFIG || {};
  var sbCfg = cfg.supabase || {};
  var cloudReady = !!(sbCfg.url && sbCfg.anonKey);
  var sb = null, user = null, initPromise = null;
  var K_USER = "mj_auth_user_v1", K_CHAT = "mj_chat_msgs_v2", K_RATE = "mj_cn_ratings_v1", K_CMT = "mj_tool_comments_v1";
  var msgs = readJson(K_CHAT, {});
  var ratings = readJson(K_RATE, []);
  var commentsMap = readJson(K_CMT, {});
  var activeCmtTarget = "", lastCmtAt = 0, lastCmtText = "", lastEditAt = 0, lastReportAt = 0, cmtDeb = null, isAdminFlag = false;
  var channels = (cfg.chatChannels || [{ id: "general", name: "综合闲聊广场" }]);
  var lastSendAt = 0, lastSendText = "", chatDeb = null, rateDeb = null;
  var T = function (zh, en) { return window.MJ_I18N ? window.MJ_I18N.t(zh, en) : zh; };
  var RED_LINE_RE = /(翻墙|梯子|科学上网|VPN节点|机场订阅|破解版|盗版额度|黑产额度|违规中转|代充低价号|外挂作弊|色情低俗|博彩赌博|crack\s*key|pirated\s*api)/i;
  function checkContentRules(rawText, isRating, maxLen) {
    var txt = String(rawText || "").trim(), cap = maxLen || 1000;
    if (!isRating && txt.length > cap) return { ok: false, error: { message: T("单条内容最多 " + cap + " 字", "Exceeds " + cap + " characters") } };
    if (txt && RED_LINE_RE.test(txt)) return { ok: false, error: { message: T("内容触发社区规范拦截（严禁违规代理、破解或盗版额度），详见版权与合规页", "Blocked by community rules (no cracks, bypasses, or pirated APIs). See Legal page.") } };
    return { ok: true };
  }
  function debouncedChat() { clearTimeout(chatDeb); chatDeb = setTimeout(fetchCloudChat, 250); }
  function debouncedRate() { clearTimeout(rateDeb); rateDeb = setTimeout(fetchCloudRatings, 250); }
  function debouncedComments() { clearTimeout(cmtDeb); cmtDeb = setTimeout(function () { if (activeCmtTarget) fetchComments(activeCmtTarget); }, 250); }
  function isCloudAuthed() { return !!(cloudReady && sb && user && user.provider !== "guest"); }
  function isLocalId(id) { return String(id || "").indexOf("local-") === 0; }

  function readJson(k, fb) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : JSON.parse(JSON.stringify(fb)); } catch (e) { return JSON.parse(JSON.stringify(fb)); } }
  function writeJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function emit(name, detail) { window.dispatchEvent(new CustomEvent(name, { detail: detail })); }
  if (!cloudReady) { user = readJson(K_USER, null); }

  function mapSbUser(u) {
    if (!u) return null;
    var meta = u.user_metadata || {};
    var prov = (u.app_metadata && u.app_metadata.provider) || "github";
    return {
      id: u.id,
      name: meta.full_name || meta.user_name || meta.name || (u.email ? u.email.split("@")[0] : "开发者"),
      handle: meta.user_name || meta.preferred_username || "",
      email: u.email || "",
      avatar: meta.avatar_url || meta.picture || "",
      provider: prov === "google" ? "google" : "github"
    };
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (window.supabase && window.supabase.createClient) { resolve(); return; }
      var s = document.createElement("script");
      s.src = src; s.async = true; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function initCloud() {
    if (!cloudReady) return Promise.resolve();
    var pSdk = (window.supabase && window.supabase.createClient)
      ? Promise.resolve()
      : loadScript("https://unpkg.com/@supabase/supabase-js@2.121.0/dist/umd/supabase.js");
    initPromise = pSdk.then(function () {
      sb = window.supabase.createClient(sbCfg.url, sbCfg.anonKey, {
        auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true }
      });
      return sb.auth.getSession();
    }).then(function (res) {
      var sessUser = res && res.data && res.data.session ? mapSbUser(res.data.session.user) : null;
      user = sessUser || readJson(K_USER, null);
      if (/[?&]code=/.test(location.search) && window.history && history.replaceState) {
        history.replaceState({}, document.title, location.pathname + (location.hash || "#/chat"));
      }
      emit("mj:auth-changed", user);
      checkAdminStatus();
      sb.auth.onAuthStateChange(function (_ev, sess) {
        if (sess && sess.user) {
          user = mapSbUser(sess.user);
          try { localStorage.removeItem(K_USER); } catch (e) {}
          emit("mj:auth-changed", user);
          checkAdminStatus();
        } else if (!readJson(K_USER, null)) {
          user = null; isAdminFlag = false;
          emit("mj:auth-changed", user);
        }
      });
      try {
        sb.channel("mj-live")
          .on("postgres_changes", { event: "*", schema: "public", table: "chat_messages" }, debouncedChat)
          .on("postgres_changes", { event: "*", schema: "public", table: "chat_reactions" }, debouncedChat)
          .on("postgres_changes", { event: "*", schema: "public", table: "cn_ratings" }, debouncedRate)
          .on("postgres_changes", { event: "*", schema: "public", table: "tool_comments" }, debouncedComments)
          .on("postgres_changes", { event: "*", schema: "public", table: "tool_comment_likes" }, debouncedComments)
          .subscribe();
      } catch (e) {}
      return Promise.all([fetchCloudChat(), fetchCloudRatings(), activeCmtTarget ? fetchComments(activeCmtTarget, true) : Promise.resolve()]);
    }).catch(function (err) {
      if (window.console && console.warn) console.warn("Supabase init failed:", err);
      user = readJson(K_USER, null);
      emit("mj:auth-changed", user);
    });
    return initPromise;
  }
  function fetchCloudChat() {
    if (!sb) return Promise.resolve();
    return sb.from("chat_messages").select("*").order("created_at", { ascending: false }).limit(300).then(function (mRes) {
      if (!mRes || !mRes.data) return;
      var ids = mRes.data.map(function (r) { return r.id; }).filter(Boolean);
      var pRx = ids.length
        ? sb.from("chat_reactions").select("message_id,user_id,emoji").in("message_id", ids)
        : Promise.resolve({ data: [] });
      return pRx.then(function (rRes) {
        var rxMap = {};
        ((rRes && rRes.data) || []).forEach(function (rx) {
          rxMap[rx.message_id] = rxMap[rx.message_id] || {};
          rxMap[rx.message_id][rx.emoji] = rxMap[rx.message_id][rx.emoji] || [];
          rxMap[rx.message_id][rx.emoji].push(rx.user_id);
        });
        var grouped = {};
        mRes.data.slice().reverse().forEach(function (r) {
          var ch = r.channel || "general"; grouped[ch] = grouped[ch] || [];
          grouped[ch].push({
            id: r.id, channel: ch, userId: r.user_id, userName: r.user_name,
            userAvatar: r.user_avatar || "", userProvider: r.user_provider || "github",
            content: r.content, replyTo: r.reply_to || null, modelCard: r.model_card || null,
            reactions: rxMap[r.id] || {}, createdAt: new Date(r.created_at).getTime()
          });
        });
        var localMsgs = readJson(K_CHAT, {});
        Object.keys(localMsgs).forEach(function (ch) {
          (localMsgs[ch] || []).forEach(function (lm) {
            if (isLocalId(lm.userId)) {
              grouped[ch] = grouped[ch] || [];
              if (!grouped[ch].some(function (x) { return x.id === lm.id; })) grouped[ch].push(lm);
            }
          });
          if (grouped[ch]) grouped[ch].sort(function (a, b) { return a.createdAt - b.createdAt; });
        });
        msgs = grouped; emit("mj:chat-updated", msgs);
      });
    }).catch(function () {});
  }
  function fetchCloudRatings() {
    if (!sb) return Promise.resolve();
    return sb.from("cn_ratings").select("*").order("updated_at", { ascending: false }).then(function (res) {
      if (!res || !res.data) return;
      var cloudList = res.data.map(function (r) {
        return { modelId: r.model_id, vendorKey: r.vendor_key, userId: r.user_id, userName: r.user_name, userProvider: r.user_provider || "github", score: r.score, tags: r.tags || [], comment: r.comment || "", updatedAt: new Date(r.updated_at).getTime() };
      });
      var localList = readJson(K_RATE, []).filter(function (lr) { return isLocalId(lr.userId); });
      ratings = cloudList.concat(localList);
      emit("mj:ratings-updated", ratings);
    }).catch(function () {});
  }
  function loginOAuth(provider) {
    if (!cloudReady) return Promise.resolve({ ok: false, reason: "need_config" });
    var wait = (!sb && initPromise) ? initPromise : Promise.resolve();
    return wait.then(function () {
      if (!sb) return { ok: false, reason: "sdk_load_failed" };
      var keepHash = (location.hash && location.hash.indexOf("#/") === 0) ? location.hash : "#/chat";
      return sb.auth.signInWithOAuth({ provider: provider, options: { redirectTo: location.origin + location.pathname + keepHash } }).then(function (r) { return { ok: !r.error, error: r.error }; });
    });
  }
  function checkAdminStatus() {
    if (!isCloudAuthed()) {
      var wasAdm = isAdminFlag;
      isAdminFlag = false;
      if (wasAdm) emit("mj:auth-changed", user);
      return Promise.resolve(false);
    }
    return sb.from("site_admins").select("email").maybeSingle().then(function (r) {
      var prev = isAdminFlag;
      isAdminFlag = !!(r && !r.error && r.data && r.data.email);
      if (isAdminFlag !== prev) emit("mj:auth-changed", user);
      return isAdminFlag;
    }).catch(function () {
      var prevErr = isAdminFlag;
      isAdminFlag = false;
      if (prevErr) emit("mj:auth-changed", user);
      return false;
    });
  }
  function loginGuest(name) {
    var clean = String(name || "").trim().slice(0, 20) || "访客开发者";
    user = { id: "local-" + clean.toLowerCase().replace(/\s+/g, "-"), name: clean, avatar: "", provider: "guest" };
    isAdminFlag = false;
    writeJson(K_USER, user); emit("mj:auth-changed", user);
    return Promise.resolve({ ok: true, user: user });
  }
  function logout() {
    var wasOAuth = user && user.provider !== "guest";
    user = null; isAdminFlag = false; try { localStorage.removeItem(K_USER); } catch (e) {}
    if (wasOAuth && cloudReady && sb) {
      return sb.auth.signOut().then(function () { emit("mj:auth-changed", null); }, function () { emit("mj:auth-changed", null); });
    }
    emit("mj:auth-changed", null); return Promise.resolve();
  }
  function sendMessage(ch, payload) {
    if (!user) return Promise.resolve({ ok: false, reason: "need_auth" });
    var normTxt = String((payload && payload.content) || "").trim();
    var mCard = (payload && payload.modelCard) || null;
    if (!normTxt && !mCard) return Promise.resolve({ ok: false, reason: "empty", error: { message: T("请输入内容或附带模型卡", "Enter a message or attach a card") } });
    var ruleRes = checkContentRules(normTxt, false);
    if (!ruleRes.ok) return Promise.resolve(ruleRes);
    var nowMs = Date.now();
    if (nowMs - lastSendAt < 2000) return Promise.resolve({ ok: false, error: { message: T("发言过快，请 2 秒后再试", "Too fast — wait 2 seconds") } });
    if (normTxt && normTxt === lastSendText && nowMs - lastSendAt < 15000) return Promise.resolve({ ok: false, error: { message: T("请勿在 15 秒内重复发送相同消息", "Please avoid repeating the same message within 15s") } });
    var row = {
      id: "m-" + nowMs + "-" + Math.random().toString(36).slice(2, 6),
      channel: ch, userId: user.id, userName: user.name, userAvatar: user.avatar || "",
      userProvider: user.provider || "guest", content: normTxt,
      replyTo: (payload && payload.replyTo) || null, modelCard: mCard, reactions: {}, createdAt: nowMs
    };
    if (isCloudAuthed()) {
      return sb.from("chat_messages").insert({ channel: row.channel, user_id: user.id, user_name: row.userName, user_avatar: row.userAvatar, user_provider: row.userProvider, content: row.content, reply_to: row.replyTo, model_card: row.modelCard }).then(function (r) {
        if (!r.error) { lastSendAt = Date.now(); lastSendText = normTxt; fetchCloudChat(); }
        return { ok: !r.error, error: r.error };
      }).catch(function (err) {
        return { ok: false, error: err || { message: T("网络异常，请重试", "Network error") } };
      });
    }
    var localMsgs = readJson(K_CHAT, {}); localMsgs[ch] = localMsgs[ch] || []; localMsgs[ch].push(row); writeJson(K_CHAT, localMsgs);
    lastSendAt = Date.now(); lastSendText = normTxt;
    msgs[ch] = msgs[ch] || []; msgs[ch].push(row); emit("mj:chat-updated", msgs);
    return Promise.resolve({ ok: true, localOnly: true, message: row });
  }
  function toggleReaction(ch, msgId, emoji) {
    if (!user) return Promise.resolve({ ok: false, reason: "need_auth" });
    var list = msgs[ch] || [], m = list.find(function (x) { return x.id === msgId; });
    if (!m) return Promise.resolve({ ok: false });
    var isCloudMsg = !String(msgId).startsWith("m-") && !String(msgId).startsWith("sys-") && !isLocalId(m.userId);
    if (!isCloudAuthed() && isCloudMsg) {
      return Promise.resolve({ ok: false, reason: "guest_cloud_react", error: { message: T("访客模式仅可回应本机消息，请用 GitHub / Google 登录后参与全网互动", "Sign in with GitHub/Google to react to cloud messages") } });
    }
    var prevReacts = Object.assign({}, m.reactions || {});
    var r = Object.assign({}, prevReacts), arr = (r[emoji] || []).slice(), idx = arr.indexOf(user.id);
    if (idx === -1) arr.push(user.id); else arr.splice(idx, 1);
    if (arr.length) r[emoji] = arr; else delete r[emoji];
    m.reactions = r;
    if (isCloudAuthed() && !String(msgId).startsWith("m-") && !String(msgId).startsWith("sys-")) {
      var hasNow = arr.indexOf(user.id) !== -1;
      var op = hasNow
        ? sb.from("chat_reactions").insert({ message_id: msgId, user_id: user.id, emoji: emoji })
        : sb.from("chat_reactions").delete().eq("message_id", msgId).eq("user_id", user.id).eq("emoji", emoji);
      return op.then(function (res) {
        if (res && res.error) { m.reactions = prevReacts; emit("mj:chat-updated", msgs); return { ok: false, error: res.error }; }
        fetchCloudChat(); return { ok: true };
      }).catch(function (err) {
        m.reactions = prevReacts; emit("mj:chat-updated", msgs);
        return { ok: false, error: err || { message: T("操作失败，请重试", "Action failed") } };
      });
    }
    var localOnlyMap = {};
    Object.keys(msgs).forEach(function (k) {
      var arrLocal = (msgs[k] || []).filter(function (x) { return isLocalId(x.userId); });
      if (arrLocal.length) localOnlyMap[k] = arrLocal;
    });
    writeJson(K_CHAT, localOnlyMap); emit("mj:chat-updated", msgs); return Promise.resolve({ ok: true, localOnly: true });
  }
  function deleteMessage(ch, msgId) {
    if (!user) return Promise.resolve({ ok: false });
    if (isCloudAuthed() && !String(msgId).startsWith("m-")) {
      var qDelM = sb.from("chat_messages").delete().eq("id", msgId);
      if (!isAdminFlag) qDelM = qDelM.eq("user_id", user.id);
      return qDelM.then(function (res) {
        if (res && res.error) return { ok: false, error: res.error };
        fetchCloudChat(); return { ok: true };
      }).catch(function (err) {
        return { ok: false, error: err || { message: T("撤回失败，请重试", "Delete failed") } };
      });
    }
    var localMsgs = readJson(K_CHAT, {}); localMsgs[ch] = (localMsgs[ch] || []).filter(function (x) { return !(x.id === msgId && x.userId === user.id); }); writeJson(K_CHAT, localMsgs);
    msgs[ch] = (msgs[ch] || []).filter(function (x) { return !(x.id === msgId && x.userId === user.id); });
    emit("mj:chat-updated", msgs); return Promise.resolve({ ok: true });
  }
  function submitRating(d) {
    if (!user) return Promise.resolve({ ok: false, reason: "need_auth" });
    var cRule = checkContentRules(d && d.comment, true);
    if (!cRule.ok) return Promise.resolve(cRule);
    var rec = { modelId: d.modelId, vendorKey: d.vendorKey, userId: user.id, userName: user.name, userProvider: user.provider || "guest", score: Math.max(1, Math.min(5, Number(d.score) || 5)), tags: d.tags || [], comment: String(d.comment || "").trim().slice(0, 140), updatedAt: Date.now() };
    if (isCloudAuthed()) {
      return sb.from("cn_ratings").upsert({ model_id: rec.modelId, vendor_key: rec.vendorKey, user_id: user.id, user_name: rec.userName, user_provider: rec.userProvider, score: rec.score, tags: rec.tags, comment: rec.comment, updated_at: new Date().toISOString() }, { onConflict: "model_id,user_id" }).then(function (r) {
        if (!r.error) fetchCloudRatings();
        return { ok: !r.error, error: r.error };
      }).catch(function (err) { return { ok: false, error: err || { message: T("网络异常，请重试", "Network error") } }; });
    }
    var localList = readJson(K_RATE, []);
    var li = localList.findIndex(function (x) { return x.modelId === rec.modelId && x.userId === rec.userId; });
    if (li === -1) localList.unshift(rec); else localList[li] = rec;
    writeJson(K_RATE, localList);
    var idx = ratings.findIndex(function (x) { return x.modelId === rec.modelId && x.userId === rec.userId; });
    if (idx === -1) ratings.unshift(rec); else ratings[idx] = rec;
    emit("mj:ratings-updated", ratings); return Promise.resolve({ ok: true, localOnly: true, rating: rec });
  }
  function deleteRating(modelId) {
    if (!user) return Promise.resolve({ ok: false, reason: "need_auth" });
    if (isCloudAuthed()) {
      return sb.from("cn_ratings").delete().eq("model_id", modelId).eq("user_id", user.id).then(function (r) {
        if (!r.error) fetchCloudRatings();
        return { ok: !r.error, error: r.error };
      }).catch(function (err) { return { ok: false, error: err || { message: T("网络异常，请重试", "Network error") } }; });
    }
    var localList = readJson(K_RATE, []).filter(function (x) { return !(x.modelId === modelId && x.userId === user.id); });
    writeJson(K_RATE, localList);
    ratings = ratings.filter(function (x) { return !(x.modelId === modelId && x.userId === user.id); });
    emit("mj:ratings-updated", ratings);
    return Promise.resolve({ ok: true, localOnly: true });
  }
  function fetchComments(targetId, fromInit) {
    var tid = String(targetId || "").trim();
    if (!tid) return Promise.resolve([]);
    activeCmtTarget = tid;
    if (!sb) {
      emit("mj:comments-updated", { targetId: tid });
      if (!fromInit && initPromise) {
        return initPromise.then(function () { return commentsMap[tid] || []; });
      }
      return Promise.resolve(commentsMap[tid] || []);
    }
    return sb.from("tool_comments").select("*").eq("target_id", tid).order("created_at", { ascending: false }).limit(100).then(function (cRes) {
      if (!cRes || !cRes.data) return commentsMap[tid] || [];
      var ids = cRes.data.map(function (r) { return r.id; }).filter(Boolean);
      var pLk = ids.length ? sb.from("tool_comment_likes").select("comment_id,user_id").in("comment_id", ids) : Promise.resolve({ data: [] });
      return pLk.then(function (lRes) {
        var lkMap = {};
        ((lRes && lRes.data) || []).forEach(function (lk) { lkMap[lk.comment_id] = lkMap[lk.comment_id] || []; lkMap[lk.comment_id].push(lk.user_id); });
        var list = cRes.data.map(function (r) {
          return {
            id: r.id, targetId: r.target_id, userId: r.user_id, userName: r.user_name,
            userAvatar: r.user_avatar || "", userProvider: r.user_provider || "github",
            content: r.content, replyTo: r.reply_to || null, likes: lkMap[r.id] || [],
            isPinned: !!r.is_pinned, editedAt: r.edited_at ? new Date(r.edited_at).getTime() : null,
            createdAt: new Date(r.created_at).getTime()
          };
        });
        var localAll = readJson(K_CMT, {});
        (localAll[tid] || []).forEach(function (lc) {
          if (isLocalId(lc.userId) && !list.some(function (x) { return x.id === lc.id; })) list.push(lc);
        });
        list.sort(function (a, b) { return b.createdAt - a.createdAt; });
        commentsMap[tid] = list;
        emit("mj:comments-updated", { targetId: tid });
        return list;
      });
    }).catch(function () { return commentsMap[tid] || []; });
  }
  function postComment(targetId, payload) {
    if (!user) return Promise.resolve({ ok: false, reason: "need_auth" });
    var tid = String(targetId || "").trim();
    var normTxt = String((payload && payload.content) || "").trim();
    if (!tid || !normTxt) return Promise.resolve({ ok: false, reason: "empty", error: { message: T("请输入评论内容", "Please enter a comment") } });
    var ruleRes = checkContentRules(normTxt, false, 800);
    if (!ruleRes.ok) return Promise.resolve(ruleRes);
    var nowMs = Date.now();
    if (nowMs - lastCmtAt < 2000) return Promise.resolve({ ok: false, error: { message: T("评论过快，请 2 秒后再试", "Too fast — wait 2 seconds") } });
    if (normTxt === lastCmtText && nowMs - lastCmtAt < 15000) return Promise.resolve({ ok: false, error: { message: T("请勿在 15 秒内重复提交相同评论", "Please avoid repeating the same comment within 15s") } });
    var row = {
      id: "c-" + nowMs + "-" + Math.random().toString(36).slice(2, 6),
      targetId: tid, userId: user.id, userName: user.name, userAvatar: user.avatar || "",
      userProvider: user.provider || "guest", content: normTxt,
      replyTo: (payload && payload.replyTo) || null, likes: [], createdAt: nowMs
    };
    if (isCloudAuthed()) {
      return sb.from("tool_comments").insert({ target_id: tid, user_id: user.id, user_name: row.userName, user_avatar: row.userAvatar, user_provider: row.userProvider, content: row.content, reply_to: row.replyTo }).then(function (r) {
        if (!r.error) { lastCmtAt = Date.now(); lastCmtText = normTxt; fetchComments(tid); }
        return { ok: !r.error, error: r.error };
      }).catch(function (err) { return { ok: false, error: err || { message: T("网络异常，请重试", "Network error") } }; });
    }
    var localAll = readJson(K_CMT, {}); localAll[tid] = localAll[tid] || []; localAll[tid].unshift(row); writeJson(K_CMT, localAll);
    lastCmtAt = Date.now(); lastCmtText = normTxt;
    commentsMap[tid] = commentsMap[tid] || []; commentsMap[tid].unshift(row);
    emit("mj:comments-updated", { targetId: tid });
    return Promise.resolve({ ok: true, localOnly: true, comment: row });
  }
  function deleteComment(targetId, commentId) {
    if (!user) return Promise.resolve({ ok: false });
    var tid = String(targetId || "").trim();
    if (isCloudAuthed() && !String(commentId).startsWith("c-")) {
      var qDel = sb.from("tool_comments").delete().eq("id", commentId);
      if (!isAdminFlag) qDel = qDel.eq("user_id", user.id);
      return qDel.then(function (res) {
        if (res && res.error) return { ok: false, error: res.error };
        fetchComments(tid); return { ok: true };
      }).catch(function (err) { return { ok: false, error: err || { message: T("撤回失败，请重试", "Delete failed") } }; });
    }
    var localAll = readJson(K_CMT, {});
    localAll[tid] = (localAll[tid] || []).filter(function (x) { return !(x.id === commentId && x.userId === user.id); });
    writeJson(K_CMT, localAll);
    commentsMap[tid] = (commentsMap[tid] || []).filter(function (x) { return !(x.id === commentId && x.userId === user.id); });
    emit("mj:comments-updated", { targetId: tid });
    return Promise.resolve({ ok: true });
  }
  function toggleCommentLike(targetId, commentId) {
    if (!user) return Promise.resolve({ ok: false, reason: "need_auth" });
    var tid = String(targetId || "").trim(), list = commentsMap[tid] || [];
    var c = list.find(function (x) { return x.id === commentId; });
    if (!c) return Promise.resolve({ ok: false });
    var isCloudCmt = !String(commentId).startsWith("c-") && !isLocalId(c.userId);
    if (!isCloudAuthed() && isCloudCmt) {
      return Promise.resolve({ ok: false, reason: "guest_cloud_like", error: { message: T("访客模式仅可点赞本机评论，请用 GitHub / Google 登录参与互动", "Sign in with GitHub/Google to like cloud comments") } });
    }
    var prev = (c.likes || []).slice(), next = prev.slice(), idx = next.indexOf(user.id);
    if (idx === -1) next.push(user.id); else next.splice(idx, 1);
    c.likes = next;
    if (isCloudAuthed() && !String(commentId).startsWith("c-")) {
      var op = idx === -1
        ? sb.from("tool_comment_likes").insert({ comment_id: commentId, user_id: user.id })
        : sb.from("tool_comment_likes").delete().eq("comment_id", commentId).eq("user_id", user.id);
      return op.then(function (res) {
        if (res && res.error) { c.likes = prev; emit("mj:comments-updated", { targetId: tid }); return { ok: false, error: res.error }; }
        fetchComments(tid); return { ok: true };
      }).catch(function (err) { c.likes = prev; emit("mj:comments-updated", { targetId: tid }); return { ok: false, error: err || { message: T("操作失败，请重试", "Action failed") } }; });
    }
    var localOnly = {};
    Object.keys(commentsMap).forEach(function (k) {
      var arr = (commentsMap[k] || []).filter(function (x) { return isLocalId(x.userId); });
      if (arr.length) localOnly[k] = arr;
    });
    writeJson(K_CMT, localOnly);
    emit("mj:comments-updated", { targetId: tid });
    return Promise.resolve({ ok: true, localOnly: true });
  }
  function editComment(targetId, commentId, content) {
    if (!user) return Promise.resolve({ ok: false, reason: "need_auth" });
    var tid = String(targetId || "").trim(), normTxt = String(content || "").trim();
    if (!tid || !normTxt) return Promise.resolve({ ok: false, reason: "empty", error: { message: T("请输入评论内容", "Please enter a comment") } });
    var ruleRes = checkContentRules(normTxt, false, 800);
    if (!ruleRes.ok) return Promise.resolve(ruleRes);
    if (Date.now() - lastEditAt < 2000) return Promise.resolve({ ok: false, error: { message: T("编辑过快，请 2 秒后再试", "Too fast — wait 2 seconds") } });
    if (isCloudAuthed() && !String(commentId).startsWith("c-")) {
      return sb.from("tool_comments").update({ content: normTxt }).eq("id", commentId).eq("user_id", user.id).then(function (r) {
        if (!r.error) { lastEditAt = Date.now(); fetchComments(tid); }
        return { ok: !r.error, error: r.error };
      }).catch(function (err) { return { ok: false, error: err || { message: T("编辑失败，请重试", "Edit failed") } }; });
    }
    var list = commentsMap[tid] || [], item = list.find(function (x) { return x.id === commentId && x.userId === user.id; });
    if (!item) return Promise.resolve({ ok: false, error: { message: T("仅作者本人可编辑", "Only author can edit") } });
    lastEditAt = Date.now();
    item.content = normTxt; item.editedAt = Date.now();
    var localOnly = {};
    Object.keys(commentsMap).forEach(function (k) {
      var arr = (commentsMap[k] || []).filter(function (x) { return isLocalId(x.userId); });
      if (arr.length) localOnly[k] = arr;
    });
    writeJson(K_CMT, localOnly); emit("mj:comments-updated", { targetId: tid });
    return Promise.resolve({ ok: true, localOnly: true });
  }
  function togglePinComment(targetId, commentId, nextPinned) {
    if (!isCloudAuthed() || !isAdminFlag) return Promise.resolve({ ok: false, error: { message: T("仅管理员可置顶或取消置顶", "Admin only") } });
    var tid = String(targetId || "").trim();
    return sb.from("tool_comments").update({ is_pinned: !!nextPinned }).eq("id", commentId).then(function (r) {
      if (!r.error) fetchComments(tid);
      return { ok: !r.error, error: r.error };
    }).catch(function (err) { return { ok: false, error: err || { message: T("操作失败，请重试", "Action failed") } }; });
  }
  function submitReport(d) {
    if (!isCloudAuthed()) return Promise.resolve({ ok: false, reason: "need_oauth", error: { message: T("请先使用 GitHub / Google 登录再提交站内举报", "Sign in with GitHub/Google to submit reports") } });
    var reason = String((d && d.reason) || "").trim().slice(0, 300);
    if (reason.length < 2) return Promise.resolve({ ok: false, reason: "empty_reason", error: { message: T("请简要填写举报原因（至少 2 字）", "Please provide a brief reason (min 2 chars)") } });
    var rRule = checkContentRules(reason, false, 300);
    if (!rRule.ok) return Promise.resolve(rRule);
    if (Date.now() - lastReportAt < 10000) return Promise.resolve({ ok: false, error: { message: T("举报过于频繁，请 10 秒后再试", "Too frequent — wait 10 seconds before reporting again") } });
    var row = {
      kind: d.kind === "chat" ? "chat" : (d.kind === "rating" ? "rating" : "comment"),
      target_id: String(d.targetId || "").slice(0, 160),
      item_id: String(d.itemId || "").slice(0, 160),
      snippet: String(d.snippet || "").slice(0, 300),
      reason: reason,
      reporter_id: user.id, reporter_name: user.name
    };
    return sb.from("content_reports").insert(row).then(function (r) {
      if (!r.error) lastReportAt = Date.now();
      return { ok: !r.error, error: r.error };
    }).catch(function (err) { return { ok: false, error: err || { message: T("提交失败，请重试", "Submit failed") } }; });
  }
  function fetchAdminQueue() {
    if (!isCloudAuthed() || !isAdminFlag) return Promise.resolve({ ok: false, error: { message: T("无管理员权限", "Admin access required") } });
    return Promise.all([
      sb.from("content_reports").select("*").order("created_at", { ascending: false }).limit(100),
      sb.from("tool_comments").select("*").order("created_at", { ascending: false }).limit(100),
      sb.from("chat_messages").select("*").order("created_at", { ascending: false }).limit(100),
      sb.from("cn_ratings").select("*").order("updated_at", { ascending: false }).limit(100)
    ]).then(function (arr) {
      return {
        ok: true,
        reports: (arr[0] && arr[0].data) || [],
        comments: (arr[1] && arr[1].data) || [],
        chats: (arr[2] && arr[2].data) || [],
        ratings: (arr[3] && arr[3].data) || []
      };
    }).catch(function (err) { return { ok: false, error: err || { message: T("拉取失败，请重试", "Fetch failed") } }; });
  }
  function resolveReport(reportId, status) {
    if (!isCloudAuthed() || !isAdminFlag) return Promise.resolve({ ok: false, error: { message: T("无管理员权限", "Admin access required") } });
    return sb.from("content_reports").update({ status: status }).eq("id", reportId).then(function (r) {
      return { ok: !r.error, error: r.error };
    }).catch(function (err) { return { ok: false, error: err || { message: T("操作失败", "Action failed") } }; });
  }
  function adminDeleteContent(kind, targetId, itemId) {
    if (!isCloudAuthed() || !isAdminFlag) return Promise.resolve({ ok: false, error: { message: T("无管理员权限", "Admin access required") } });
    var table = kind === "chat" ? "chat_messages" : (kind === "rating" ? "cn_ratings" : "tool_comments");
    return sb.from(table).delete().eq("id", itemId).then(function (r) {
      if (!r.error) {
        if (kind === "chat") fetchCloudChat();
        else if (kind === "rating") fetchCloudRatings();
        else if (targetId) fetchComments(targetId);
      }
      return { ok: !r.error, error: r.error };
    }).catch(function (err) { return { ok: false, error: err || { message: T("删除失败", "Delete failed") } }; });
  }
  window.AUTH_HUB = {
    isCloudReady: function () { return cloudReady; },
    isCloudAuthed: isCloudAuthed,
    isAdmin: function () { return isAdminFlag; },
    getUser: function () { return user; },
    getChannels: function () { return channels; },
    loginOAuth: loginOAuth, loginGuest: loginGuest, logout: logout,
    getMessages: function (ch) { return (msgs[ch] || []).slice(); },
    sendMessage: sendMessage, toggleReaction: toggleReaction, deleteMessage: deleteMessage,
    getRatings: function () { return ratings.slice(); },
    submitRating: submitRating, deleteRating: deleteRating,
    getComments: function (tid) { return (commentsMap[tid] || []).slice(); },
    fetchComments: fetchComments, postComment: postComment, deleteComment: deleteComment, toggleCommentLike: toggleCommentLike,
    editComment: editComment, togglePinComment: togglePinComment,
    submitReport: submitReport, fetchAdminQueue: fetchAdminQueue, resolveReport: resolveReport, adminDeleteContent: adminDeleteContent
  };
  initCloud();
})();
