import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms & Conditions", alternates: { canonical: "/terms" } };
export default function Terms() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 text-zinc-300">
      <h1 className="h-section">Terms &amp; Conditions</h1>
      <p>এই সাইটের টুলগুলো শিক্ষা, ডেভেলপমেন্ট ও আত্মরক্ষার উদ্দেশ্যে তৈরি।</p>
      <p><strong className="text-white">নিষিদ্ধ ব্যবহার:</strong> অননুমোদিত অ্যাক্সেস, প্রতারণা, ফিশিং, কার্ডিং বা অন্য কারও ক্ষতি করার জন্য এই সাইট ব্যবহার করা যাবে না।</p>
      <p>টুলের ফলাফল “যেমন আছে” ভিত্তিতে দেওয়া হয়। এর ভিত্তিতে নেওয়া সিদ্ধান্তের দায় ব্যবহারকারীর।</p>
    </article>
  );
}
