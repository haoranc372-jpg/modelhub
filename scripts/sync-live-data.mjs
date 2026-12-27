import fs from "node:fs";
import path from "node:path";

const JSON_OUT = path.resolve("data/live-feed.json");
const JS_OUT = path.resolve("js/official-models.js");
const GH_HEADERS = { "Accept": "application/vnd.github+json", "User-Agent": "ModelHub-LiveSync" };
if (process.env.GITHUB_TOKEN) GH_HEADERS.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const VENDORS = {
  deepseek:         { cat: "llm-cn",     maker: "DeepSeek",    region: "国产", logo: "deepseek", url: "https://www.deepseek.com" },
  qwen:             { cat: "llm-cn",     maker: "通义千问 Qwen", region: "国产", logo: "qwen",     url: "https://tongyi.aliyun.com" },
  moonshotai:       { cat: "llm-cn",     maker: "Kimi 月之暗面", region: "国产", logo: "kimi",     url: "https://www.kimi.com" },
  "z-ai":           { cat: "llm-cn",     maker: "智谱 GLM",     region: "国产", logo: "zhipu",    url: "https://chatglm.cn" },
  minimax:          { cat: "llm-cn",     maker: "MiniMax",     region: "国产", logo: "hailuo",   url: "https://hailuoai.com" },
  tencent:          { cat: "llm-cn",     maker: "腾讯混元",     region: "国产", logo: "yuanbao",  url: "https://yuanbao.tencent.com" },
  "bytedance-seed": { cat: "llm-cn",     maker: "字节 Seed/豆包", region: "国产", logo: "doubao",  url: "https://www.doubao.com" },
  baidu:            { cat: "llm-cn",     maker: "百度文心",     region: "国产", logo: "yiyan",    url: "https://yiyan.baidu.com" },
  stepfun:          { cat: "llm-cn",     maker: "阶跃星辰",     region: "国产", logo: "yuewen",   url: "https://yuewen.cn" },
  openai:           { cat: "llm-global", maker: "OpenAI",      region: "海外", logo: "chatgpt",  url: "https://chatgpt.com" },
  anthropic:        { cat: "llm-global", maker: "Anthropic",   region: "海外", logo: "claude",   url: "https://claude.ai" },
  google:           { cat: "llm-global", maker: "Google",      region: "海外", logo: "gemini",   url: "https://gemini.google.com" },
  "meta-llama":     { cat: "llm-global", maker: "Meta",        region: "海外", logo: "llama",    url: "https://www.llama.com" },
  mistralai:        { cat: "llm-global", maker: "Mistral AI",  region: "海外", logo: "mistral",  url: "https://mistral.ai" },
  "x-ai":           { cat: "llm-global", maker: "xAI Grok",    region: "海外", logo: "grok",     url: "https://grok.com" },
  perplexity:       { cat: "llm-global", maker: "Perplexity",  region: "海外", logo: "perplexity", url: "https://www.perplexity.ai" }
};
const EXTRA_VENDORS = {
  meta: "Meta",
  amazon: "Amazon Nova",
  inclusionai: "蚂蚁 InclusionAI",
  "prime-intellect": "Prime Intellect",
  subquadratic: "Subquadratic",
  juice: "Juice",
  scaledown: "ScaleDown",
  nvidia: "NVIDIA",
  cohere: "Cohere"
};

