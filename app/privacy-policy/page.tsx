import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy-policy" } };
export default function Privacy() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 text-zinc-300">
      <h1 className="h-section">Privacy Policy</h1>
      <p>আপনার গোপনীয়তা আমাদের কাছে গুরুত্বপূর্ণ। বেশিরভাগ টুল আপনার ব্রাউজারেই কাজ করে এবং আপনার ইনপুট আমাদের সার্ভারে পাঠানো হয় না।</p>
      <h2 className="text-lg font-semibold text-white">সার্ভারে যে ডেটা যায়</h2>
      <p>শুধু স্ক্যাম রিপোর্ট ফর্ম, লিংক স্ক্যানার, BIN ও IP/DNS সংক্রান্ত টুলে প্রয়োজনীয় ইনপুট সংশ্লিষ্ট সার্ভিসে পাঠানো হয়। আমরা এই ডেটা বিক্রি বা তৃতীয় পক্ষকে শেয়ার করি না।</p>
      <h2 className="text-lg font-semibold text-white">কুকি ও বিজ্ঞাপন</h2>
      <p>সাইট ফ্রি রাখতে ভবিষ্যতে বিজ্ঞাপন বা অ্যানালিটিক্স যুক্ত হতে পারে। তখন এই পলিসি হালনাগাদ করা হবে।</p>
      <h2 className="text-lg font-semibold text-white">যোগাযোগ</h2>
      <p>প্রশ্ন থাকলে আমাদের ফেসবুক পেজে যোগাযোগ করুন।</p>
    </article>
  );
}
