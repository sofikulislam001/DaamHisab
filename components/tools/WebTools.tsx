"use client";
import { useEffect, useState } from "react";
import { Err, Field, Output, Select } from "./ui";

function Password() {
  const [len, setLen] = useState(16);
  const [o, setO] = useState({ lower: true, upper: true, digits: true, symbols: true });
  const [pw, setPw] = useState("");
  const gen = () => {
    const sets = { lower: "abcdefghijkmnopqrstuvwxyz", upper: "ABCDEFGHJKLMNPQRSTUVWXYZ", digits: "23456789", symbols: "!@#$%^&*()-_=+[]{};:,.?" };
    const pools = (Object.keys(o) as (keyof typeof o)[]).filter((k) => o[k]).map((k) => sets[k]);
    if (!pools.length) return setPw("");
    const all = pools.join(""), r = new Uint32Array(len + pools.length);
    crypto.getRandomValues(r);
    const pick = (s: string, x: number) => s[x % s.length];
    const chars = pools.map((p, i) => pick(p, r[i])); // প্রতিটি ধরন থেকে অন্তত একটি
    for (let i = 0; i < len - pools.length; i++) chars.push(pick(all, r[pools.length + i]));
    for (let i = chars.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
    setPw(chars.join(""));
  };
  useEffect(gen, [len, o]); // eslint-disable-line react-hooks/exhaustive-deps
  const bits = Math.round(len * Math.log2(Object.values(o).filter(Boolean).length * 20 || 1));
  return (
    <div className="space-y-4">
      <Output label="পাসওয়ার্ড" value={pw} rows={2} />
      <Field label={`দৈর্ঘ্য: ${len}`}><input type="range" min={6} max={64} value={len} onChange={(e) => setLen(+e.target.value)} className="w-full accent-red-600" /></Field>
      <div className="flex flex-wrap gap-4">{(Object.keys(o) as (keyof typeof o)[]).map((k) => (
        <label key={k} className="flex items-center gap-2 text-sm capitalize"><input type="checkbox" className="accent-red-600" checked={o[k]} onChange={(e) => setO({ ...o, [k]: e.target.checked })} />{k}</label>))}</div>
      <p className="text-xs text-muted">আনুমানিক শক্তি: ~{bits} বিট · crypto.getRandomValues দিয়ে তৈরি, কোথাও পাঠানো হয় না।</p>
      <button className="btn" onClick={gen}>নতুন পাসওয়ার্ড</button>
    </div>
  );
}

function IpLocator() {
  const [ip, setIp] = useState(""); const [data, setData] = useState<Record<string, any> | null>(null);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async (q = ip) => {
    setBusy(true); setErr(""); setData(null);
    try { const j = await (await fetch(`https://ipwho.is/${encodeURIComponent(q.trim())}`)).json(); j.success === false ? setErr(j.message || "পাওয়া যায়নি") : setData(j); }
    catch { setErr("নেটওয়ার্ক সমস্যা"); }
    setBusy(false);
  };
  useEffect(() => { go(""); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = data ? [["IP", data.ip], ["দেশ", `${data.country} ${data.flag?.emoji ?? ""}`], ["অঞ্চল / শহর", `${data.region}, ${data.city}`], ["ISP", data.connection?.isp],
    ["ASN", data.connection?.asn], ["সময় অঞ্চল", data.timezone?.id], ["স্থানাঙ্ক", `${data.latitude}, ${data.longitude}`]] : [];
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><input className="input" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="খালি রাখলে আপনার IP · অথবা 8.8.8.8" />
        <button className="btn" disabled={busy} onClick={() => go()}>{busy ? "…" : "খুঁজুন"}</button></div>
      {err && <Err>{err}</Err>}
      {rows.map(([k, v]) => <div key={k} className="card flex justify-between gap-3 p-3 text-sm"><span className="text-muted">{k}</span><span className="break-all text-right">{String(v)}</span></div>)}
      <p className="text-xs text-muted">অবস্থান আনুমানিক, সঠিক ঠিকানা নয়। ডেটা: ipwho.is</p>
    </div>
  );
}

function Bin() {
  const [bin, setBin] = useState(""); const [d, setD] = useState<Record<string, any> | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setErr(""); setD(null);
    const r = await fetch(`/api/bin?bin=${bin.replace(/\D/g, "").slice(0, 8)}`); const j = await r.json().catch(() => ({}));
    r.ok ? setD(j) : setErr(j.error || "ব্যর্থ"); setBusy(false);
  };
  const rows = d ? [["স্কিম", d.scheme], ["ধরন", d.type], ["ব্র্যান্ড", d.brand], ["ব্যাংক", d.bank?.name], ["দেশ", `${d.country?.name ?? ""} ${d.country?.emoji ?? ""}`], ["প্রিপেইড", d.prepaid == null ? "—" : d.prepaid ? "হ্যাঁ" : "না"]] : [];
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><input className="input font-mono" inputMode="numeric" maxLength={8} value={bin} onChange={(e) => setBin(e.target.value)} placeholder="প্রথম ৬-৮ ডিজিট" />
        <button className="btn" disabled={busy || bin.replace(/\D/g, "").length < 6} onClick={go}>{busy ? "…" : "চেক"}</button></div>
      {err && <Err>{err}</Err>}
      {rows.map(([k, v]) => <div key={k} className="card flex justify-between p-3 text-sm"><span className="text-muted">{k}</span><span>{v || "—"}</span></div>)}
      <p className="text-xs text-muted">শুধু BIN (কার্ডের প্রথম অংশ) লিখুন। পূর্ণ কার্ড নম্বর, CVV বা মেয়াদ কখনো দেবেন না।</p>
    </div>
  );
}

