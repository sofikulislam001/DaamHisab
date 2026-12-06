"use client";
import { useEffect, useRef, useState } from "react";
import { Err, Field, Output, Select, download } from "./ui";

/* ================= Temp Mail (mail.tm) ================= */
const MAIL = "https://api.mail.tm";
type Msg = { id: string; from: { address: string }; subject: string; intro: string; createdAt: string };
function TempMail() {
  const [addr, setAddr] = useState(""); const [token, setToken] = useState(""); const [msgs, setMsgs] = useState<Msg[]>([]);
  const [open, setOpen] = useState<{ subject: string; text: string; from: string } | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true); setErr(""); setMsgs([]); setOpen(null);
    try {
      const dom = (await (await fetch(`${MAIL}/domains`)).json())["hydra:member"]?.[0]?.domain;
      const rnd = Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => b.toString(36)).join("").slice(0, 9);
      const address = `bct${rnd}@${dom}`; const password = crypto.randomUUID();
      const acc = await fetch(`${MAIL}/accounts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address, password }) });
      if (!acc.ok) throw new Error();
      const t = (await (await fetch(`${MAIL}/token`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address, password }) })).json()).token;
      setAddr(address); setToken(t);
    } catch { setErr("ইমেইল তৈরি করা যায়নি, আবার চেষ্টা করুন।"); }
    setBusy(false);
  }
  const refresh = async (t = token) => {
    if (!t) return;
    try { const j = await (await fetch(`${MAIL}/messages`, { headers: { Authorization: `Bearer ${t}` } })).json(); setMsgs(j["hydra:member"] || []); } catch {}
  };
  useEffect(() => { create(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!token) return; refresh(token); const i = setInterval(() => refresh(token), 8000); return () => clearInterval(i); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  const read = async (id: string) => {
    const j = await (await fetch(`${MAIL}/messages/${id}`, { headers: { Authorization: `Bearer ${token}` } })).json();
    setOpen({ subject: j.subject, from: j.from?.address, text: j.text || "(শুধু HTML মেইল, নিরাপত্তার জন্য দেখানো হয়নি)" });
  };
  return (
    <div className="space-y-4">
      {err && <Err>{err}</Err>}
      <Output label="আপনার অস্থায়ী ইমেইল" value={addr} rows={1} />
      <div className="flex gap-2"><button className="btn" onClick={() => refresh()}>🔄 রিফ্রেশ</button><button className="btn-ghost" disabled={busy} onClick={create}>নতুন ঠিকানা</button></div>
      <p className="text-xs text-muted">প্রতি ৮ সেকেন্ডে অটো রিফ্রেশ। গুরুত্বপূর্ণ অ্যাকাউন্টে এটি ব্যবহার করবেন না। (সার্ভিস: mail.tm)</p>
      {open ? (
        <div className="card p-4"><button className="chip mb-3" onClick={() => setOpen(null)}>← ইনবক্স</button>
          <p className="font-semibold">{open.subject}</p><p className="mb-3 text-xs text-muted">From: {open.from}</p>
          <pre className="whitespace-pre-wrap break-words text-sm text-zinc-300">{open.text}</pre></div>
      ) : msgs.length === 0 ? <p className="card p-6 text-center text-muted">ইনবক্স খালি… মেইলের অপেক্ষায়।</p> :
        <ul className="space-y-2">{msgs.map((m) => (
          <li key={m.id}><button onClick={() => read(m.id)} className="card card-hover w-full p-3 text-left">
            <p className="font-medium">{m.subject || "(বিষয় নেই)"}</p><p className="text-xs text-muted">{m.from.address} · {new Date(m.createdAt).toLocaleString()}</p>
            <p className="mt-1 line-clamp-1 text-sm text-zinc-400">{m.intro}</p></button></li>))}</ul>}
    </div>
  );
}

/* ================= Random Address (randomuser.me) ================= */
const NATS: Record<string, string> = { "United States": "us", "United Kingdom": "gb", Canada: "ca", Australia: "au", France: "fr", Germany: "de", India: "in", Brazil: "br", Spain: "es", Turkey: "tr" };
function RandomAddress() {
  const [nat, setNat] = useState("United States"); const [list, setList] = useState<any[]>([]); const [n, setN] = useState("3"); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setErr("");
    try { const j = await (await fetch(`https://randomuser.me/api/?results=${n}&nat=${NATS[nat]}&inc=name,location,phone,email`)).json(); setList(j.results || []); }
    catch { setErr("ডেটা আনা যায়নি"); }
    setBusy(false);
  };
  useEffect(() => { go(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const fmt = (p: any) => `${p.name.first} ${p.name.last}\n${p.location.street.number} ${p.location.street.name}\n${p.location.city}, ${p.location.state} ${p.location.postcode}\n${p.location.country}\n${p.phone}\n${p.email}`;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem_auto] sm:items-end">
        <Field label="দেশ"><Select value={nat} onChange={setNat} options={Object.keys(NATS)} /></Field>
        <Field label="সংখ্যা"><Select value={n} onChange={setN} options={["1", "3", "5", "10"]} /></Field>
        <button className="btn" onClick={go} disabled={busy}>{busy ? "…" : "জেনারেট"}</button></div>
      {err && <Err>{err}</Err>}
      <div className="grid gap-3 sm:grid-cols-2">{list.map((p, i) => <Output key={i} label={`#${i + 1}`} value={fmt(p)} rows={6} />)}</div>
      <p className="text-xs text-muted">⚠️ এগুলো নকল টেস্ট ডেটা। প্রতারণা বা অন্যের পরিচয় ব্যবহারে ব্যবহার নিষিদ্ধ।</p>
    </div>
  );
}

