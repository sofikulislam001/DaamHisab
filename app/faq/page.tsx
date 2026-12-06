import type { Metadata } from "next";
import { faqs } from "@/lib/site";
export const metadata: Metadata = { title: "প্রশ্নোত্তর (FAQ)", description: "Team BCT ও এর টুল সম্পর্কে সাধারণ প্রশ্নের উত্তর।", alternates: { canonical: "/faq" } };
export default function FAQ() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <div className="mx-auto max-w-3xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1 className="h-section mb-6">প্রশ্নোত্তর</h1>
      <div className="space-y-3">{faqs.map(([q, a]) => (
        <details key={q} className="card group p-4"><summary className="cursor-pointer list-none font-medium marker:hidden">
          <span className="mr-2 text-brand">Q:</span>{q}</summary><p className="mt-3 text-sm text-zinc-400">{a}</p></details>))}</div>
    </div>
  );
}
