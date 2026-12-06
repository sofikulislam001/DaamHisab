import type { Metadata } from "next";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { title: "আমাদের সম্পর্কে", description: "Bangladesh Cyber Tribe (Team BCT) এর লক্ষ্য, ভিশন ও যাত্রা।", alternates: { canonical: "/about" } };
const timeline = [["2024", "১১ জন, একটি লক্ষ্য", "জাতীয় সংকটকালে ১১ জন সদস্য ডিজিটাল সার্বভৌমত্ব রক্ষায় একত্র হয়ে Bangladesh Cyber Tribe গড়ে তোলে।"],
  ["2025", "ন্যায়ের পক্ষে", "অনলাইনের বাইরেও আমরা ন্যায়বিচারের দাবিতে কণ্ঠ তুলেছি।"],
  ["2026", "আরও শক্তিশালী", "৭০০+ প্রশিক্ষিত সদস্য এবং নিজস্ব আইটি শাখা NexFly IT নিয়ে আমরা আরও বিস্তৃত।"]];
const focus = [["Cyber & Social Media Security", 95], ["OSINT & Crime Analysis", 88], ["Justice & Public Awareness", 92], ["Humanitarian & Social Work", 85], ["Training & Skill Building", 90]] as const;
export default function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <header><h1 className="h-section">{SITE.full}</h1>
        <p className="mt-3 text-zinc-400">২০২৪ সাল থেকে সক্রিয়। সাধারণ মানুষকে ডিজিটাল ডিফেন্ডার হিসেবে গড়ে তোলা এবং সাইবার ক্ষতির জবাব দ্রুত ও প্রমাণসহ দেওয়াই আমাদের মিশন।</p></header>
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card p-5"><h2 className="font-semibold text-brand">ভিশন</h2><p className="mt-2 text-sm text-zinc-300">এমন একটি বাংলাদেশ, যেখানে কেউ অনলাইনে প্রতারিত, হয়রানি বা স্তব্ধ হয় না এবং প্রতিটি ঘর, ব্যবসা ও প্রতিষ্ঠান সুরক্ষিত।</p></div>
        <div className="card p-5"><h2 className="font-semibold text-brand">মিশন</h2><p className="mt-2 text-sm text-zinc-300">সাধারণ মানুষকে ডিজিটাল ডিফেন্ডার করে তোলা এবং সত্যের পাশে দাঁড়ানো।</p></div>
      </section>
      <section><h2 className="h-section mb-5">আমাদের যাত্রা</h2>
        <ol className="space-y-4 border-l border-brand/40 pl-5">
          {timeline.map(([y, t, d]) => (<li key={y}><span className="text-sm font-bold text-brand">{y}</span><h3 className="font-semibold">{t}</h3><p className="text-sm text-muted">{d}</p></li>))}
        </ol></section>
      <section><h2 className="h-section mb-5">কোথায় শক্তি দিই</h2>
        <div className="space-y-4">{focus.map(([n, v]) => (
          <div key={n}><div className="mb-1 flex justify-between text-sm"><span>{n}</span><span className="text-muted">{v}%</span></div>
            <div className="h-2 rounded-full bg-line"><div className="h-2 rounded-full bg-brand" style={{ width: `${v}%` }} /></div></div>))}</div></section>
    </div>
  );
}