/* ================= Domain Threat Report ================= */
async function dns(name: string, type: string): Promise<string[]> {
  try { const j = await (await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`)).json(); return (j.Answer || []).map((a: { data: string }) => a.data); } catch { return []; }
}
function ThreatReport() {
  const [input, setInput] = useState(""); const [report, setReport] = useState(""); const [flags, setFlags] = useState<string[]>([]); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const run = async () => {
    setErr(""); setReport(""); setFlags([]);
    let host = ""; try { host = new URL(/^https?:\/\//i.test(input.trim()) ? input.trim() : `https://${input.trim()}`).hostname.toLowerCase(); } catch { return setErr("সঠিক ডোমেইন বা URL দিন"); }
    setBusy(true);
    const [A, MX, NS, TXT, DMARC] = await Promise.all([dns(host, "A"), dns(host, "MX"), dns(host, "NS"), dns(host, "TXT"), dns(`_dmarc.${host}`, "TXT")]);
    let geo: any = null; if (A[0]) try { geo = await (await fetch(`https://ipwho.is/${A[0]}`)).json(); } catch {}
    let rdap: any = null; try { rdap = await (await fetch(`https://rdap.org/domain/${host}`)).json(); } catch {}
    const ev = (a: string) => rdap?.events?.find((e: { eventAction: string }) => e.eventAction === a)?.eventDate as string | undefined;
    const created = ev("registration"); const age = created ? Math.floor((Date.now() - +new Date(created)) / 864e5) : null;
    const registrar = rdap?.entities?.find((e: any) => e.roles?.includes("registrar"))?.vcardArray?.[1]?.find((x: any) => x[0] === "fn")?.[3];
    const f: string[] = [];
    if (!A.length) f.push("কোনো A রেকর্ড নেই (ডোমেইন মৃত বা অস্তিত্বহীন হতে পারে)");
    if (age !== null && age < 90) f.push(`ডোমেইন খুব নতুন (${age} দিন) — স্ক্যামে প্রায়ই নতুন ডোমেইন ব্যবহার হয়`);
    if (host.includes("xn--")) f.push("Punycode ডোমেইন — দেখতে হুবহু অন্য সাইটের মতো হতে পারে (homograph)");
    if ((host.match(/-/g) || []).length >= 3) f.push("নামে অনেক হাইফেন");
    if (/\.(xyz|top|click|loan|work|gq|tk|ml|cf|ga|zip|country|kim)$/.test(host)) f.push("এই TLD স্প্যাম/স্ক্যামে তুলনামূলক বেশি দেখা যায়");
    if (/(login|verify|secure|account|update|bank|wallet|bkash|nagad|support)/.test(host)) f.push("নামে সংবেদনশীল শব্দ (login/verify/bank…) — ফিশিংয়ের সাধারণ প্যাটার্ন");
    if (A.length && !MX.length) f.push("কোনো MX নেই (ইমেইল সেটআপ নেই)");
    if (!TXT.some((t) => /v=spf1/i.test(t))) f.push("SPF রেকর্ড নেই");
    if (!DMARC.some((t) => /v=DMARC1/i.test(t))) f.push("DMARC রেকর্ড নেই");
    setFlags(f);
    setReport([`DOMAIN THREAT REPORT — ${host}`, `তৈরি: ${new Date().toLocaleString()}`, "",
      `Registrar: ${registrar || "অজানা"}`, `Created: ${created ? new Date(created).toDateString() : "অজানা"}${age !== null ? ` (${age} দিন)` : ""}`,
      `A: ${A.join(", ") || "—"}`, `NS: ${NS.join(", ") || "—"}`, `MX: ${MX.join(", ") || "—"}`,
      geo?.success ? `Hosting: ${geo.connection?.isp} (${geo.connection?.asn}) — ${geo.city}, ${geo.country}` : "Hosting: অজানা", "",
      `সংকেত (${f.length}):`, ...(f.length ? f.map((x) => `• ${x}`) : ["• তেমন কোনো স্পষ্ট সংকেত পাওয়া যায়নি"]), "",
      "বিঃদ্রঃ এটি ইঙ্গিত মাত্র, চূড়ান্ত রায় নয়। নিশ্চিত হতে VirusTotal এ স্ক্যান করুন।"].join("\n"));
    setBusy(false);
  };
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="suspicious-site.com" onKeyDown={(e) => e.key === "Enter" && input && run()} />
        <button className="btn" disabled={busy || !input} onClick={run}>{busy ? "বিশ্লেষণ…" : "রিপোর্ট"}</button></div>
      {err && <Err>{err}</Err>}
      {report && <>
        <div className={`rounded-xl border p-3 text-sm ${flags.length >= 3 ? "border-brand bg-brand/10" : flags.length ? "border-amber-600/60 bg-amber-900/15" : "border-green-700/60 bg-green-900/15"}`}>
          {flags.length >= 3 ? "🔴 অনেক ঝুঁকির সংকেত" : flags.length ? "🟠 কিছু সংকেত আছে" : "🟢 স্পষ্ট সংকেত নেই"} · {flags.length}টি</div>
        <Output label="রিপোর্ট" value={report} rows={16} />
        <a className="btn-ghost" target="_blank" rel="noopener noreferrer" href="/scan">VirusTotal স্ক্যান করুন →</a></>}
    </div>
  );
}

