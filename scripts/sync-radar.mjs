import fs from "node:fs";
import crypto from "node:crypto";
import { translateNewsItem, mapLimit, needsZhTranslation, hasChinese } from "./lib-translate.mjs";

const NOW_ISO = new Date().toISOString();
const RELEASE_RE = /\b(release[sd]?|launch(?:es|ed|ing)?|introduc(?:e|es|ing)|announc(?:e|es|ing)|open[- ]?sourc(?:e|es|ed|ing)|weights?|preview|checkpoint|api|v\d+(?:\.\d+)*)\b|发布|开源|推出|上线|公测|升级|模型/i;

const OFFICIAL_FEEDS = [
  { vendor: "OpenAI", source: "OpenAI Blog", url: "https://openai.com/news/rss.xml", limit: 6 },
  { vendor: "Google DeepMind", source: "DeepMind Blog", url: "https://deepmind.google/blog/rss.xml", limit: 5 },
  { vendor: "Google AI", source: "Google Blog", url: "https://blog.google/technology/ai/rss/", limit: 4 },
  { vendor: "Hugging Face", source: "HF Blog", url: "https://huggingface.co/blog/feed.xml", limit: 4 },
  { vendor: "通义千问 Qwen", source: "Qwen Blog", url: "https://qwenlm.github.io/blog/index.xml", limit: 6 }
];

const GH_ORGS = [
  { org: "deepseek-ai", vendor: "DeepSeek" },
  { org: "QwenLM", vendor: "通义千问 Qwen" },
  { org: "MoonshotAI", vendor: "Kimi 月之暗面" },
  { org: "zai-org", vendor: "智谱 GLM" },
  { org: "MiniMax-AI", vendor: "MiniMax" },
  { org: "Tencent-Hunyuan", vendor: "腾讯混元" },
  { org: "Wan-Video", vendor: "通义万相" },
  { org: "black-forest-labs", vendor: "FLUX / BFL" },
  { org: "anthropics", vendor: "Anthropic" }
];

const LEADER_RSS_URL =
  "https://news.google.com/rss/search?q=" +
  encodeURIComponent('("Sam Altman" OR "Dario Amodei" OR "Demis Hassabis" OR 梁文锋 OR 杨植麟 OR 马斯克 OR DeepSeek OR Qwen OR 可灵 OR Seedance) (AI OR 大模型 OR 模型 OR 发布 OR 开源)') +
  "&hl=zh-CN&gl=CN&ceid=CN:zh-Hans";