function finishSentence(s) {
  if (!/(\.{2,}|…)$/.test(s)) return s;
  const body = s.replace(/(\.{2,}|…)+$/, "").trim();
  let lastEnd = -1;
  const re = /[.!?](?=\s|$)/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    if (m.index >= 40) lastEnd = m.index;
  }
  if (lastEnd !== -1) return body.slice(0, lastEnd + 1).trim();
  const cleaned = body
    .replace(/[,;:\-—(\s]+$/, "")
    .replace(/\b(and|or|with|for|of|to|in|on|at|by|from|that|which|the|a|an|its|their|as|is|are|can|will|such)\s*$/i, "")
    .replace(/[,;:\-—(\s]+$/, "")
    .trim();
  return cleaned ? (/[.!?]$/.test(cleaned) ? cleaned : cleaned + ".") : body;
}
function cleanDesc(raw, maxLen = 0) {
  const s = String(raw || "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*$/g, "$1")
    .replace(/[`*_#]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!maxLen || s.length <= maxLen) return finishSentence(s);
  const cut = s.slice(0, maxLen);
  const sp = cut.lastIndexOf(" ");
  return finishSentence((sp > maxLen * 0.6 ? cut.slice(0, sp) : cut).replace(/[.,;:(\-\s]+$/, ""));
}

function perM(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Number((n * 1_000_000).toFixed(3));
}
function cleanName(name) {
  return String(name || "").replace(/^[^:]+:\s*/, "").trim();
}
function slugId(modelId) {
  return "llm-" + String(modelId).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function extraMeta(m) {
  const ov = Array.isArray(m.pricing?.overrides) ? m.pricing.overrides : [];
  const caps = (m.supported_parameters || []).filter(p => ["reasoning", "reasoning_effort", "tools", "structured_outputs", "logprobs", "web_search_options"].includes(p));
  return {
    modality: m.architecture?.modality || "",
    outModalities: m.architecture?.output_modalities || ["text"],
    tokenizer: m.architecture?.tokenizer || null,
    knowledgeCutoff: m.knowledge_cutoff || null,
    isModerated: m.top_provider?.is_moderated ?? null,
    cacheWritePerM: m.pricing?.input_cache_write != null ? perM(m.pricing.input_cache_write) : null,
    webSearchPerReq: m.pricing?.web_search != null ? Number(m.pricing.web_search) : null,
    tieredPricing: ov.map(o => ({ minTokens: o.min_prompt_tokens || 0, inputPerM: o.prompt != null ? perM(o.prompt) : null, outputPerM: o.completion != null ? perM(o.completion) : null })),
    capabilities: caps
  };
}
function toRecord(m, vendorKey, info) {
  const aa = m.benchmarks?.artificial_analysis || {};
  return {
    id: slugId(m.id),
    modelId: m.id,
    name: cleanName(m.name),
    cat: info.cat,
    vendorKey,
    maker: info.maker,
    region: info.region,
    logo: `./assets/logos-svg/${info.logo}.svg`,
    url: info.url,
    created: m.created || 0,
    context: m.context_length || null,
    maxOut: m.top_provider?.max_completion_tokens || null,
    inputPerM: m.pricing?.prompt != null ? perM(m.pricing.prompt) : null,
    outputPerM: m.pricing?.completion != null ? perM(m.pricing.completion) : null,
    cacheReadPerM: m.pricing?.input_cache_read != null ? perM(m.pricing.input_cache_read) : null,
    isOpenWeight: Boolean(m.is_open_weight),
    hfId: m.hugging_face_id || null,
    modalities: m.architecture?.input_modalities || [],
    ...extraMeta(m),
    desc: cleanDesc(m.description),
    aaIntelligence: typeof aa.intelligence_index === "number" ? aa.intelligence_index : null,
    aaCoding: typeof aa.coding_agent_index === "number" ? aa.coding_agent_index : (typeof aa.coding_index === "number" ? aa.coding_index : null)
  };
}

function isRelevantAiRepo(r) {
  const s = [r.full_name, r.description, ...(r.topics || [])].join(" ").toLowerCase();
  return /\b(ai|llm|mcp|agent|agentic|claude|cursor|gpt|gemini|deepseek|qwen|ollama|rag|prompt|copilot|vllm|openai|anthropic|langchain|obsidian|browser-use|codex|model-context-protocol|plugin)\b/.test(s);
}
function classifyRepo(r) {
  const text = [r.full_name, r.description, ...(r.topics || [])].join(" ").toLowerCase();
  if (/mcp|model-context-protocol|context7|server-/.test(text)) return "mcp";
  if (/extension|obsidian|raycast|vscode|chrome-extension|browser-extension|zotero|plugin/.test(text)) return "plugin";
  if (/agent|workflow|dify|n8n|langchain|crew|autogen|langgraph/.test(text)) return "agent";
  if (/ollama|vllm|llama\.cpp|transformers|sglang|inference|engine/.test(text)) return "engine";
  return "app";
}

async function fetchOpenRouter() {
  const res = await fetch("https://openrouter.ai/api/v1/models", { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}`);
  const json = await res.json();
  const raw = Array.isArray(json.data) ? json.data : [];
  const valid = raw.filter(m =>
    m.id && m.name && !m.id.startsWith("~") &&
    !/:(batch|tee|exacto|nitro|floor|extended|free)$/.test(m.id) &&
    !/guard|moderation|safeguard|lyria|nano-banana|tts|audio-only/i.test(m.id) &&
    m.context_length >= 8192
  );

  const officialModels = [];
  for (const [vendorKey, info] of Object.entries(VENDORS)) {
    const hits = valid
      .filter(m => m.id.split("/")[0] === vendorKey)
      .sort((a, b) => (b.created || 0) - (a.created || 0));
    const seenBase = new Set();
    let count = 0;
    for (const m of hits) {
      const base = m.id.replace(/-\d{4,}$/, "").replace(/-\d{8}$/, "");
      if (seenBase.has(base)) continue;
      seenBase.add(base);
      officialModels.push(toRecord(m, vendorKey, info));
      if (++count >= 5) break;
    }
  }

  const latestModels = valid
    .slice()
    .sort((a, b) => (b.created || 0) - (a.created || 0))
    .slice(0, 24)
    .map(m => {
      const vKey = m.id.split("/")[0];
      const info = VENDORS[vKey];
      return {
        id: m.id, name: cleanName(m.name), vendor: info ? info.maker : (EXTRA_VENDORS[vKey] || vKey),
        created: m.created || 0, context: m.context_length || null,
        maxOut: m.top_provider?.max_completion_tokens || null,
        inputPerM: m.pricing?.prompt != null ? perM(m.pricing.prompt) : null,
        outputPerM: m.pricing?.completion != null ? perM(m.pricing.completion) : null,
        cacheReadPerM: m.pricing?.input_cache_read != null ? perM(m.pricing.input_cache_read) : null,
        isOpenWeight: Boolean(m.is_open_weight),
        hfId: m.hugging_face_id || null,
        modalities: m.architecture?.input_modalities || [],
        ...extraMeta(m),
        desc: cleanDesc(m.description)
      };
    });
  return { officialModels, latestModels };
}

async function fetchGitHubRepos(prevOss = []) {
  const since = new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10);
  const buckets = [
    { tier: "flagship", sort: "stars", limit: 16, q: "(topic:llm OR topic:large-language-models OR topic:mcp OR topic:ai-agent) stars:>5000 fork:false archived:false" },
    { tier: "practical", sort: "updated", limit: 14, q: "(topic:mcp-server OR topic:obsidian-plugin OR topic:vscode-extension OR topic:chrome-extension OR \"ai plugin\") stars:300..5000 fork:false archived:false" },
    { tier: "rising", sort: "stars", limit: 12, q: `(topic:mcp OR topic:mcp-server OR topic:ai-agent OR topic:claude-code OR "ai plugin") created:>${since} stars:150..15000 fork:false archived:false` }
  ];
  const seen = new Map();
  const results = [];
  for (const b of buckets) {
    let items = [];
    try {
      const res = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(b.q)}&sort=${b.sort}&order=desc&per_page=24`, { headers: GH_HEADERS, signal: AbortSignal.timeout(15000) });
      if (!res.ok) {
        console.warn(`GitHub bucket ${b.tier} HTTP ${res.status}, keeping previous ${b.tier} entries`);
        items = null;
      } else {
        items = (await res.json()).items || [];
      }
    } catch (e) {
      console.warn(`GitHub bucket ${b.tier} error: ${e.message}`);
      items = null;
    }
    if (!items || !items.length) {
      for (const old of prevOss.filter(x => x.tier === b.tier)) {
        if (!seen.has(old.fullName)) { seen.set(old.fullName, true); results.push(old); }
      }
      continue;
    }
    let count = 0;
    for (const r of items) {
      if (!r.full_name || !r.description || seen.has(r.full_name)) continue;
      if (b.tier === "rising" && !isRelevantAiRepo(r)) continue;
      const ageDays = Math.max(1, (Date.now() - new Date(r.created_at || Date.now()).getTime()) / 86400000);
      const stars = r.stargazers_count || 0;
      seen.set(r.full_name, true);
      results.push({
        fullName: r.full_name, url: r.html_url, avatar: r.owner?.avatar_url || "",
        stars, forks: r.forks_count || 0, language: r.language || "Other",
        cat: classifyRepo(r), tier: b.tier, topics: (r.topics || []).slice(0, 4),
        desc: cleanDesc(r.description),
        createdAt: r.created_at || "", pushedAt: r.pushed_at || "",
        starsPerDay: Number((stars / ageDays).toFixed(1))
      });
      if (++count >= b.limit) break;
    }
  }
  return results;
}

async function main() {
  let prev = { ossProjects: [] };
  try { if (fs.existsSync(JSON_OUT)) prev = JSON.parse(fs.readFileSync(JSON_OUT, "utf8")); } catch {}
  const [{ officialModels, latestModels }, ossProjects] = await Promise.all([fetchOpenRouter(), fetchGitHubRepos(prev.ossProjects || [])]);
  const payload = { updatedAt: new Date().toISOString(), source: "openrouter+github", officialModels, latestModels, ossProjects };
  fs.mkdirSync(path.dirname(JSON_OUT), { recursive: true });
  fs.writeFileSync(JSON_OUT, JSON.stringify(payload, null, 2), "utf8");
  fs.writeFileSync(JS_OUT, `window.OFFICIAL_MODELS_SNAPSHOT = ${JSON.stringify(payload, null, 2)};\n`, "utf8");
  console.log(`SYNC_OK officialModels=${officialModels.length} latestModels=${latestModels.length} oss=${ossProjects.length}`);
}

main().catch(err => { console.error("SYNC_FAIL:", err.message); process.exit(1); });
