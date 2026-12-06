"use client";
import { useMemo, useState } from "react";
import { Err, Field, Output } from "./ui";

const utf8ToB64 = (s: string) => { const b = new TextEncoder().encode(s); let bin = ""; b.forEach((x) => (bin += String.fromCharCode(x))); return btoa(bin); };
const b64ToUtf8 = (s: string) => { const bin = atob(s.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/")); return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); };
const htmlEnc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const htmlDec = (s: string) => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; };

function Codec({ slug }: { slug: string }) {
  const [input, setInput] = useState("");
  const { out, err } = useMemo(() => {
    try {
      const f: Record<string, (s: string) => string> = {
        "base64-encode": utf8ToB64, "base64-decode": b64ToUtf8,
        "url-encode": encodeURIComponent, "url-decode": (s) => decodeURIComponent(s.replace(/\+/g, " ")),
        "html-encode": htmlEnc, "html-decode": htmlDec
      };
      return { out: input ? f[slug](input) : "", err: "" };
    } catch { return { out: "", err: "ইনপুট সঠিক নয়, ডিকোড করা যায়নি।" }; }
  }, [input, slug]);
  return (
    <div className="space-y-4">
      <Field label="ইনপুট"><textarea className="input font-mono" rows={7} value={input} onChange={(e) => setInput(e.target.value)} placeholder="এখানে লিখুন বা পেস্ট করুন…" /></Field>
      {err ? <Err>{err}</Err> : <Output value={out} rows={7} />}
    </div>
  );
}

function WordCounter() {
  const [t, setT] = useState("");
  const words = (t.trim().match(/\S+/g) || []).length;
  const stats: [string, number | string][] = [
    ["শব্দ", words], ["অক্ষর", t.length], ["স্পেস ছাড়া", t.replace(/\s/g, "").length],
    ["বাক্য", (t.match(/[.!?।]+/g) || []).length], ["অনুচ্ছেদ", t.split(/\n\s*\n/).filter((p) => p.trim()).length],
    ["পড়ার সময়", `${Math.max(words ? 1 : 0, Math.ceil(words / 200))} মিনিট`]
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{stats.map(([l, v]) => (
        <div key={l} className="card p-3 text-center"><p className="text-2xl font-bold text-brand">{v}</p><p className="text-xs text-muted">{l}</p></div>))}</div>
      <textarea className="input" rows={10} value={t} onChange={(e) => setT(e.target.value)} placeholder="আপনার লেখা এখানে দিন…" />
    </div>
  );
}

const words = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[^A-Za-z0-9ঀ-৿]+/).filter(Boolean);
const cases: Record<string, (s: string) => string> = {
  UPPERCASE: (s) => s.toUpperCase(), lowercase: (s) => s.toLowerCase(),
  "Title Case": (s) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()),
  "Sentence case": (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\S)/g, (_, a, b) => a + b.toUpperCase()),
  camelCase: (s) => words(s).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase())).join(""),
  PascalCase: (s) => words(s).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(""),
  snake_case: (s) => words(s).map((w) => w.toLowerCase()).join("_"),
  "kebab-case": (s) => words(s).map((w) => w.toLowerCase()).join("-"),
  CONSTANT_CASE: (s) => words(s).map((w) => w.toUpperCase()).join("_"),
  "aLtErNaTiNg": (s) => [...s].map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join("")
};
function CaseConverter() {
  const [t, setT] = useState(""); const [c, setC] = useState("Title Case");
  return (
    <div className="space-y-4">
      <textarea className="input" rows={6} value={t} onChange={(e) => setT(e.target.value)} placeholder="লেখা দিন…" />
      <div className="flex flex-wrap gap-2">{Object.keys(cases).map((k) => <button key={k} onClick={() => setC(k)} className={`chip ${c === k ? "chip-on" : ""}`}>{k}</button>)}</div>
      <Output value={t ? cases[c](t) : ""} rows={6} />
    </div>
  );
}

function Slug() {
  const [t, setT] = useState(""); const [sep, setSep] = useState("-");
  const slug = t.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9ঀ-৿]+/g, sep).replace(new RegExp(`^\\${sep}+|\\${sep}+$`, "g"), "");
  return (
    <div className="space-y-4">
      <Field label="লেখা"><input className="input" value={t} onChange={(e) => setT(e.target.value)} placeholder="My Awesome Blog Post!" /></Field>
      <div className="flex gap-2">{["-", "_"].map((s) => <button key={s} onClick={() => setSep(s)} className={`chip ${sep === s ? "chip-on" : ""}`}>সেপারেটর: {s}</button>)}</div>
      <Output label="Slug" value={slug} rows={2} />
    </div>
  );
}

function Repeater() {
  const [t, setT] = useState(""); const [n, setN] = useState(5); const [sep, setSep] = useState("\\n");
  const real = sep.replace(/\\n/g, "\n").replace(/\\t/g, "\t");
  const out = t ? Array(Math.min(Math.max(n, 1), 5000)).fill(t).join(real) : "";
  return (
    <div className="space-y-4">
      <Field label="লেখা"><textarea className="input" rows={3} value={t} onChange={(e) => setT(e.target.value)} /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="কতবার (সর্বোচ্চ ৫০০০)"><input type="number" className="input" value={n} onChange={(e) => setN(parseInt(e.target.value) || 1)} /></Field>
        <Field label="সেপারেটর (\n = নতুন লাইন)"><input className="input" value={sep} onChange={(e) => setSep(e.target.value)} /></Field>
      </div>
      <Output value={out} />
    </div>
  );
}

