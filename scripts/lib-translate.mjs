const ZH_RE = /[\u4e00-\u9fff]/g;
const EN_RE = /[A-Za-z]/g;

export function hasChinese(s) {
  return /[\u4e00-\u9fff]/.test(String(s || ""));
}

export function needsZhTranslation(s) {
  const str = String(s || "").trim();
  if (!str) return false;
  const en = (str.match(EN_RE) || []).length;
  const zh = (str.match(ZH_RE) || []).length;
  if (en < 12) return false;
  return zh / Math.max(1, en + zh) < 0.25;
}

const VENDORS_AND_LEADERS = [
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
  "Vercel", "Supabase", "Cursor", "Windsurf", "Anysphere", "StackBlitz",
  "Upstash", "Playwright", "Cloudflare", "Notion", "Figma", "Obsidian",
  "Raycast", "Zotero", "Ollama", "vLLM", "SGLang", "LangChain", "LangGraph",
  "ComfyUI", "Dify", "Antigravity", "ModelHub", "WorldClaw", "OpenClaw",
  "ZCode", "Hyra", "Codex", "ChatGPT", "Sora", "BFL"
].sort((a, b) => b.length - a.length);

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const PROTECT_PATTERNS = [
  "(?<![\\w/])[A-Za-z0-9_.-]+\\/[A-Za-z0-9_.-]+",
  "\\b(?:GPT-[\\w.-]+|Claude(?:\\s+(?:Opus|Sonnet|Haiku))?(?:\\s+[\\d.]+)?|Gemini(?:\\s+(?:Pro|Flash|Ultra|Nano))?(?:\\s+[\\d.]+)?|Veo\\s*[\\d.]+|Imagen\\s*[\\d.]+|Llama\\s*[\\d.]+(?:\\s+(?:Maverick|Scout|Instruct))?|FLUX(?:\\.[\\d]+)?(?:\\s+(?:Kontext|Pro|Dev|Schnell|Ultra))?|GLM-[\\d.]+(?:-[A-Za-z0-9]+)*|Wan\\s*[\\d.]+|Seedream\\s*[\\d.]+|Seedance\\s*[\\d.]+|Hailuo\\s*[\\d.]+|CogVideoX(?:[\\s-][\\d.]+)?|CogView[\\d.]+|Hunyuan(?:Video|Image|3D)(?:-[A-Za-z0-9.]+|\\s*[\\d.]+)?|LTX-Video|o[134](?:-(?:mini|pro|preview))?)\\b",
  "\\b(?:" + VENDORS_AND_LEADERS.map(escRe).join("|") + ")\\b",
  "\\b[A-Z][a-z]+[A-Z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)*\\b",
  "\\b[A-Z][A-Za-z0-9]*-[A-Z0-9][A-Za-z0-9.-]*\\b",
  "\\b(?:AI|LLM|LLMs|VLM|MCP|CLI|IDE|API|APIs|SDK|Agent|Agents|OSS|RAG|LoRA|MoE|GPU|GPUs|TPU|CUDA|FP8|BF16|INT4|JSON|HTML|CSS|SVG|SQL|HTTP|HTTPS|OAuth|RSS|Git|Python|TypeScript|JavaScript|Rust|Docker|macOS|Linux|Windows|iOS|Android|PyTorch|Transformer|RLHF|GRPO|SFT|CoT|TTS|ASR|T2I|T2V|I2V|UI|UX|OS|4K|1080p|720p|3D|2D|YouTube)\\b"
];
const PROTECT_RE = new RegExp(PROTECT_PATTERNS.join("|"), "g");

export function protectEntities(text) {
  const tokens = [];
  const masked = String(text || "").replace(PROTECT_RE, (m) => {
    const idx = tokens.push(m) - 1;
    return `MHX${idx}Z`;
  });
  return { masked, tokens };
}

export function restoreEntities(text, tokens) {
  let out = String(text || "");
  out = out.replace(/\s*MHX(\d+)Z\s*/gi, (_m, n) => {
    const tok = tokens[Number(n)];
    return tok === undefined ? "" : ` ${tok} `;
  });
  return out
    .replace(/\s+([，。！？；：、）》”’,.!?;:)\]])/g, "$1")
    .replace(/([（《“‘(\[])\s+/g, "$1")
    .replace(/([，。！？；：、])\s+([A-Za-z0-9])/g, "$1$2")
    .replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, "$1$2")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function fetchGtx(q, sl, tl) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`GTX HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data?.[0])) return null;
  return data[0].map((seg) => seg?.[0] || "").join("").trim() || null;
}

async function fetchMyMemory(q, sl, tl) {
  const pair = `${sl === "zh" ? "zh-CN" : sl}|${tl === "zh" ? "zh-CN" : tl}`;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${encodeURIComponent(pair)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`MM HTTP ${res.status}`);
  const data = await res.json();
  const txt = data?.responseData?.translatedText;
  return txt && typeof txt === "string" && !/MYMEMORY WARNING/i.test(txt) ? txt.trim() : null;
}

const PREFIX_RE = /^([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\s*[：:]\s*|[A-Z][A-Za-z0-9_.-]{2,32}\s*:\s+)/;

export async function translateText(text, sl = "en", tl = "zh-CN") {
  const raw = String(text || "").trim();
  if (!raw) return null;
  let prefix = "", body = raw;
  const pm = raw.match(PREFIX_RE);
  if (pm && raw.length > pm[0].length + 4) {
    prefix = pm[0];
    body = raw.slice(prefix.length).trim();
  }
  const { masked, tokens } = protectEntities(body);
  if (!/[A-Za-z\u4e00-\u9fff]{2,}/.test(masked.replace(/MHX\d+Z/g, ""))) return raw;
  let tr = null;
  try {
    tr = await fetchGtx(masked, sl, tl);
  } catch {
    try { tr = await fetchMyMemory(masked, sl, tl); } catch { return null; }
  }
  if (!tr) return null;
  const restored = restoreEntities(tr, tokens);
  return (prefix + restored).trim();
}

export async function translateNewsItem(item, cacheMap) {
  const title = String(item?.title || "").trim();
  if (!title) return item;
  if (item.titleZh && item.titleEn) return item;
  const prev = cacheMap?.get(title);
  if (prev && prev.titleZh && prev.titleEn) {
    item.titleZh = prev.titleZh;
    item.titleEn = prev.titleEn;
    return item;
  }
  if (needsZhTranslation(title)) {
    item.titleZh = (prev?.titleZh) || (await translateText(title, "en", "zh-CN")) || title;
    item.titleEn = title;
  } else if (hasChinese(title)) {
    item.titleZh = title;
    item.titleEn = (prev?.titleEn) || (await translateText(title, "zh-CN", "en")) || title;
  } else {
    item.titleZh = title;
    item.titleEn = title;
  }
  return item;
}

export async function translateDesc(desc, cacheMap) {
  const raw = String(desc || "").trim();
  if (!raw || !needsZhTranslation(raw)) return null;
  const cached = cacheMap?.get(raw);
  if (cached) return cached;
  return await translateText(raw, "en", "zh-CN");
}

export async function mapLimit(items, limit, fn) {
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
}
