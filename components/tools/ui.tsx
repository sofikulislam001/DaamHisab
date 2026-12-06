"use client";
import { useState } from "react";

export function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" className="btn-ghost !px-3 !py-1.5 text-xs" disabled={!text}
      onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1200); } catch {} }}>
      {ok ? "✓ কপি হয়েছে" : "কপি"}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="label">{label}</label>{children}</div>;
}

export function Output({ label = "ফলাফল", value, rows = 8 }: { label?: string; value: string; rows?: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between"><span className="label !mb-0">{label}</span><CopyBtn text={value} /></div>
      <textarea readOnly className="input font-mono" rows={rows} value={value} />
    </div>
  );
}

export function Err({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-brand/50 bg-brand/10 p-3 text-sm text-red-300">⚠️ {children}</p>;
}

export function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>;
}

export function download(name: string, data: string | Blob, type = "text/plain") {
  const blob = typeof data === "string" ? new Blob([data], { type }) : data;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
