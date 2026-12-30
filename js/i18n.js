(function () {
  var LANG_KEY = "mj_lang";
  var TR_CACHE_KEY = "mj_tr_v1";
  var lang = "zh";
  try { if (localStorage.getItem(LANG_KEY) === "en") lang = "en"; } catch (e) {}

  var VENDOR_EN = {
    "通义千问 Qwen": "Qwen (Alibaba)",
    "Kimi 月之暗面": "Kimi (Moonshot)",
    "智谱 GLM": "Zhipu GLM",
    "腾讯混元": "Tencent Hunyuan",
    "字节 Seed/豆包": "ByteDance Seed",
    "字节跳动": "ByteDance",
    "百度文心": "Baidu ERNIE",
    "阶跃星辰": "StepFun",
    "快手可灵": "Kling (Kuaishou)",
    "快手": "Kuaishou",
    "阿里云通义": "Alibaba Qwen",
    "字节跳动 Seed": "ByteDance Seed",
    "智谱 AI": "Zhipu AI",
    "MiniMax 稀宇科技": "MiniMax",
    "昆仑万维 Skywork": "Skywork (Kunlun)",
    "阿里通义": "Alibaba Tongyi",
    "通义万相": "Wan (Alibaba)",
    "蚂蚁 InclusionAI": "Ant InclusionAI",
    "昆仑万维": "Skywork / Kunlun",
    "生数科技": "ShengShu (Vidu)",
    "爱诗科技": "PixVerse",
    "行业动态": "Industry"
  };

  var STATIC_MAP = {
    "brand.name": ["模界", "ModelHub"],
    "nav.home": ["首页", "Home"],
    "nav.chat": ["聊天广场", "Chat"],
    "nav.models": ["模型库", "Models"],
    "nav.cnlight": ["国模之光", "CN Models"],
    "nav.plugins": ["插件开源", "Plugins & OSS"],
    "nav.videos": ["教程索引", "Tutorials"],
    "nav.search_ph": ["搜索模型、插件、教程... (/)", "Search models, plugins, tutorials... (/)"],
    "nav.search_aria": ["搜索模型、插件、教程", "Search models, plugins, tutorials"],
    "nav.login": ["登录", "Sign in"],
    "footer.ads": ["商务合作", "Sponsor"],
    "footer.legal": ["版权与合规", "Legal"],
    "footer.note1": ["数据同步自 OpenRouter 与 GitHub 公开接口，仅供参考，以厂商官网为准。", "Data synced from OpenRouter & GitHub public APIs. For reference only; verify on official sites."],
    "footer.note2": ["OAuth 登录仅显示公开昵称与头像；推广均标注赞助，与评分独立。", "OAuth reads public name & avatar only. Ads are labeled and independent from ratings."],
    "footer.contact": ["联系：", "Contact: "],
    "footer.legal_link": ["完整版权与合规声明 / 侵权下架通道 →", "Full legal notice & takedown channel →"],
    "auth.title": ["登录模界账号", "Sign in to ModelHub"],
    "auth.sub": ["GitHub / Google 登录，参与实时聊天与评分。", "Sign in with GitHub or Google to chat and rate models."],
    "auth.gh": ["使用 GitHub 账号登录", "Continue with GitHub"],
    "auth.google": ["使用 Google 账号登录", "Continue with Google"],
    "auth.or": ["或先免密昵称体验", "Or try locally with a nickname"],
    "auth.nick_ph": ["输入昵称", "Enter nickname"],
    "auth.enter": ["进入", "Enter"],
    "auth.hint": ["仅读取公开昵称与头像，发言与评分全网同步。", "Reads public profile only. Posts & ratings sync across clients."],
    "fb.title": ["数据勘误与内容举报", "Data Correction & Report"],
    "fb.sub_pre": ["无需配置本地邮件客户端：可一键复制反馈模板发送至 ", "No email client needed: copy the template and send to "],
    "fb.sub_post": ["，或直接提交 GitHub Issue，核实后 24 小时内处理。", ", or open a GitHub Issue. Verified within 24 hours."],
    "fb.subj": ["主题", "Subject"],
    "fb.body": ["详情（可补充官方链接或原因）", "Details (official link or reason)"],
    "fb.copy": ["一键复制内容与邮箱", "Copy message & email"],
    "fb.issue": ["提交 GitHub Issue ↗", "Open GitHub Issue ↗"],
    "fb.mail": ["唤起邮件客户端", "Open mail app"],
    "modal.close": ["关闭", "Close"]
  };

  function t(zh, en) { return lang === "en" ? en : zh; }
  function vendor(name) {
    if (!name) return "";
    return lang === "en" ? (VENDOR_EN[name] || name) : name;
  }
  function region(r) {
    if (r === "国产") return t("国产", "CN");
    if (r === "海外") return t("海外", "Global");
    return r || "";
  }
  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function hasChinese(s) { return /[\u4e00-\u9fff]/.test(String(s || "")); }
  function needsZh(s) {
    var str = String(s || "").trim();
    if (!str) return false;
    var en = (str.match(/[A-Za-z]/g) || []).length;
    var zh = (str.match(/[\u4e00-\u9fff]/g) || []).length;
    return en >= 12 && (zh / Math.max(1, en + zh)) < 0.25;
  }

  function applyStaticDom() {
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (el.id === "authNavBtn" && el.classList && el.classList.contains("is-in")) return;
      var entry = STATIC_MAP[el.getAttribute("data-i18n")];
      if (entry) el.textContent = entry[lang === "en" ? 1 : 0];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var entry = STATIC_MAP[el.getAttribute("data-i18n-placeholder")];
      if (entry) el.setAttribute("placeholder", entry[lang === "en" ? 1 : 0]);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var entry = STATIC_MAP[el.getAttribute("data-i18n-aria")];
      if (entry) el.setAttribute("aria-label", entry[lang === "en" ? 1 : 0]);
    });
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      var on = btn.getAttribute("data-set-lang") === lang;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function setLang(next) {
    var v = next === "en" ? "en" : "zh";
    if (v === lang) { applyStaticDom(); return; }
    lang = v;
    try { localStorage.setItem(LANG_KEY, v); } catch (e) {}
    applyStaticDom();
    window.dispatchEvent(new CustomEvent("mj:lang-changed", { detail: { lang: lang } }));
  }

  var VENDORS_RE_LIST = [
    "Google DeepMind", "Google AI", "Hugging Face", "Black Forest Labs",
    "Mistral AI", "Stability AI", "Amazon Nova", "Prime Intellect",
    "Sam Altman", "Dario Amodei", "Demis Hassabis", "Elon Musk",
    "Greg Brockman", "Ilya Sutskever", "Andrej Karpathy", "Yann LeCun",
    "Jensen Huang", "Sundar Pichai", "Satya Nadella", "Mark Zuckerberg",
    "Nano Banana", "Stable Diffusion", "Claude Code", "Kimi Code", "Qwen Code",
    "GPT Image", "MiniMax", "DeepSeek", "OpenAI", "Anthropic", "Google",
    "QwenLM", "Qwen", "MoonshotAI", "Moonshot", "Kimi", "Zhipu", "Tencent",
    "Hunyuan", "ByteDance", "Alibaba", "Baidu", "StepFun", "Meta", "Mistral",
    "xAI", "Grok", "Perplexity", "NVIDIA", "Cohere", "Microsoft", "GitHub",
    "OpenRouter", "Runway", "Midjourney", "Luma", "Pika", "Ideogram",
    "Recraft", "Kling", "Vidu", "PixVerse", "SkyReels", "Lightricks",
    "Vercel", "Supabase", "Cursor", "Windsurf", "Ollama", "vLLM", "SGLang",
    "LangChain", "LangGraph", "ComfyUI", "Dify", "ModelHub", "WorldClaw",
    "OpenClaw", "ZCode", "Hyra", "Codex", "ChatGPT", "Sora", "BFL"
  ].sort(function (a, b) { return b.length - a.length; }).map(function (s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }).join("|");

  var PROTECT_RE = new RegExp([
    "(?:^|\\s)([A-Za-z0-9_.-]+\\/[A-Za-z0-9_.-]+)",
    "\\b(?:GPT-[\\w.-]+|Claude(?:\\s+(?:Opus|Sonnet|Haiku))?(?:\\s+[\\d.]+)?|Gemini(?:\\s+(?:Pro|Flash|Ultra|Nano))?(?:\\s+[\\d.]+)?|Veo\\s*[\\d.]+|Imagen\\s*[\\d.]+|Llama\\s*[\\d.]+(?:\\s+(?:Maverick|Scout|Instruct))?|FLUX(?:\\.[\\d]+)?(?:\\s+(?:Kontext|Pro|Dev|Schnell|Ultra))?|GLM-[\\d.]+(?:-[A-Za-z0-9]+)*|Wan\\s*[\\d.]+|Seedream\\s*[\\d.]+|Seedance\\s*[\\d.]+|Hailuo\\s*[\\d.]+|CogVideoX(?:[\\s-][\\d.]+)?|CogView[\\d.]+|Hunyuan(?:Video|Image|3D)(?:-[A-Za-z0-9.]+|\\s*[\\d.]+)?|LTX-Video)\\b",
    "\\b(?:" + VENDORS_RE_LIST + ")\\b",
    "\\b[A-Z][a-z]+[A-Z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)*\\b",
    "\\b(?:AI|LLM|LLMs|VLM|MCP|CLI|IDE|API|APIs|SDK|Agent|Agents|OSS|RAG|LoRA|MoE|GPU|GPUs|TPU|CUDA|FP8|BF16|INT4|JSON|HTML|CSS|SVG|SQL|HTTP|HTTPS|OAuth|RSS|Git|Python|TypeScript|JavaScript|Rust|Docker|macOS|Linux|Windows|iOS|Android|PyTorch|RLHF|GRPO|SFT|CoT|TTS|ASR|T2I|T2V|I2V|UI|UX|OS|4K|1080p|720p|3D|2D|YouTube)\\b"
  ].join("|"), "g");
  var PREFIX_RE = /^([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\s*[：:]\s*|[A-Z][A-Za-z0-9_.-]{2,32}\s*:\s+)/;

  var trCache = {};
  try { trCache = JSON.parse(localStorage.getItem(TR_CACHE_KEY) || "{}") || {}; } catch (e) { trCache = {}; }
  function saveTrCache() {
    try {
      var ks = Object.keys(trCache);
      if (ks.length > 400) ks.slice(0, ks.length - 360).forEach(function (k) { delete trCache[k]; });
      localStorage.setItem(TR_CACHE_KEY, JSON.stringify(trCache));
    } catch (e) {}
  }
  function hashKey(tl, s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return tl + ":" + (h >>> 0).toString(36) + ":" + s.length;
  }
  function protect(text) {
    var tokens = [];
    var masked = String(text || "").replace(PROTECT_RE, function (m) {
      var lead = m.charAt(0) === " " ? " " : "";
      var body = lead ? m.slice(1) : m;
      var idx = tokens.push(body) - 1;
      return lead + "MHX" + idx + "Z";
    });
    return { masked: masked, tokens: tokens };
  }
  function restore(text, tokens) {
    return String(text || "").replace(/\s*MHX(\d+)Z\s*/gi, function (_m, n) {
      var tok = tokens[Number(n)];
      return tok === undefined ? "" : " " + tok + " ";
    }).replace(/\s+([，。！？；：、）》”’,.!?;:)\]])/g, "$1")
      .replace(/([（《“‘(\[])\s+/g, "$1")
      .replace(/([，。！？；：、])\s+([A-Za-z0-9])/g, "$1$2")
      .replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, "$1$2")
      .replace(/\s{2,}/g, " ").trim();
  }

  var inFlight = {}, queue = [], activeReq = 0;
  function fetchJsonTimeout(url, ms) {
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 7000) : null;
    return fetch(url, ctl ? { signal: ctl.signal } : undefined).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r || !r.ok) throw new Error("HTTP " + (r ? r.status : 0));
      return r.json();
    }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function fetchLive(text, sl, tl) {
    var prefix = "", body = text, pm = text.match(PREFIX_RE);
    if (pm && text.length > pm[0].length + 4) { prefix = pm[0]; body = text.slice(prefix.length).trim(); }
    var pr = protect(body);
    if (!/[A-Za-z\u4e00-\u9fff]{2,}/.test(pr.masked.replace(/MHX\d+Z/g, ""))) return Promise.resolve(text);
    var mmPair = (sl === "zh" ? "zh-CN" : "en") + "|" + (tl === "zh" ? "zh-CN" : "en");
    var mmUrl = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(pr.masked) + "&langpair=" + encodeURIComponent(mmPair);
    var gtxUrl = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" + (sl === "zh" ? "zh-CN" : "en") + "&tl=" + (tl === "zh" ? "zh-CN" : "en") + "&dt=t&q=" + encodeURIComponent(pr.masked);
    return fetchJsonTimeout(mmUrl, 7000).then(function (d) {
      var tx = d && d.responseData && d.responseData.translatedText;
      if (tx && typeof tx === "string" && !/MYMEMORY WARNING/i.test(tx)) return prefix + restore(tx, pr.tokens);
      throw new Error("mm_empty");
    }).catch(function () {
      return fetchJsonTimeout(gtxUrl, 7000).then(function (d) {
        if (!d || !Array.isArray(d[0])) return null;
        return prefix + restore(d[0].map(function (s) { return s && s[0] || ""; }).join(""), pr.tokens);
      }).catch(function () { return null; });
    });
  }
  function pump() {
    while (activeReq < 2 && queue.length) {
      (function (job) {
        activeReq++;
        fetchLive(job.text, job.sl, job.tl).then(function (res) {
          activeReq--; delete inFlight[job.key];
          if (res) {
            trCache[job.key] = res; saveTrCache();
            document.querySelectorAll('[data-tr-k="' + job.key + '"]').forEach(function (el) { el.textContent = res; });
          }
          pump();
        });
      })(queue.shift());
    }
  }
  function schedule(key, text, sl, tl) {
    if (inFlight[key] || trCache[key] || queue.length > 60) return;
    inFlight[key] = true;
    queue.push({ key: key, text: text, sl: sl, tl: tl });
    pump();
  }
  var PHRASE_EN = {
    "商务合作与赞助": "Sponsorship & Contact",
    "查看说明": "Details",
    "商业闭源 API": "Proprietary API",
    "商业 API": "Commercial API",
    "开源权重": "Open Weights",
    "多镜头叙事": "Multi-shot narrative",
    "原生口型与音效": "Native lip-sync & audio",
    "高动态物理仿真": "High-motion physics",
    "新一代多镜头时空注意力架构": "Next-gen multi-shot spatiotemporal attention"
  };
  function trSpan(text, targetLang, preTr) {
    var raw = String(text || "");
    if (!raw) return "";
    if (preTr && String(preTr).trim()) return escHtml(preTr);
    var tl = targetLang || lang;
    if (tl === "en" && PHRASE_EN[raw.trim()]) return escHtml(PHRASE_EN[raw.trim()]);
    var need = (tl === "zh" && needsZh(raw)) || (tl === "en" && hasChinese(raw));
    if (!need) return escHtml(raw);
    var k = hashKey(tl, raw);
    if (trCache[k]) return escHtml(trCache[k]);
    schedule(k, raw, tl === "zh" ? "en" : "zh", tl);
    return '<span data-tr-k="' + escHtml(k) + '">' + escHtml(raw) + '</span>';
  }
  function newsTitle(it) {
    if (!it) return "";
    if (lang === "en") return trSpan(it.title, "en", it.titleEn || "");
    return trSpan(it.title, "zh", it.titleZh || "");
  }
  function desc(it) {
    if (!it) return "";
    var raw = it.desc || it.summary || "";
    if (lang === "en") return trSpan(raw, "en", it.descEn || "");
    return trSpan(raw, "zh", it.descZh || "");
  }
  function preserveDescZh(list, snapList) {
    var byId = {}, byDesc = {};
    (snapList || []).forEach(function (s) {
      if (!s || !s.descZh) return;
      if (s.modelId) byId["m:" + s.modelId] = s.descZh;
      if (s.fullName) byId["r:" + String(s.fullName).toLowerCase()] = s.descZh;
      if (s.id) byId["i:" + s.id] = s.descZh;
      if (s.desc) byDesc[String(s.desc).trim()] = s.descZh;
    });
    return (list || []).map(function (it) {
      if (it && !it.descZh) {
        var hit = (it.modelId && byId["m:" + it.modelId]) ||
          (it.fullName && byId["r:" + String(it.fullName).toLowerCase()]) ||
          (it.id && byId["i:" + it.id]) ||
          (it.desc && byDesc[String(it.desc).trim()]);
        if (hit) it.descZh = hit;
      }
      return it;
    });
  }

  window.MJ_I18N = {
    lang: function () { return lang; }, isEn: function () { return lang === "en"; },
    setLang: setLang, t: t, vendor: vendor, region: region,
    hasChinese: hasChinese, needsZh: needsZh,
    applyStaticDom: applyStaticDom, trSpan: trSpan,
    newsTitle: newsTitle, desc: desc, preserveDescZh: preserveDescZh
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyStaticDom);
  else applyStaticDom();
})();
