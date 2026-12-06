"use client";
import { useEffect, useMemo, useState } from "react";
import { Output } from "./ui";

// ---- সহজ ও নিরাপদ মিনিফাই/বিউটিফাই (স্ট্রিং ও কমেন্ট বুঝে চলে) ----
function scan(src: string, onCode: (c: string) => string) {
  let out = "", code = "", i = 0;
  const flush = () => { out += onCode(code); code = ""; };
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === "/" && n === "/") { flush(); while (i < src.length && src[i] !== "\n") i++; }
    else if (c === "/" && n === "*") { flush(); const e = src.indexOf("*/", i + 2); i = e < 0 ? src.length : e + 2; }
    else if (c === '"' || c === "'" || c === "`") {
      flush(); let j = i + 1; while (j < src.length && src[j] !== c) { if (src[j] === "\\") j++; j++; }
      out += "\u0000" + src.slice(i, j + 1) + "\u0000"; i = j + 1;
    } else { code += c; i++; }
  }
  flush(); return out;
}
const unmark = (s: string) => s.replace(/\u0000/g, "");

function jsMin(src: string) {
  const s = scan(src, (c) => c.replace(/[ \t]+/g, " "));
  return unmark(s.split("\n").map((l) => l.trim()).filter(Boolean).join("\n")
    .replace(/ ?([{}();,=<>+\-*:?&|]) ?(?![^\u0000]*\u0000[^\u0000]*$)/g, "$1"));
}
function cssMin(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,>])\s*/g, "$1").replace(/;}/g, "}").trim();
}
function htmlMin(src: string) {
  return src.replace(/<!--(?!\[if)[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
}
function cssBeauty(src: string) {
  const t = cssMin(src); let ind = 0, out = "";
  for (const ch of t) {
    if (ch === "{") { out += " {\n"; ind++; out += "  ".repeat(ind); }
    else if (ch === "}") { ind = Math.max(0, ind - 1); out = out.replace(/\s+$/, "") + "\n" + "  ".repeat(ind) + "}\n" + "  ".repeat(ind); }
    else if (ch === ";") out += ";\n" + "  ".repeat(ind);
    else if (ch === ":" ) out += ": ";
    else out += ch;
  }
  return out.replace(/\n\s*\n+/g, "\n").trim();
}
function jsBeauty(src: string) {
  let ind = 0;
  const s = scan(src, (c) => c.replace(/\s+/g, " ").replace(/\{/g, "{\n").replace(/\}/g, "\n}\n").replace(/;(?![^\n]*\))/g, ";\n"));
  return unmark(s.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    if (l.startsWith("}")) ind = Math.max(0, ind - 1);
    const line = "  ".repeat(ind) + l;
    if (l.endsWith("{")) ind++;
    return line;
  }).join("\n"));
}
const VOID = new Set(["br", "hr", "img", "input", "meta", "link", "area", "base", "col", "embed", "source", "track", "wbr", "!doctype"]);
function htmlBeauty(src: string) {
  const parts = htmlMin(src).replace(/></g, ">\n<").split("\n"); let ind = 0;
  return parts.map((p) => {
    const m = p.match(/^<\/?([!\w-]+)/); const name = m?.[1].toLowerCase() ?? "";
    const closing = p.startsWith("</"); if (closing) ind = Math.max(0, ind - 1);
    const line = "  ".repeat(ind) + p;
    if (!closing && m && !VOID.has(name) && !p.endsWith("/>") && !new RegExp(`</${name}>$`, "i").test(p) && !p.startsWith("<!--")) ind++;
    return line;
  }).join("\n");
}

const fns: Record<string, (s: string) => string> = {
  "js-minifier": jsMin, "css-minifier": cssMin, "html-minifier": htmlMin,
  "js-beautifier": jsBeauty, "css-beautifier": cssBeauty, "html-beautifier": htmlBeauty
};

function UserAgent() {
  const [info, setInfo] = useState<[string, string][]>([]);
  useEffect(() => {
    const n = navigator;
    setInfo([["User Agent", n.userAgent], ["Platform", n.platform], ["Language", n.language],
      ["Languages", n.languages?.join(", ") ?? ""], ["Cores", String(n.hardwareConcurrency ?? "?")],
      ["Screen", `${screen.width}×${screen.height} @${window.devicePixelRatio}x`], ["Viewport", `${innerWidth}×${innerHeight}`],
      ["Online", String(n.onLine)], ["Cookies", String(n.cookieEnabled)], ["Time zone", Intl.DateTimeFormat().resolvedOptions().timeZone]]);
  }, []);
  return <div className="space-y-2">{info.map(([k, v]) => (
    <div key={k} className="card p-3"><p className="label !mb-1">{k}</p><p className="break-all font-mono text-sm">{v}</p></div>))}</div>;
}

export default function DevTools({ slug }: { slug: string }) {
  const [t, setT] = useState("");
  const out = useMemo(() => { try { return t.trim() ? fns[slug](t) : ""; } catch { return "প্রসেস করা যায়নি"; } }, [t, slug]);
  if (slug === "user-agent") return <UserAgent />;
  const saved = t && out ? Math.round((1 - out.length / t.length) * 100) : null;
  return (
    <div className="space-y-4">
      <textarea className="input font-mono" rows={9} spellCheck={false} value={t} onChange={(e) => setT(e.target.value)} placeholder="কোড পেস্ট করুন…" />
      {slug.includes("minifier") && saved !== null && <p className="text-sm text-muted">{t.length} → {out.length} অক্ষর ({saved >= 0 ? `${saved}% ছোট` : `${-saved}% বড়`})</p>}
      <Output label="আউটপুট" value={out} rows={10} />
      {slug === "js-minifier" && <p className="text-xs text-muted">ℹ️ এটি হালকা (সেফ) মিনিফাই: কমেন্ট ও বাড়তি স্পেস সরায়, ভেরিয়েবলের নাম বদলায় না।</p>}
    </div>
  );
}