/* ================= Website Speed (PageSpeed Insights) ================= */
function Speed() {
  const [u, setU] = useState(""); const [strat, setStrat] = useState("mobile"); const [r, setR] = useState<any>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setErr(""); setR(null);
    try {
      const url = /^https?:\/\//i.test(u) ? u : `https://${u}`;
      const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=${strat}&category=performance`);
      const j = await res.json(); if (!res.ok) throw new Error(j.error?.message || "ব্যর্থ");
      setR(j.lighthouseResult);
    } catch (e) { setErr(e instanceof Error ? e.message.slice(0, 160) : "ব্যর্থ"); }
    setBusy(false);
  };
  const score = r ? Math.round(r.categories.performance.score * 100) : 0;
  const col = score >= 90 ? "text-green-400" : score >= 50 ? "text-amber-400" : "text-red-400";
  const m: [string, string][] = [["First Contentful Paint", "first-contentful-paint"], ["Largest Contentful Paint", "largest-contentful-paint"], ["Total Blocking Time", "total-blocking-time"], ["Cumulative Layout Shift", "cumulative-layout-shift"], ["Speed Index", "speed-index"]];
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-[1fr_9rem_auto]"><input className="input" value={u} onChange={(e) => setU(e.target.value)} placeholder="example.com" />
        <Select value={strat} onChange={setStrat} options={["mobile", "desktop"]} /><button className="btn" disabled={busy || !u} onClick={go}>{busy ? "টেস্ট চলছে…" : "টেস্ট করুন"}</button></div>
      {busy && <p className="text-sm text-muted">২০-৪০ সেকেন্ড লাগতে পারে…</p>}
      {err && <Err>{err} (ফ্রি কোটা শেষ হলে কিছুক্ষণ পর চেষ্টা করুন)</Err>}
      {r && <><div className="card p-5 text-center"><p className={`text-6xl font-extrabold ${col}`}>{score}</p><p className="text-sm text-muted">Performance স্কোর / ১০০</p></div>
        <div className="space-y-2">{m.map(([l, k]) => <div key={k} className="card flex justify-between p-3 text-sm"><span className="text-muted">{l}</span><span className="font-semibold">{r.audits[k]?.displayValue ?? "—"}</span></div>)}</div></>}
    </div>
  );
}

/* ================= JS Obfuscator / Deobfuscator ================= */
function Obf() {
  const [t, setT] = useState(""); const [out, setOut] = useState(""); const [lvl, setLvl] = useState("মাঝারি"); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setErr("");
    try {
      const mod = await import("javascript-obfuscator"); const JO = (mod as any).default ?? mod;
      const opt = lvl === "হালকা" ? { compact: true, stringArray: true, stringArrayThreshold: 0.5 }
        : lvl === "মাঝারি" ? { compact: true, stringArray: true, stringArrayEncoding: ["base64"], stringArrayThreshold: 0.75, renameGlobals: false, identifierNamesGenerator: "hexadecimal" }
        : { compact: true, controlFlowFlattening: true, controlFlowFlatteningThreshold: 0.5, stringArray: true, stringArrayEncoding: ["rc4"], stringArrayThreshold: 1, identifierNamesGenerator: "hexadecimal" };
      setOut(JO.obfuscate(t, opt).getObfuscatedCode());
    } catch (e) { setErr("কোডে সিনট্যাক্স ত্রুটি থাকতে পারে: " + (e instanceof Error ? e.message.slice(0, 120) : "")); }
    setBusy(false);
  };
  return (
    <div className="space-y-4">
      <textarea className="input font-mono" rows={8} value={t} onChange={(e) => setT(e.target.value)} placeholder="আপনার নিজের JavaScript কোড…" />
      <Field label="লেভেল"><Select value={lvl} onChange={setLvl} options={["হালকা", "মাঝারি", "শক্ত (বড় ও ধীর)"]} /></Field>
      <button className="btn" disabled={!t || busy} onClick={go}>{busy ? "প্রসেস…" : "Obfuscate"}</button>
      {err && <Err>{err}</Err>}{out && <Output label="আউটপুট" value={out} rows={10} />}
      <p className="text-xs text-muted">নিজের কোড সুরক্ষার জন্য। এটি সম্পূর্ণ নিরাপত্তা নয়, শুধু পড়া কঠিন করে।</p>
    </div>
  );
}
function Deobf() {
  const [t, setT] = useState("");
  const out = (() => {
    if (!t.trim()) return "";
    let s = t.replace(/\\x([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\([0-7]{3})/g, (_, o) => String.fromCharCode(parseInt(o, 8)));
    s = s.replace(/;(?=[^\n])/g, ";\n").replace(/\{/g, "{\n").replace(/\}/g, "\n}\n");
    let ind = 0;
    return s.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { if (l.startsWith("}")) ind = Math.max(0, ind - 1); const x = "  ".repeat(ind) + l; if (l.endsWith("{")) ind++; return x; }).join("\n");
  })();
  const hints = [/eval\s*\(/.test(t) && "eval() আছে, ভেতরের কোড রান হয়ে যায়", /document\.cookie/.test(t) && "cookie অ্যাক্সেস করছে", /atob\s*\(/.test(t) && "Base64 ডিকোড করছে", /(fetch|XMLHttpRequest)/.test(t) && "নেটওয়ার্ক রিকোয়েস্ট করছে", /String\.fromCharCode/.test(t) && "অক্ষর কোড থেকে স্ট্রিং বানাচ্ছে"].filter(Boolean) as string[];
  return (
    <div className="space-y-4">
      <textarea className="input font-mono" rows={8} value={t} onChange={(e) => setT(e.target.value)} placeholder="সন্দেহজনক/obfuscated JS পেস্ট করুন (এটি রান হবে না, শুধু টেক্সট হিসেবে সাজানো হয়)" />
      {hints.length > 0 && <div className="rounded-xl border border-amber-600/60 bg-amber-900/15 p-3 text-sm"><p className="mb-1 font-semibold">⚠️ সতর্কতা সংকেত</p><ul className="list-disc pl-5">{hints.map((h) => <li key={h}>{h}</li>)}</ul></div>}
      <Output label="পরিষ্কার করা কোড" value={out} rows={10} />
      <p className="text-xs text-muted">কোড কখনো এক্সিকিউট হয় না। \x / \u escape খুলে ও ফরম্যাট করে। জটিল packer এর জন্য সীমিত।</p>
    </div>
  );
}

/* ================= Profile Card Maker ================= */
function Profile() {
  const cv = useRef<HTMLCanvasElement>(null); const [photo, setPhoto] = useState<HTMLImageElement | null>(null); const [border, setBorder] = useState<HTMLImageElement | null>(null);
  const [x, setX] = useState(0); const [y, setY] = useState(0); const [zoom, setZoom] = useState(100); const [name, setName] = useState("");
  useEffect(() => { const i = new Image(); i.onload = () => setBorder(i); i.src = "/bct-border.png"; try { const s = localStorage.getItem("bct-border"); if (s) { const j = new Image(); j.onload = () => setBorder(j); j.src = s; } } catch {} }, []);
  useEffect(() => {
    const c = cv.current; if (!c) return; const g = c.getContext("2d")!; c.width = c.height = 1080;
    g.fillStyle = "#050000"; g.fillRect(0, 0, 1080, 1080);
    if (photo) { const base = Math.max(1080 / photo.width, 1080 / photo.height) * (zoom / 100); const w = photo.width * base, h = photo.height * base; g.drawImage(photo, (1080 - w) / 2 + x * 5, (1080 - h) / 2 + y * 5, w, h); }
    if (border) g.drawImage(border, 0, 0, 1080, 1080);
    else { g.strokeStyle = "#dc2626"; g.lineWidth = 36; g.strokeRect(18, 18, 1044, 1044); g.fillStyle = "#dc2626"; g.fillRect(0, 960, 1080, 120); g.fillStyle = "#fff"; g.font = "bold 56px sans-serif"; g.textAlign = "center"; g.fillText("BANGLADESH CYBER TRIBE", 540, 1035); }
    if (name) { g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(0, 880, 1080, 90); g.fillStyle = "#fff"; g.font = "bold 52px sans-serif"; g.textAlign = "center"; g.fillText(name.slice(0, 32), 540, 944); }
  }, [photo, border, x, y, zoom, name]);
  const load = (f: File | undefined, cb: (i: HTMLImageElement, url: string) => void) => { if (!f) return; const r = new FileReader(); r.onload = () => { const i = new Image(); i.onload = () => cb(i, String(r.result)); i.src = String(r.result); }; r.readAsDataURL(f); };
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="১. আপনার ছবি"><input type="file" accept="image/*" className="input" onChange={(e) => load(e.target.files?.[0], (i) => setPhoto(i))} /></Field>
        <Field label="নাম (ঐচ্ছিক)"><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={32} /></Field>
      </div>
      <canvas ref={cv} className="mx-auto aspect-square w-full max-w-md rounded-xl border border-line bg-black" />
      <div className="grid gap-3 sm:grid-cols-3">
        {([["↔ X", x, setX, -100, 100], ["↕ Y", y, setY, -100, 100], ["🔍 জুম %", zoom, setZoom, 100, 300]] as const).map(([l, v, set, mn, mx]) => (
          <Field key={l} label={`${l}: ${v}`}><input type="range" min={mn} max={mx} value={v} onChange={(e) => set(+e.target.value)} className="w-full accent-red-600" /></Field>))}
      </div>
      <button className="btn w-full" disabled={!photo} onClick={() => cv.current?.toBlob((b) => b && download("bct-profile.png", b), "image/png")}>⬇ ডাউনলোড (১০৮০×১০৮০ PNG)</button>
      <details className="card p-3 text-sm"><summary className="cursor-pointer text-muted">অফিসিয়াল BCT বর্ডার PNG আপলোড (একবার)</summary>
        <input type="file" accept="image/png" className="input mt-2" onChange={(e) => load(e.target.files?.[0], (i, url) => { setBorder(i); try { localStorage.setItem("bct-border", url); } catch {} })} />
        <p className="mt-2 text-xs text-muted">ডেভেলপার: বর্ডার ফাইলটি <code>public/bct-border.png</code> নামে রাখলে সবার জন্য অটো লোড হবে।</p></details>
      <p className="text-xs text-muted">ছবি আপনার ব্রাউজারেই প্রসেস হয়।</p>
    </div>
  );
}

export default function ExtraTools({ slug }: { slug: string }) {
  switch (slug) {
    case "temp-mail": return <TempMail />;
    case "random-address": return <RandomAddress />;
    case "threat-report": return <ThreatReport />;
    case "website-speed": return <Speed />;
    case "js-obfuscator": return <Obf />;
    case "js-deobfuscator": return <Deobf />;
    default: return <Profile />;
  }
}
