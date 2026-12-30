(function () {
  var CACHE_KEY = "mj_live_cache_v8";
  var OR_TTL = 10 * 60 * 1000;
  var GH_TTL = 45 * 60 * 1000;
  var VENDORS = {
    deepseek:         { cat: "llm-cn",     maker: "DeepSeek",      region: "国产", logo: "deepseek", url: "https://www.deepseek.com" },
    qwen:             { cat: "llm-cn",     maker: "通义千问 Qwen",  region: "国产", logo: "qwen",     url: "https://tongyi.aliyun.com" },
    moonshotai:       { cat: "llm-cn",     maker: "Kimi 月之暗面",  region: "国产", logo: "kimi",     url: "https://www.kimi.com" },
    "z-ai":           { cat: "llm-cn",     maker: "智谱 GLM",       region: "国产", logo: "zhipu",    url: "https://chatglm.cn" },
    minimax:          { cat: "llm-cn",     maker: "MiniMax",       region: "国产", logo: "hailuo",   url: "https://hailuoai.com" },
    tencent:          { cat: "llm-cn",     maker: "腾讯混元",       region: "国产", logo: "yuanbao",  url: "https://yuanbao.tencent.com" },
    "bytedance-seed": { cat: "llm-cn",     maker: "字节 Seed/豆包", region: "国产", logo: "doubao",   url: "https://www.doubao.com" },
    baidu:            { cat: "llm-cn",     maker: "百度文心",       region: "国产", logo: "yiyan",    url: "https://yiyan.baidu.com" },
    stepfun:          { cat: "llm-cn",     maker: "阶跃星辰",       region: "国产", logo: "yuewen",   url: "https://yuewen.cn" },
    openai:           { cat: "llm-global", maker: "OpenAI",        region: "海外", logo: "chatgpt",  url: "https://chatgpt.com" },
    anthropic:        { cat: "llm-global", maker: "Anthropic",     region: "海外", logo: "claude",   url: "https://claude.ai" },
    google:           { cat: "llm-global", maker: "Google",        region: "海外", logo: "gemini",   url: "https://gemini.google.com" },
    "meta-llama":     { cat: "llm-global", maker: "Meta",          region: "海外", logo: "llama",    url: "https://www.llama.com" },
    mistralai:        { cat: "llm-global", maker: "Mistral AI",    region: "海外", logo: "mistral",  url: "https://mistral.ai" },
    "x-ai":           { cat: "llm-global", maker: "xAI Grok",      region: "海外", logo: "grok",     url: "https://grok.com" },
    perplexity:       { cat: "llm-global", maker: "Perplexity",    region: "海外", logo: "perplexity", url: "https://www.perplexity.ai" }
  };
  var EXTRA_VENDORS = {
    meta: "Meta", amazon: "Amazon Nova", inclusionai: "蚂蚁 InclusionAI",
    "prime-intellect": "Prime Intellect", subquadratic: "Subquadratic",
    juice: "Juice", scaledown: "ScaleDown", nvidia: "NVIDIA", cohere: "Cohere"
  };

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
  function cleanDesc(raw, maxLen) {
    var s = String(raw || "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*$/g, "$1")
      .replace(/[`*_#]+/g, "")
      .replace(/\s+/g, " ").trim();
    if (!maxLen || s.length <= maxLen) return finishSentence(s);
    var cut = s.slice(0, maxLen), sp = cut.lastIndexOf(" ");
    return finishSentence((sp > maxLen * 0.6 ? cut.slice(0, sp) : cut).replace(/[.,;:(\-\s]+$/, ""));
  }

  function readCache() { try { var r = localStorage.getItem(CACHE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function writeCache(d) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) {} }
  function perM(v) { var n = Number(v); return (!Number.isFinite(n) || n <= 0) ? 0 : Number((n * 1e6).toFixed(3)); }
  function cleanName(n) { return String(n || "").replace(/^[^:]+:\s*/, "").trim(); }
  function slugId(mid) { return "llm-" + String(mid).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function extraMeta(m) {
    var arch = m.architecture || {}, pr = m.pricing || {}, tp = m.top_provider || {};
    var ov = Array.isArray(pr.overrides) ? pr.overrides : [];
    var caps = (m.supported_parameters || []).filter(function (p) { return ["reasoning", "reasoning_effort", "tools", "structured_outputs", "logprobs", "web_search_options"].indexOf(p) !== -1; });
    return {
      modality: arch.modality || "",
      outModalities: arch.output_modalities || ["text"],
      tokenizer: arch.tokenizer || null,
      knowledgeCutoff: m.knowledge_cutoff || null,
      isModerated: typeof tp.is_moderated === "boolean" ? tp.is_moderated : null,
      cacheWritePerM: pr.input_cache_write != null ? perM(pr.input_cache_write) : null,
      webSearchPerReq: pr.web_search != null ? Number(pr.web_search) : null,
      tieredPricing: ov.map(function (o) { return { minTokens: o.min_prompt_tokens || 0, inputPerM: o.prompt != null ? perM(o.prompt) : null, outputPerM: o.completion != null ? perM(o.completion) : null }; }),
      capabilities: caps
    };
  }
  function isRelevantAiRepo(r) {
    var s = [r.full_name, r.description].concat(r.topics || []).join(" ").toLowerCase();
    return /\b(ai|llm|mcp|agent|agentic|claude|cursor|gpt|gemini|deepseek|qwen|ollama|rag|prompt|copilot|vllm|openai|anthropic|langchain|obsidian|browser-use|codex|model-context-protocol|plugin)\b/.test(s);
  }
  function classifyRepo(r) {
    var s = [r.full_name, r.description].concat(r.topics || []).join(" ").toLowerCase();
    if (/mcp|model-context-protocol|context7/.test(s)) return "mcp";
    if (/extension|obsidian|raycast|vscode|chrome-extension|browser-extension|zotero|plugin/.test(s)) return "plugin";
    if (/agent|workflow|dify|n8n|langchain|langgraph|autogen|crew/.test(s)) return "agent";
    if (/ollama|vllm|llama\.cpp|sglang|inference|transformers/.test(s)) return "engine";
    return "app";
  }

  var snap = window.OFFICIAL_MODELS_SNAPSHOT || { updatedAt: "", officialModels: [], latestModels: [], ossProjects: [] };
  var cached0 = readCache();
  var pd0 = (window.MJ_I18N && window.MJ_I18N.preserveDescZh) || function (a) { return a; };
  var state = (cached0 && cached0.officialModels && cached0.officialModels.length)
    ? Object.assign({}, cached0, {
        officialModels: pd0(cached0.officialModels, snap.officialModels),
        latestModels: pd0(cached0.latestModels || [], snap.latestModels),
        ossProjects: pd0(cached0.ossProjects || [], snap.ossProjects),
        status: "cached"
      })
    : Object.assign({}, snap, { status: "snapshot" });
  var syncing = false;
  function emit() { window.dispatchEvent(new CustomEvent("mj:live-updated", { detail: state })); }
  function fetchJson(url, opts, ms) {
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 10000) : null;
    return fetch(url, Object.assign({}, opts || {}, ctl ? { signal: ctl.signal } : {})).then(function (r) {
      if (timer) clearTimeout(timer); if (!r.ok) throw new Error("HTTP " + r.status); return r.json();
    }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }

  function refresh(force) {
    if (syncing) return Promise.resolve(state);
    var cached = readCache();
    var baseData = (cached && cached.officialModels && cached.officialModels.length) ? cached : state;
    var orAge = baseData.updatedAt ? (Date.now() - new Date(baseData.updatedAt).getTime()) : Infinity;
    var ghAge = baseData.ghUpdatedAt ? (Date.now() - new Date(baseData.ghUpdatedAt).getTime()) : Infinity;
    var needOr = force || orAge >= OR_TTL || !(baseData.officialModels && baseData.officialModels.length);
    var needGh = (ghAge >= GH_TTL) || (force && ghAge >= 5 * 60 * 1000) || !(baseData.ossProjects && baseData.ossProjects.length);
    if (!needOr && !needGh) {
      if (cached && cached.officialModels && cached.officialModels.length) {
        state = Object.assign({}, cached, {
          officialModels: pd0(cached.officialModels, snap.officialModels),
          latestModels: pd0(cached.latestModels || [], snap.latestModels),
          ossProjects: pd0(cached.ossProjects || [], snap.ossProjects),
          status: "cached"
        });
      }
      emit(); return Promise.resolve(state);
    }
    syncing = true; emit();

    var pOr = !needOr ? Promise.resolve(null) : fetchJson("https://openrouter.ai/api/v1/models", {}, 10000).then(function (json) {
      var raw = (json && Array.isArray(json.data)) ? json.data : [];
      var valid = raw.filter(function (m) {
        return m.id && m.name && m.id.charAt(0) !== "~" &&
          !/:(batch|tee|exacto|nitro|floor|extended|free)$/.test(m.id) &&
          !/guard|moderation|safeguard|lyria|nano-banana|tts|audio-only/i.test(m.id) &&
          m.context_length >= 8192;
      });
      var officialModels = [];
      Object.keys(VENDORS).forEach(function (vKey) {
        var info = VENDORS[vKey];
        var hits = valid.filter(function (m) { return m.id.split("/")[0] === vKey; }).sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
        var seen = {}, count = 0;
        for (var i = 0; i < hits.length; i++) {
          var m = hits[i], base = m.id.replace(/-\d{4,}$/, "").replace(/-\d{8}$/, "");
          if (seen[base]) continue; seen[base] = true;
          var aa = (m.benchmarks && m.benchmarks.artificial_analysis) || {};
          officialModels.push(Object.assign({
            id: slugId(m.id), modelId: m.id, name: cleanName(m.name), cat: info.cat, vendorKey: vKey,
            maker: info.maker, region: info.region, logo: "./assets/logos-svg/" + info.logo + ".svg", url: info.url,
            created: m.created || 0, context: m.context_length || null,
            maxOut: (m.top_provider && m.top_provider.max_completion_tokens) || null,
            inputPerM: (m.pricing && m.pricing.prompt != null) ? perM(m.pricing.prompt) : null,
            outputPerM: (m.pricing && m.pricing.completion != null) ? perM(m.pricing.completion) : null,
            cacheReadPerM: (m.pricing && m.pricing.input_cache_read != null) ? perM(m.pricing.input_cache_read) : null,
            isOpenWeight: !!m.is_open_weight, hfId: m.hugging_face_id || null,
            modalities: (m.architecture && m.architecture.input_modalities) || [],
            desc: cleanDesc(m.description),
            aaIntelligence: typeof aa.intelligence_index === "number" ? aa.intelligence_index : null,
            aaCoding: typeof aa.coding_agent_index === "number" ? aa.coding_agent_index : (typeof aa.coding_index === "number" ? aa.coding_index : null)
          }, extraMeta(m)));
          if (++count >= 5) break;
        }
      });
      var latestModels = valid.slice().sort(function (a, b) { return (b.created || 0) - (a.created || 0); }).slice(0, 24).map(function (m) {
        var vKey = m.id.split("/")[0], info = VENDORS[vKey];
        return Object.assign({
          id: m.id, name: cleanName(m.name), vendor: info ? info.maker : (EXTRA_VENDORS[vKey] || vKey), created: m.created || 0,
          context: m.context_length || null,
          maxOut: (m.top_provider && m.top_provider.max_completion_tokens) || null,
          inputPerM: (m.pricing && m.pricing.prompt != null) ? perM(m.pricing.prompt) : null,
          outputPerM: (m.pricing && m.pricing.completion != null) ? perM(m.pricing.completion) : null,
          cacheReadPerM: (m.pricing && m.pricing.input_cache_read != null) ? perM(m.pricing.input_cache_read) : null,
          isOpenWeight: !!m.is_open_weight, hfId: m.hugging_face_id || null,
          modalities: (m.architecture && m.architecture.input_modalities) || [],
          desc: cleanDesc(m.description)
        }, extraMeta(m));
      });
      return { officialModels: officialModels, latestModels: latestModels };
    });

    var since = new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10);
    var pGh = !needGh ? Promise.resolve(null) : Promise.all([
      fetchJson("https://api.github.com/search/repositories?q=" + encodeURIComponent("(topic:llm OR topic:large-language-models OR topic:mcp OR topic:ai-agent) stars:>5000 fork:false archived:false") + "&sort=stars&order=desc&per_page=18", { headers: { Accept: "application/vnd.github+json" } }, 10000),
      fetchJson("https://api.github.com/search/repositories?q=" + encodeURIComponent("(topic:mcp-server OR topic:obsidian-plugin OR topic:vscode-extension OR topic:chrome-extension OR \"ai plugin\") stars:300..5000 fork:false archived:false") + "&sort=updated&order=desc&per_page=20", { headers: { Accept: "application/vnd.github+json" } }, 10000),
      fetchJson("https://api.github.com/search/repositories?q=" + encodeURIComponent("(topic:mcp OR topic:mcp-server OR topic:ai-agent OR topic:claude-code OR \"ai plugin\") created:>" + since + " stars:150..15000 fork:false archived:false") + "&sort=stars&order=desc&per_page=16", { headers: { Accept: "application/vnd.github+json" } }, 10000)
    ]).then(function (arr) {
      var seen = {}, list = [], tiers = ["flagship", "practical", "rising"], limits = [16, 14, 12];
      arr.forEach(function (j, ti) { var cnt = 0; (j && j.items || []).forEach(function (r) {
        if (!r.full_name || !r.description || seen[r.full_name] || cnt >= limits[ti]) return;
        if (tiers[ti] === "rising" && !isRelevantAiRepo(r)) return;
        seen[r.full_name] = true; cnt++;
        var ageDays = Math.max(1, (Date.now() - new Date(r.created_at || Date.now()).getTime()) / 86400000);
        var stars = r.stargazers_count || 0;
        list.push({ fullName: r.full_name, url: r.html_url, avatar: (r.owner && r.owner.avatar_url) || "", stars: stars, forks: r.forks_count || 0, language: r.language || "Other", cat: classifyRepo(r), tier: tiers[ti], topics: (r.topics || []).slice(0, 4), desc: cleanDesc(r.description), createdAt: r.created_at || "", pushedAt: r.pushed_at || "", starsPerDay: Number((stars / ageDays).toFixed(1)) });
      }); });
      return list;
    });

    return Promise.allSettled([pOr, pGh]).then(function (res) {
      syncing = false;
      var next = Object.assign({}, state), ok = false;
      var pd = (window.MJ_I18N && window.MJ_I18N.preserveDescZh) || function (a) { return a; };
      if (res[0].status === "fulfilled" && res[0].value && res[0].value.officialModels.length) {
        next.officialModels = pd(res[0].value.officialModels, snap.officialModels);
        next.latestModels = pd(res[0].value.latestModels, snap.latestModels);
        next.updatedAt = new Date().toISOString();
        ok = true;
      }
      if (res[1].status === "fulfilled" && res[1].value && res[1].value.length) {
        next.ossProjects = pd(res[1].value, snap.ossProjects);
        next.ghUpdatedAt = new Date().toISOString();
        ok = true;
      }
      if (ok) { next.status = "live"; state = next; writeCache(state); }
      emit(); return state;
    });
  }

  window.LIVE_SYNC = { getData: function () { return Object.assign({}, state, { syncing: syncing }); }, refresh: refresh };
  setTimeout(function () { refresh(false); }, 180);
  setInterval(function () { if (document.visibilityState === "visible") refresh(false); }, 5 * 60 * 1000);
})();
