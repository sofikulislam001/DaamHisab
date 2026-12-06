import type { Metadata } from "next";
import LinkScanner from "@/components/LinkScanner";
export const metadata: Metadata = { title: "লিংক স্ক্যানার", description: "সন্দেহজনক লিংক VirusTotal দিয়ে স্ক্যান করে ফিশিং বা ম্যালওয়্যার ধরুন।", alternates: { canonical: "/scan" } };
export default function Scan() {
  return (<div className="mx-auto max-w-2xl"><h1 className="h-section">লিংক স্ক্যানার</h1>
    <p className="mb-6 mt-2 text-muted">ক্লিক করার আগে লিংক যাচাই করুন। ৭০+ সিকিউরিটি ইঞ্জিন দিয়ে স্ক্যান হয়।</p><div className="card p-5 sm:p-6"><LinkScanner /></div></div>);
}