function SiteStatus() {
  const [u, setU] = useState(""); const [r, setR] = useState<Record<string, any> | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const go = async () => {
    setBusy(true); setErr(""); setR(null);
    const res = await fetch(`/api/status?url=${encodeURIComponent(u)}`); const j = await res.json().catch(() => ({}));
    res.ok ? setR(j) : setErr(j.error || "ব্যর্থ"); setBusy(false);
  };
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><input className="input" value={u} onChange={(e) => setU(e.target.value)} placeholder="example.com" onKeyDown={(e) => e.key === "Enter" && u && go()} />
        <button className="btn" disabled={busy || !u} onClick={go}>{busy ? "…" : "চেক"}</button></div>
      {err && <Err>{err}</Err>}
      {r && <div className={`rounded-xl border p-4 ${r.ok ? "border-green-700/60 bg-green-900/15" : "border-brand bg-brand/10"}`}>
        <p className="text-lg font-bold">{r.ok ? "🟢 সাইট চালু আছে" : r.status ? `🟠 স্ট্যাটাস ${r.status}` : "🔴 পৌঁছানো যায়নি"}</p>
        <p className="break-all text-sm text-muted">{r.url}</p>
        <p className="mt-2 text-sm">HTTP: {r.status || "—"} · সময়: {r.ms}ms {r.server && `· সার্ভার: ${r.server}`}</p>
        {r.location && <p className="break-all text-sm text-muted">Redirect → {r.location}</p>}</div>}
    </div>
  );
}

function Dns() {
  const [d, setD] = useState(""); const [type, setType] = useState("A"); const [rows, setRows] = useState<string[] | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setErr(""); setRows(null);
    try {
      const j = await (await fetch(`https://dns.google/resolve?name=${encodeURIComponent(d.trim())}&type=${type}`)).json();
      j.Answer ? setRows(j.Answer.map((a: { data: string; TTL: number }) => `${a.data}  (TTL ${a.TTL})`)) : setErr("কোনো রেকর্ড পাওয়া যায়নি");
    } catch { setErr("নেটওয়ার্ক সমস্যা"); }
    setBusy(false);
  };
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-[1fr_8rem_auto]">
        <input className="input" value={d} onChange={(e) => setD(e.target.value)} placeholder="example.com" />
        <Select value={type} onChange={setType} options={["A", "AAAA", "MX", "NS", "TXT", "CNAME"]} />
        <button className="btn" disabled={busy || !d} onClick={go}>{busy ? "…" : "লুকআপ"}</button></div>
      {err && <Err>{err}</Err>}
      {rows && <Output label={`${type} রেকর্ড`} value={rows.join("\n")} rows={Math.min(10, rows.length + 1)} />}
    </div>
  );
}

export default function WebTools({ slug }: { slug: string }) {
  return slug === "password-generator" ? <Password /> : slug === "ip-locator" ? <IpLocator /> : slug === "bin-checker" ? <Bin /> : slug === "website-status" ? <SiteStatus /> : <Dns />;
}