function decodeEntities(s) {
  return String(s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function tagVal(block, tag) {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m ? decodeEntities(m[1]) : "";
}

function linkVal(block) {
  const plain = tagVal(block, "link");
  if (/^https?:\/\//i.test(plain)) return plain;
  const href = block.match(/<link[^>]*href="([^"]+)"[^>]*\/?>/i);
  return href ? decodeEntities(href[1]) : "";
}

function toIso(raw) {
  if (!raw) return "";
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

function smartCut(raw, maxLen) {
  const s = String(raw || "").replace(/\s+/g, " ").trim();
  if (!s || s.length <= maxLen) return s;
  const sub = s.slice(0, maxLen);
  const sp = Math.max(sub.lastIndexOf(" "), sub.lastIndexOf("。"), sub.lastIndexOf("，"), sub.lastIndexOf("—"), sub.lastIndexOf(";"));
  let out = (sp > maxLen * 0.55 ? sub.slice(0, sp) : sub).trim();
  out = out.replace(/[,;:\-—(\/、，；：\s]+$/, "").trim();
  out = out.replace(/\b(?:and|or|with|for|of|to|in|on|at|by|from|via|a|an|the|your|our|its)\s*$/i, "").trim();
  out = out.replace(/[,;:\-—(\/、，；：\s]+$/, "").trim();
  return out || sub.trim();
}

function makeId(url, title) {
  return "n-" + crypto.createHash("sha1").update(url + "|" + title).digest("hex").slice(0, 10);
}

function parseXmlItems(xml, maxItems) {
  const items = [];
  const itemMatches = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
  if (itemMatches.length) {
    for (const blk of itemMatches.slice(0, maxItems)) {
      const title = tagVal(blk, "title");
      const url = linkVal(blk);
      const pub = toIso(tagVal(blk, "pubDate") || tagVal(blk, "dc:date"));
      const src = tagVal(blk, "source");
      if (title && /^https:\/\//i.test(url)) items.push({ title, url, publishedAt: pub, source: src });
    }
    return items;
  }
  const entryMatches = xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const blk of entryMatches.slice(0, maxItems)) {
    const title = tagVal(blk, "title");
    const url = linkVal(blk);
    const pub = toIso(tagVal(blk, "published") || tagVal(blk, "updated"));
    if (title && /^https:\/\//i.test(url)) items.push({ title, url, publishedAt: pub, source: "" });
  }
  return items;
}

function guessVendor(title) {
  if (/DeepSeek|梁文锋/i.test(title)) return "DeepSeek";
  if (/Qwen|千问|万相|阿里/i.test(title)) return "阿里通义";
  if (/Kimi|杨植麟|月之暗面/i.test(title)) return "Kimi 月之暗面";
  if (/可灵|Kling|快手/i.test(title)) return "快手可灵";
  if (/Seedance|Seedream|即梦|豆包|字节/i.test(title)) return "字节跳动";
  if (/混元|Hunyuan|腾讯/i.test(title)) return "腾讯混元";
  if (/智谱|GLM/i.test(title)) return "智谱 GLM";
  if (/MiniMax|海螺/i.test(title)) return "MiniMax";
  if (/Sam Altman|OpenAI|GPT/i.test(title)) return "OpenAI";
  if (/Dario|Anthropic|Claude/i.test(title)) return "Anthropic";
  if (/Demis|DeepMind|Google|Gemini|Veo/i.test(title)) return "Google";
  if (/马斯克|xAI|Grok|Musk/i.test(title)) return "xAI";
  return "行业动态";
}

async function fetchText(url, headers = {}, timeoutMs = 12000) {
  const res = await fetch(url, {
    headers: { "User-Agent": "modelhub-radar/1.0 (+https://haoranc372-jpg.github.io/modelhub/)", ...headers },
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

const existingWin = {};
if (fs.existsSync("js/news-feed.js")) {
  try { new Function("window", fs.readFileSync("js/news-feed.js", "utf8"))(existingWin); } catch {}
}
const prev = existingWin.MODELHUB_NEWS || { updatedAt: "", sourcesCount: 0, items: [] };

const officialList = [];
const ossList = [];
const leaderList = [];
let okSources = 0;

// 1. Official Blog RSS feeds
for (const feed of OFFICIAL_FEEDS) {
  try {
    const xml = await fetchText(feed.url);
    const parsed = parseXmlItems(xml, feed.limit);
    if (parsed.length) okSources++;
    for (const it of parsed) {
      officialList.push({
        id: makeId(it.url, it.title),
        kind: "official",
        vendor: feed.vendor,
        source: feed.source,
        title: smartCut(it.title, 140),
        url: it.url,
        publishedAt: it.publishedAt || NOW_ISO,
        isRelease: RELEASE_RE.test(it.title)
      });
    }
    console.log(`RSS OK [${feed.source}]: ${parsed.length}`);
  } catch (e) {
    console.warn(`RSS SKIP [${feed.source}]: ${e.message}`);
  }
}

// 2. Official GitHub Org recent pushes
const ghHeaders = { Accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) ghHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
for (const g of GH_ORGS) {
  try {
    const raw = await fetchText(`https://api.github.com/orgs/${g.org}/repos?sort=pushed&per_page=2`, ghHeaders, 10000);
    const repos = JSON.parse(raw);
    if (Array.isArray(repos) && repos.length) {
      okSources++;
      for (const r of repos) {
        if (!r.full_name || !r.html_url || r.fork || r.archived) continue;
        const hasDesc = Boolean(r.description && String(r.description).trim());
        const desc = hasDesc ? smartCut(decodeEntities(r.description), Math.max(40, 128 - r.full_name.length)) : "仓库近期更新";
        const title = `${r.full_name}：${desc}`;
        const entry = {
          id: makeId(r.html_url, r.pushed_at || r.updated_at || r.full_name),
          kind: "oss",
          vendor: g.vendor,
          source: "GitHub 官方组织",
          title,
          url: r.html_url,
          publishedAt: toIso(r.pushed_at || r.updated_at) || NOW_ISO,
          isRelease: RELEASE_RE.test(r.full_name + " " + desc)
        };
        if (!hasDesc) {
          entry.titleZh = `${r.full_name}：仓库近期更新`;
          entry.titleEn = `${r.full_name}: Recent repository updates`;
        }
        ossList.push(entry);
      }
      console.log(`GH ORG OK [${g.org}]: ${repos.length}`);
    }
  } catch (e) {
    console.warn(`GH ORG SKIP [${g.org}]: ${e.message}`);
  }
}

// 3. Leader & Industry public news RSS (Google News zh-CN)
try {
  const xml = await fetchText(LEADER_RSS_URL);
  const parsed = parseXmlItems(xml, 20);
  if (parsed.length) okSources++;
  for (const it of parsed) {
    let title = it.title;
    let src = it.source || "公开报道";
    const tail = title.match(/\s+-\s+([^-]{2,28})$/);
    if (tail) {
      if (!it.source) src = tail[1].trim();
      title = title.slice(0, tail.index).trim();
    }
    leaderList.push({
      id: makeId(it.url, title),
      kind: "leader",
      vendor: guessVendor(title),
      source: src,
      title: smartCut(title, 140),
      url: it.url,
      publishedAt: it.publishedAt || NOW_ISO,
      isRelease: RELEASE_RE.test(title)
    });
  }
  console.log(`LEADER RSS OK: ${parsed.length}`);
} catch (e) {
  console.warn(`LEADER RSS SKIP: ${e.message}`);
}

const byDateDesc = (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
const pick = [
  ...officialList.sort(byDateDesc).slice(0, 18),
  ...ossList.sort(byDateDesc).slice(0, 12),
  ...leaderList.sort(byDateDesc).slice(0, 15)
];
const seen = new Set();
const dedup = [];
for (const it of pick.sort(byDateDesc)) {
  const key = it.title.toLowerCase().slice(0, 48);
  if (seen.has(key) || seen.has(it.url)) continue;
  seen.add(key); seen.add(it.url);
  dedup.push(it);
}

if (dedup.length >= 10) {
  const prevMap = new Map();
  for (const old of (prev.items || [])) {
    if (old && old.title && (old.titleZh || old.titleEn)) {
      if (/Warehouse recent updates/i.test(old.titleEn || "")) continue;
      if (old.title.length >= 129 && !/[.!?。！？)]$/.test(old.title)) continue;
      if (needsZhTranslation(old.title) && (!old.titleZh || needsZhTranslation(old.titleZh))) continue;
      if (hasChinese(old.title) && (!old.titleEn || hasChinese(old.titleEn))) continue;
      prevMap.set(old.title.trim(), { titleZh: old.titleZh || "", titleEn: old.titleEn || "" });
    }
  }
  const finalItems = dedup.slice(0, 45);
  await mapLimit(finalItems, 4, async (it) => { await translateNewsItem(it, prevMap); });
  const payload = {
    updatedAt: NOW_ISO,
    sourcesCount: okSources,
    items: finalItems
  };
  fs.writeFileSync("js/news-feed.js", "window.MODELHUB_NEWS = " + JSON.stringify(payload, null, 2) + ";\n", "utf8");
  console.log(`WROTE js/news-feed.js: items=${payload.items.length}, sources=${okSources}`);
} else if (prev.items && prev.items.length) {
  console.warn("Insufficient fresh items; keeping existing js/news-feed.js");
} else {
  process.exitCode = 1;
}
