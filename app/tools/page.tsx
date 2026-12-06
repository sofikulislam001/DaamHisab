import type { Metadata } from "next";
import ToolsExplorer from "@/components/ToolsExplorer";
export const metadata: Metadata = {
  title: "সব ফ্রি অনলাইন টুলস",
  description: "কনভার্টার, JSON, টেক্সট, এনকোডার, ক্যালকুলেটর ও সিকিউরিটি টুল। সব ফ্রি।",
  alternates: { canonical: "/tools" }
};
export default function ToolsPage() {
  return (
    <div>
      <h1 className="h-section">সব টুলস</h1>
      <p className="mb-6 mt-2 text-muted">খুঁজুন বা ক্যাটাগরি বেছে নিন।</p>
      <ToolsExplorer />
    </div>
  );
}
