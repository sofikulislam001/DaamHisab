import Link from "next/link";
import { tools } from "@/lib/tools";
import { SITE } from "@/lib/site";
import { ToolCard } from "@/components/ToolsExplorer";

const stats = [["700+", "ট্রেইনড স্পেশালিস্ট"], ["50+", "ফ্রি টুলস"], ["2024", "থেকে সক্রিয়"], ["100%", "ফ্রি"]];

export default function Home() {
  const popular = tools.filter((t) => t.popular).slice(0, 6);
  return (
    <div className="space-y-16">
      <section className="py-6 text-center sm:py-14">
        <span className="chip chip-on">🛡️ {SITE.full}</span>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          সাইবার জগতে আপনার <span className="text-brand">ডিজিটাল ঢাল</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-zinc-400">
          ৫০+ ফ্রি অনলাইন টুল, সাইবার সিকিউরিটি কোর্স এবং স্ক্যাম রিপোর্টিং — সব এক জায়গায়। কোনো সাইনআপ ছাড়াই, ব্রাউজারেই।
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/tools" className="btn">টুলস দেখুন →</Link>
          <Link href="/scan" className="btn-ghost">লিংক স্ক্যান করুন</Link>
          <Link href="/report" className="btn-ghost">স্ক্যাম রিপোর্ট</Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([n, l]) => (
          <div key={l} className="card p-5 text-center">
            <p className="text-3xl font-extrabold text-brand">{n}</p>
            <p className="mt-1 text-sm text-muted">{l}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="h-section">জনপ্রিয় টুলস</h2>
          <Link href="/tools" className="text-sm text-brand hover:underline">সব দেখুন</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((t) => <ToolCard key={t.slug} {...t} />)}
        </div>
      </section>

      <section className="card grid gap-6 p-6 sm:grid-cols-3 sm:p-8">
        {[["🔒", "গোপনীয়তা আগে", "বেশিরভাগ টুল আপনার ব্রাউজারেই চলে। ডেটা আমাদের সার্ভারে যায় না।"],
          ["⚡", "দ্রুত ও হালকা", "কোনো ঝামেলা নেই, পেজ খুলুন আর কাজ শুরু করুন।"],
          ["🤝", "কমিউনিটি চালিত", "বাংলাদেশের ডিজিটাল ডিফেন্ডারদের তৈরি।"]].map(([i, t, d]) => (
          <div key={t}><p className="text-3xl">{i}</p><h3 className="mt-2 font-semibold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></div>
        ))}
      </section>

      <section className="card border-brand/40 p-8 text-center shadow-glow">
        <h2 className="h-section">স্ক্যাম বা ক্ষতিকর কিছু দেখেছেন?</h2>
        <p className="mx-auto mt-2 max-w-xl text-zinc-400">আমাদের টিমকে জানান। প্রমাণসহ রিপোর্ট করলে আমরা দ্রুত ব্যবস্থা নিই।</p>
        <Link href="/report" className="btn mt-5">রিপোর্ট করুন</Link>
      </section>
    </div>
  );
}
