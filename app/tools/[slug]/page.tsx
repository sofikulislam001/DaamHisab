import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bySlug, tools } from "@/lib/tools";
import ToolRunner from "@/components/tools/ToolRunner";
import { ToolCard } from "@/components/ToolsExplorer";

export function generateStaticParams() { return tools.map((t) => ({ slug: t.slug })); }

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = bySlug(params.slug);
  if (!t) return {};
  return {
    title: `${t.name} — ফ্রি অনলাইন`, description: t.description,
    alternates: { canonical: `/tools/${t.slug}` },
    openGraph: { title: t.name, description: t.description }
  };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const t = bySlug(params.slug);
  if (!t) notFound();
  const related = tools.filter((x) => x.category === t.category && x.slug !== t.slug).slice(0, 3);
  const ld = { "@context": "https://schema.org", "@type": "WebApplication", name: t.name, description: t.description,
    applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return (
    <div className="mx-auto max-w-3xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Link href="/tools" className="text-sm text-muted hover:text-brand">← সব টুলস</Link>
      <div className="mt-3 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-black text-2xl">{t.icon}</span>
        <div><h1 className="text-2xl font-bold sm:text-3xl">{t.name}</h1><p className="text-sm text-muted">{t.description}</p></div>
      </div>
      <div className="card mt-6 p-4 sm:p-6"><ToolRunner slug={t.slug} /></div>
      {related.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-3 font-semibold">আরও {t.category} টুল</h2>
          <div className="grid gap-3 sm:grid-cols-3">{related.map((r) => <ToolCard key={r.slug} {...r} />)}</div>
        </div>
      )}
    </div>
  );
}
