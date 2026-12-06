import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.full} | ${SITE.name} — ফ্রি অনলাইন টুলস`, template: `%s | ${SITE.name}` },
  description:
    "Team BCT এর ৫০+ ফ্রি অনলাইন টুলস: কনভার্টার, JSON, টেক্সট, ক্যালকুলেটর ও সিকিউরিটি টুল। সব কিছু ব্রাউজারেই, ফ্রি।",
  openGraph: {
    type: "website", siteName: SITE.name, locale: "bn_BD",
    title: `${SITE.full} | ${SITE.name}`,
    description: "ফ্রি অনলাইন টুলস, সাইবার সিকিউরিটি ট্রেনিং ও সার্ভিস।",
    images: ["/logo.png"]
  },
  alternates: { canonical: "/" },
  icons: { icon: "/logo.png" }
};

export const viewport: Viewport = { themeColor: "#050000", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-12">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
