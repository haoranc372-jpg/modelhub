import fs from "node:fs";
import { translateDesc, mapLimit } from "./lib-translate.mjs";

const TODAY = new Date().toISOString().slice(0, 10);
const NOW_ISO = new Date().toISOString();

const VENDORS = {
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
const EXTRA_VENDORS = {
  meta: "Meta", amazon: "Amazon Nova", inclusionai: "蚂蚁 InclusionAI",
  "prime-intellect": "Prime Intellect", subquadratic: "Subquadratic",
  juice: "Juice", scaledown: "ScaleDown", nvidia: "NVIDIA", cohere: "Cohere"
};

function perM(v) { const n = Number(v); return (!Number.isFinite(n) || n <= 0) ? 0 : Number((n * 1e6).toFixed(3)); }
function cleanName(n) { return String(n || "").replace(/^[^:]+:\s*/, "").trim(); }
function slugId(mid) { return "llm-" + String(mid).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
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
function cleanDesc(raw) {
  const s = String(raw || "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*$/g, "$1")
    .replace(/[`*_#]+/g, "")
    .replace(/\s+/g, " ").trim();
  return finishSentence(s);
}
function extraMeta(m) {
  const arch = m.architecture || {}, pr = m.pricing || {}, tp = m.top_provider || {};
  const ov = Array.isArray(pr.overrides) ? pr.overrides : [];
  const caps = (m.supported_parameters || []).filter(p => ["reasoning", "reasoning_effort", "tools", "structured_outputs", "logprobs", "web_search_options"].includes(p));
  return {
    modality: arch.modality || "",
    outModalities: arch.output_modalities || ["text"],
    tokenizer: arch.tokenizer || null,
    knowledgeCutoff: m.knowledge_cutoff || null,
    isModerated: typeof tp.is_moderated === "boolean" ? tp.is_moderated : null,
    cacheWritePerM: pr.input_cache_write != null ? perM(pr.input_cache_write) : null,
    webSearchPerReq: pr.web_search != null ? Number(pr.web_search) : null,
    tieredPricing: ov.map(o => ({ minTokens: o.min_prompt_tokens || 0, inputPerM: o.prompt != null ? perM(o.prompt) : null, outputPerM: o.completion != null ? perM(o.completion) : null })),
    capabilities: caps
  };
}
function isRelevantAiRepo(r) {
  const s = [r.full_name, r.description, ...(r.topics || [])].join(" ").toLowerCase();
  return /\b(ai|llm|mcp|agent|agentic|claude|cursor|gpt|gemini|deepseek|qwen|ollama|rag|prompt|copilot|vllm|openai|anthropic|langchain|obsidian|browser-use|codex|model-context-protocol|plugin)\b/.test(s);
}
function classifyRepo(r) {
  const s = [r.full_name, r.description, ...(r.topics || [])].join(" ").toLowerCase();
  if (/mcp|model-context-protocol|context7/.test(s)) return "mcp";
  if (/extension|obsidian|raycast|vscode|chrome-extension|browser-extension|zotero|plugin/.test(s)) return "plugin";
  if (/agent|workflow|dify|n8n|langchain|langgraph|autogen|crew/.test(s)) return "agent";
  if (/ollama|vllm|llama\.cpp|sglang|inference|transformers/.test(s)) return "engine";
  return "app";
}

async function fetchJson(url, headers = {}, timeoutMs = 15000) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

const existingWin = {};
new Function("window", fs.readFileSync("js/official-models.js", "utf8"))(existingWin);
const snap = existingWin.OFFICIAL_MODELS_SNAPSHOT || { updatedAt: NOW_ISO, officialModels: [], latestModels: [], ossProjects: [] };
const prevDescMap = new Map();
for (const arr of [snap.officialModels, snap.latestModels, snap.ossProjects]) {
  for (const it of (arr || [])) {
    if (it && it.desc && it.descZh) prevDescMap.set(String(it.desc).trim(), it.descZh);
  }
}
let updatedAny = false;

try {
  const json = await fetchJson("https://openrouter.ai/api/v1/models");
  const raw = Array.isArray(json?.data) ? json.data : [];
  const valid = raw.filter(m =>
    m.id && m.name && m.id[0] !== "~" &&
    !/:(batch|tee|exacto|nitro|floor|extended|free)$/.test(m.id) &&
    !/guard|moderation|safeguard|lyria|nano-banana|tts|audio-only/i.test(m.id) &&
    m.context_length >= 8192
  );
  const officialModels = [];
  for (const vKey of Object.keys(VENDORS)) {
    const info = VENDORS[vKey];
    const hits = valid.filter(m => m.id.split("/")[0] === vKey).sort((a, b) => (b.created || 0) - (a.created || 0));
    const seen = new Set();
    let count = 0;
    for (const m of hits) {
      const base = m.id.replace(/-\d{4,}$/, "").replace(/-\d{8}$/, "");
      if (seen.has(base)) continue;
      seen.add(base);
      const aa = (m.benchmarks && m.benchmarks.artificial_analysis) || {};
      officialModels.push({
        id: slugId(m.id), modelId: m.id, name: cleanName(m.name), cat: info.cat, vendorKey: vKey,
        maker: info.maker, region: info.region, logo: `./assets/logos-svg/${info.logo}.svg`, url: info.url,
        created: m.created || 0, context: m.context_length || null,
        maxOut: m.top_provider?.max_completion_tokens || null,
        inputPerM: m.pricing?.prompt != null ? perM(m.pricing.prompt) : null,
        outputPerM: m.pricing?.completion != null ? perM(m.pricing.completion) : null,
        cacheReadPerM: m.pricing?.input_cache_read != null ? perM(m.pricing.input_cache_read) : null,
        isOpenWeight: !!m.is_open_weight, hfId: m.hugging_face_id || null,
        modalities: m.architecture?.input_modalities || [], desc: cleanDesc(m.description),
        aaIntelligence: typeof aa.intelligence_index === "number" ? aa.intelligence_index : null,
        aaCoding: typeof aa.coding_agent_index === "number" ? aa.coding_agent_index : (typeof aa.coding_index === "number" ? aa.coding_index : null),
        ...extraMeta(m)
      });
      if (++count >= 5) break;
    }
  }
  const latestModels = valid.slice().sort((a, b) => (b.created || 0) - (a.created || 0)).slice(0, 24).map(m => {
    const vKey = m.id.split("/")[0], info = VENDORS[vKey];
    return {
      id: m.id, name: cleanName(m.name), vendor: info ? info.maker : (EXTRA_VENDORS[vKey] || vKey),
      created: m.created || 0, context: m.context_length || null,
      maxOut: m.top_provider?.max_completion_tokens || null,
      inputPerM: m.pricing?.prompt != null ? perM(m.pricing.prompt) : null,
      outputPerM: m.pricing?.completion != null ? perM(m.pricing.completion) : null,
      cacheReadPerM: m.pricing?.input_cache_read != null ? perM(m.pricing.input_cache_read) : null,
      isOpenWeight: !!m.is_open_weight, hfId: m.hugging_face_id || null,
      modalities: m.architecture?.input_modalities || [], desc: cleanDesc(m.description),
      ...extraMeta(m)
    };
  });
  if (officialModels.length >= 20) {
    snap.officialModels = officialModels;
    snap.latestModels = latestModels;
    snap.updatedAt = NOW_ISO;
    updatedAny = true;
    console.log(`OpenRouter synced: official=${officialModels.length}, latest=${latestModels.length}`);
  }
} catch (err) {
  console.warn("OpenRouter sync skipped:", err.message);
}

try {
  const ghHeaders = { Accept: "application/vnd.github+json", "User-Agent": "modelhub-daily-sync" };
  if (process.env.GITHUB_TOKEN) ghHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const since = new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10);
  const queries = [
    `(topic:llm OR topic:large-language-models OR topic:mcp OR topic:ai-agent) stars:>5000 fork:false archived:false&sort=stars&order=desc&per_page=18`,
    `(topic:mcp-server OR topic:obsidian-plugin OR topic:vscode-extension OR topic:chrome-extension OR "ai plugin") stars:300..5000 fork:false archived:false&sort=updated&order=desc&per_page=20`,
    `(topic:mcp OR topic:mcp-server OR topic:ai-agent OR topic:claude-code OR "ai plugin") created:>${since} stars:150..15000 fork:false archived:false&sort=stars&order=desc&per_page=16`
  ];
  const arr = await Promise.all(queries.map(q => {
    const [expr, ...rest] = q.split("&");
    return fetchJson(`https://api.github.com/search/repositories?q=${encodeURIComponent(expr)}&${rest.join("&")}`, ghHeaders);
  }));
  const seen = new Set(), list = [], tiers = ["flagship", "practical", "rising"], limits = [16, 14, 12];
  arr.forEach((j, ti) => {
    let cnt = 0;
    for (const r of (j?.items || [])) {
      if (!r.full_name || !r.description || seen.has(r.full_name) || cnt >= limits[ti]) continue;
      if (tiers[ti] === "rising" && !isRelevantAiRepo(r)) continue;
      seen.add(r.full_name); cnt++;
      const ageDays = Math.max(1, (Date.now() - new Date(r.created_at || Date.now()).getTime()) / 86400000);
      const stars = r.stargazers_count || 0;
      list.push({
        fullName: r.full_name, url: r.html_url, avatar: r.owner?.avatar_url || "",
        stars, forks: r.forks_count || 0, language: r.language || "Other",
        cat: classifyRepo(r), tier: tiers[ti], topics: (r.topics || []).slice(0, 4),
        desc: cleanDesc(r.description), createdAt: r.created_at || "", pushedAt: r.pushed_at || "",
        starsPerDay: Number((stars / ageDays).toFixed(1))
      });
    }
  });
  if (list.length >= 10) {
    snap.ossProjects = list;
    snap.ghUpdatedAt = NOW_ISO;
    updatedAny = true;
    console.log(`GitHub synced: ossProjects=${list.length}`);
  }
} catch (err) {
  console.warn("GitHub sync skipped:", err.message);
}

const allToTr = [
  ...(snap.officialModels || []),
  ...(snap.latestModels || []),
  ...(snap.ossProjects || [])
];
let newlyTr = 0;
await mapLimit(allToTr, 4, async (it) => {
  if (!it || !it.desc) return;
  const cleaned = cleanDesc(it.desc);
  if (cleaned !== it.desc) { it.desc = cleaned; it.descZh = ""; updatedAny = true; }
  const cached = prevDescMap.get(String(it.desc).trim());
  if (cached && !/(\.{2,}|…)$/.test(cached)) { if (it.descZh !== cached) { it.descZh = cached; updatedAny = true; } return; }
  const zh = await translateDesc(it.desc, prevDescMap);
  if (zh) { it.descZh = zh; prevDescMap.set(String(it.desc).trim(), zh); newlyTr++; updatedAny = true; }
});
if (newlyTr > 0) console.log(`Descriptions translated: newlyTr=${newlyTr}`);

if (updatedAny) {
  fs.writeFileSync("js/official-models.js", "window.OFFICIAL_MODELS_SNAPSHOT = " + JSON.stringify(snap) + ";\n", "utf8");
}

// Verify open-weight Hugging Face repos in media-models.js and update verifiedAt date on live ones
try {
  let mediaSrc = fs.readFileSync("js/media-models.js", "utf8");
  const hfIds = [...new Set([...mediaSrc.matchAll(/hfId:\s*"([^"]+)"/g)].map(m => m[1]))];
  let alive = 0;
  for (const id of hfIds) {
    try {
      await fetchJson(`https://huggingface.co/api/models/${id}`, {}, 10000);
      alive++;
    } catch (e) {
      console.warn(`HF repo check failed: ${id} (${e.message})`);
    }
  }
  console.log(`Hugging Face checked: ${alive}/${hfIds.length} alive`);
  if (alive === hfIds.length && hfIds.length > 0) {
    const nextMedia = mediaSrc.replace(/verifiedAt:\s*"\d{4}-\d{2}-\d{2}"/g, `verifiedAt: "${TODAY}"`);
    if (nextMedia !== mediaSrc) fs.writeFileSync("js/media-models.js", nextMedia, "utf8");
  }
} catch (err) {
  console.warn("HF check skipped:", err.message);
}

// Update sitemap.xml lastmod when snapshots updated
if (updatedAny && fs.existsSync("sitemap.xml")) {
  const sm = fs.readFileSync("sitemap.xml", "utf8").replace(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, `<lastmod>${TODAY}</lastmod>`);
  fs.writeFileSync("sitemap.xml", sm, "utf8");
}
