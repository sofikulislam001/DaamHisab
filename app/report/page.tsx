import type { Metadata } from "next";
import ReportForm from "@/components/ReportForm";
export const metadata: Metadata = { title: "স্ক্যাম রিপোর্ট করুন", description: "স্ক্যাম, ফিশিং বা ক্ষতিকর কনটেন্ট Team BCT কে জানান।", alternates: { canonical: "/report" } };
export default function Report() {
  return (<div className="mx-auto max-w-2xl"><h1 className="h-section">স্ক্যাম রিপোর্ট</h1>
    <p className="mb-6 mt-2 text-muted">যত বেশি তথ্য ও প্রমাণ দেবেন, ব্যবস্থা নেওয়া তত সহজ হবে।</p><div className="card p-5 sm:p-6"><ReportForm /></div></div>);
}
