import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const win = {};
const ctx = vm.createContext({ window: win });
vm.runInContext(fs.readFileSync(path.join(root, "js/data.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/data-extra.js"), "utf8"), ctx);

const map = {};
let totalBytes = 0;
let missing = [];

for (const t of win.TOOLS || []) {
  let rel = String(t.logo || "").replace(/^\.\//, "");
  let full = path.join(root, rel);
  if ((!rel || !fs.existsSync(full)) && rel.endsWith(".png")) {
    const svgRel = rel.replace(/\.png$/i, ".svg");
    const svgFull = path.join(root, svgRel);
    if (fs.existsSync(svgFull)) { rel = svgRel; full = svgFull; }
  }
  if (!rel || !fs.existsSync(full)) {
    missing.push(t.id);
    continue;
  }
  const buf = fs.readFileSync(full);
  const isSvg = rel.toLowerCase().endsWith(".svg");
  const isPng = buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isJpg = buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isWebp = buf.length > 12 && buf.subarray(8, 12).toString("ascii") === "WEBP";
  const mime = isSvg ? "image/svg+xml" : (isPng ? "image/png" : (isJpg ? "image/jpeg" : (isWebp ? "image/webp" : "image/png")));
  map[t.id] = `data:${mime};base64,${buf.toString("base64")}`;
  totalBytes += buf.length;
}

const out = `window.TOOL_LOGOS = ${JSON.stringify(map)};\n`;
fs.writeFileSync(path.join(root, "js/tool-logos.js"), out, "utf8");
console.log(`BUILT js/tool-logos.js count=${Object.keys(map).length} rawKB=${(totalBytes / 1024).toFixed(1)} jsKB=${(Buffer.byteLength(out, "utf8") / 1024).toFixed(1)} missing=${missing.length}`);
if (missing.length) console.log("MISSING:", missing.join(", "));