function LineRemover() {
  const [t, setT] = useState("");
  const [o, setO] = useState({ empty: true, dupes: false, trim: true, sort: false, reverse: false });
  let lines = t.split("\n");
  if (o.trim) lines = lines.map((l) => l.trim());
  if (o.empty) lines = lines.filter((l) => l.trim());
  if (o.dupes) lines = [...new Set(lines)];
  if (o.sort) lines = [...lines].sort((a, b) => a.localeCompare(b));
  if (o.reverse) lines = [...lines].reverse();
  const labels: Record<string, string> = { empty: "ফাঁকা লাইন মুছুন", dupes: "ডুপ্লিকেট মুছুন", trim: "স্পেস ট্রিম", sort: "A→Z সর্ট", reverse: "উল্টান" };
  return (
    <div className="space-y-4">
      <textarea className="input font-mono" rows={7} value={t} onChange={(e) => setT(e.target.value)} placeholder="প্রতি লাইনে একটি করে…" />
      <div className="flex flex-wrap gap-4">{(Object.keys(o) as (keyof typeof o)[]).map((k) => (
        <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-red-600" checked={o[k]} onChange={(e) => setO({ ...o, [k]: e.target.checked })} />{labels[k]}</label>))}</div>
      <p className="text-xs text-muted">{t.split("\n").length} → {lines.length} লাইন</p>
      <Output value={t ? lines.join("\n") : ""} />
    </div>
  );
}

const mods: Record<string, (s: string) => string> = {
  "লেখা উল্টান": (s) => [...s].reverse().join(""),
  "শব্দ উল্টান": (s) => s.split(/\s+/).reverse().join(" "),
  "বাড়তি স্পেস মুছুন": (s) => s.replace(/[ \t]+/g, " ").replace(/^ | $/gm, ""),
  "লাইন ব্রেক মুছুন": (s) => s.replace(/\s*\n+\s*/g, " ").trim(),
  "লাইন নম্বর যোগ": (s) => s.split("\n").map((l, i) => `${i + 1}. ${l}`).join("\n"),
  "বিরামচিহ্ন মুছুন": (s) => s.replace(/[^\p{L}\p{N}\s]/gu, ""),
  "শুধু সংখ্যা রাখুন": (s) => (s.match(/\d+/g) || []).join("\n"),
  "প্রতিটি শব্দ আলাদা লাইনে": (s) => s.split(/\s+/).filter(Boolean).join("\n")
};
function Modifier() {
  const [t, setT] = useState(""); const [out, setOut] = useState("");
  return (
    <div className="space-y-4">
      <textarea className="input" rows={6} value={t} onChange={(e) => setT(e.target.value)} placeholder="লেখা দিন…" />
      <div className="flex flex-wrap gap-2">{Object.entries(mods).map(([k, f]) => <button key={k} className="chip" onClick={() => setOut(f(t))}>{k}</button>)}</div>
      <Output value={out} rows={6} />
    </div>
  );
}

const fonts: [string, number, number][] = [
  ["𝗕𝗼𝗹𝗱 Sans", 0x1d5d4, 0x1d5ee], ["𝘐𝘵𝘢𝘭𝘪𝘤 Sans", 0x1d608, 0x1d622], ["𝙗𝙤𝙡𝙙 𝙞𝙩𝙖𝙡𝙞𝙘", 0x1d63c, 0x1d656],
  ["𝐁𝐨𝐥𝐝 Serif", 0x1d400, 0x1d41a], ["𝑰𝒕𝒂𝒍𝒊𝒄 𝑩𝒐𝒍𝒅", 0x1d468, 0x1d482], ["𝓢𝓬𝓻𝓲𝓹𝓽", 0x1d4d0, 0x1d4ea],
  ["𝕱𝖗𝖆𝖐𝖙𝖚𝖗", 0x1d56c, 0x1d586], ["𝙼𝚘𝚗𝚘𝚜𝚙𝚊𝚌𝚎", 0x1d670, 0x1d68a], ["Ⓒⓘⓡⓒⓛⓔⓓ", 0x24b6, 0x24d0]
];
const styled = (s: string, U: number, L: number) => [...s].map((c) => c >= "A" && c <= "Z" ? String.fromCodePoint(U + c.charCodeAt(0) - 65) : c >= "a" && c <= "z" ? String.fromCodePoint(L + c.charCodeAt(0) - 97) : c).join("");
function FontGen() {
  const [t, setT] = useState("Team BCT");
  return (
    <div className="space-y-4">
      <Field label="ইংরেজি লেখা"><input className="input" value={t} onChange={(e) => setT(e.target.value)} /></Field>
      <div className="space-y-2">{fonts.map(([n, U, L]) => { const v = styled(t, U, L); return (
        <div key={n} className="card flex items-center justify-between gap-3 p-3"><span className="break-all text-lg">{v || "…"}</span>
          <button className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => navigator.clipboard.writeText(v)}>কপি</button></div>); })}</div>
    </div>
  );
}

export default function TextTools({ slug }: { slug: string }) {
  switch (slug) {
    case "word-counter": return <WordCounter />;
    case "case-converter": return <CaseConverter />;
    case "text-to-slug": return <Slug />;
    case "text-repeater": return <Repeater />;
    case "line-remover": return <LineRemover />;
    case "text-modifier": return <Modifier />;
    case "font-generator": return <FontGen />;
    default: return <Codec slug={slug} />;
  }
}
