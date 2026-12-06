"use client";
import { useState } from "react";

type Stats = { malicious: number; suspicious: number; harmless: number; undetected: number };

export default function LinkScanner() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<{ url: string; stats: Stats } | null>(null);

  async function scan() {
    setBusy(true); setErr(""); setRes(null);
    try {
      const r = await fetch("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const j = await r.json();
      if (!r.ok) setErr(j.error || "ব্যর্থ"); else setRes(j);
    } catch { setErr("নেটওয়ার্ক সমস্যা"); }
    setBusy(false);
  }

  const bad = res ? res.stats.malicious + res.stats.suspicious : 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" />
        <button className="btn sm:w-40" onClick={scan} disabled={busy || !url.trim()}>{busy ? "স্ক্যান হচ্ছে…" : "স্ক্যান করুন"}</button>
      </div>
      {busy && <p className="text-sm text-muted">১০-১৫ সেকেন্ড সময় লাগতে পারে…</p>}
      {err && <p className="rounded-xl border border-brand/50 bg-brand/10 p-3 text-sm text-red-300">⚠️ {err}</p>}
      {res && (
        <div className={`rounded-xl border p-4 ${bad ? "border-brand bg-brand/10" : "border-green-700/60 bg-green-900/15"}`}>
          <p className="text-lg font-bold">{bad ? "⚠️ ঝুঁকিপূর্ণ হতে পারে" : "✅ কোনো হুমকি পাওয়া যায়নি"}</p>
          <p className="break-all text-xs text-muted">{res.url}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm sm:grid-cols-4">
            {([["Malicious", res.stats.malicious], ["Suspicious", res.stats.suspicious], ["Harmless", res.stats.harmless], ["Undetected", res.stats.undetected]] as const).map(([l, v]) => (
              <div key={l} className="rounded-lg bg-black/50 p-2"><p className="text-xl font-bold">{v}</p><p className="text-xs text-muted">{l}</p></div>))}
          </div>
        </div>)}
    </div>
  );
}
