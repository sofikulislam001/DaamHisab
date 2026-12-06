import type { Metadata } from "next";
import { services, SITE } from "@/lib/site";
export const metadata: Metadata = { title: "আমাদের সার্ভিস", description: "অ্যাকাউন্ট রিকভারি, কনটেন্ট রিমুভাল, ভেরিফিকেশন ও ওয়েব ডেভেলপমেন্ট সহায়তা।", alternates: { canonical: "/services" } };
export default function Services() {
  return (
    <div>
      <h1 className="h-section">আমাদের সার্ভিস</h1>
      <p className="mb-8 mt-2 max-w-2xl text-muted">নৈতিক ও যাচাইকৃত কাজ। অর্ডার করতে চ্যাটে যোগাযোগ করুন, আমরা দাম নিশ্চিত করে শুরু করি।</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <div key={s.title} className="card card-hover flex flex-col p-5">
            <span className="text-3xl">{s.icon}</span><h2 className="mt-3 font-semibold">{s.title}</h2>
            <p className="mt-1 flex-1 text-sm text-muted">{s.text}</p>
            <a className="btn mt-4" href={SITE.contact} target="_blank" rel="noopener noreferrer">যোগাযোগ করুন</a>
          </div>))}
      </div>
    </div>
  );
}
