"use client";
import { useState } from "react";

export default function ReportForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json().catch(() => ({}));
    if (j.ok) { setState("done"); (e.target as HTMLFormElement).reset(); }
    else { setState("error"); setMsg(j.error || "কিছু ভুল হয়েছে"); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label" htmlFor="type">রিপোর্টের ধরন</label>
        <select id="type" name="type" className="input" required defaultValue="">
          <option value="" disabled>বেছে নিন</option>
          {["স্ক্যাম / প্রতারণা", "ফিশিং লিংক", "জুয়া সাইট", "অশ্লীল কনটেন্ট", "ভুয়া পেজ/প্রোফাইল", "অন্যান্য"].map((o) => <option key={o}>{o}</option>)}
        </select></div>
      <div><label className="label" htmlFor="target">লিংক / প্রোফাইল / নম্বর</label>
        <input id="target" name="target" className="input" required maxLength={300} placeholder="https://…" /></div>
      <div><label className="label" htmlFor="details">বিস্তারিত</label>
        <textarea id="details" name="details" className="input min-h-[140px]" required minLength={10} maxLength={1500} placeholder="কী ঘটেছে, কীভাবে প্রতারিত হয়েছেন…" /></div>
      <div><label className="label" htmlFor="contact">আপনার যোগাযোগ (ঐচ্ছিক)</label>
        <input id="contact" name="contact" className="input" maxLength={120} placeholder="ফোন বা ফেসবুক লিংক" /></div>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button className="btn w-full" disabled={state === "sending"}>{state === "sending" ? "পাঠানো হচ্ছে…" : "রিপোর্ট পাঠান"}</button>
      {state === "done" && <p className="rounded-xl border border-green-700/50 bg-green-900/20 p-3 text-sm text-green-300">✅ রিপোর্ট পাঠানো হয়েছে। ধন্যবাদ।</p>}
      {state === "error" && <p className="rounded-xl border border-brand/50 bg-brand/10 p-3 text-sm text-red-300">⚠️ {msg}</p>}
    </form>
  );
}
