import type { Metadata } from "next";
import { courseModules, mentors, SITE } from "@/lib/site";
export const metadata: Metadata = { title: "কোর্স", description: "ফ্রি সোশ্যাল মিডিয়া সিকিউরিটি ও কনটেন্ট রিমুভাল কোর্স।", alternates: { canonical: "/courses" } };
export default function Courses() {
  return (
    <div className="space-y-12">
      <header><span className="chip chip-on">FREE COURSE</span>
        <h1 className="h-section mt-3">Social Media Security &amp; Content Removal</h1>
        <p className="mt-2 max-w-2xl text-muted">ক্ষতিকর কনটেন্ট রিপোর্ট, হ্যাক হওয়া অ্যাকাউন্ট উদ্ধার ও স্ক্যাম ওয়েবসাইট রিমুভ শিখুন। ৬টি মডিউল, মেয়াদ লাইফটাইম।</p>
        <a href={SITE.joinForm} target="_blank" rel="noopener noreferrer" className="btn mt-5">এখনই জয়েন করুন</a></header>
      <section><h2 className="h-section mb-5">৬টি মডিউল</h2>
        <div className="grid gap-3 sm:grid-cols-2">{courseModules.map(([t, d], i) => (
          <div key={t} className="card p-5"><span className="text-xs font-bold text-brand">MODULE {String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-1 font-semibold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></div>))}</div></section>
      <section><h2 className="h-section mb-5">মেন্টরস</h2>
        <div className="grid gap-3 sm:grid-cols-3">{mentors.map((m) => (
          <div key={m.name} className="card p-5 text-center"><p className="font-semibold">{m.name}</p><p className="text-sm text-brand">{m.role}</p><p className="text-xs text-muted">অভিজ্ঞতা: {m.exp}</p></div>))}</div></section>
      <section className="card p-6 text-center"><h2 className="font-semibold">Paid Courses</h2><p className="mt-1 text-sm text-muted">শীঘ্রই আসছে…</p></section>
    </div>
  );
}
