"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { categories, tools, type Category } from "@/lib/tools";

export function ToolCard({ slug, name, description, icon }: { slug: string; name: string; description: string; icon: string }) {
  return (
    <Link href={`/tools/${slug}`} className="card card-hover block p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-black text-xl">{icon}</span>
        <div>
          <h3 className="font-semibold leading-snug">{name}</h3>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
      </div>
    </Link>
  );
}

export default function ToolsExplorer() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "All">("All");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return tools.filter(
      (t) => (cat === "All" || t.category === cat) &&
        (!s || t.name.toLowerCase().includes(s) || t.description.toLowerCase().includes(s))
    );
  }, [q, cat]);

  return (
    <div>
      <input className="input" placeholder="টুল খুঁজুন… (যেমন: json, qr, password)" value={q}
        onChange={(e) => setQ(e.target.value)} aria-label="Search tools" />
      <div className="mt-4 flex flex-wrap gap-2">
        {(["All", ...categories] as const).map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`chip ${cat === c ? "chip-on" : ""}`}>{c}</button>
        ))}
      </div>
      <p className="mt-5 text-sm text-muted">{list.length}টি টুল</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => <ToolCard key={t.slug} {...t} />)}
      </div>
      {list.length === 0 && <p className="card mt-4 p-6 text-center text-muted">কোনো টুল পাওয়া যায়নি। অন্য শব্দে খুঁজুন।</p>}
    </div>
  );
}
