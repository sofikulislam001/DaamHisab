import { NextResponse } from "next/server";
import { clientIp, rateLimit, safePublicUrl } from "@/lib/server";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  if (!rateLimit(`scan:${clientIp(req)}`, 5)) return NextResponse.json({ error: "অনেক বেশি রিকোয়েস্ট" }, { status: 429 });
  const key = process.env.VIRUSTOTAL_API_KEY;
  if (!key) return NextResponse.json({ error: "সার্ভারে VirusTotal কী সেট করা নেই" }, { status: 500 });

  const { url } = await req.json().catch(() => ({ url: "" }));
  const u = await safePublicUrl(String(url || ""));
  if (!u) return NextResponse.json({ error: "সঠিক পাবলিক URL দিন" }, { status: 400 });

  const sub = await fetch("https://www.virustotal.com/api/v3/urls", {
    method: "POST", headers: { "x-apikey": key, "Content-Type": "application/x-www-form-urlencoded" },
    body: "url=" + encodeURIComponent(u.href)
  });
  if (!sub.ok) return NextResponse.json({ error: "VirusTotal সাড়া দেয়নি" }, { status: 502 });
  const id = (await sub.json()).data?.id as string;

  for (let i = 0; i < 6; i++) {
    await new Promise((r) => setTimeout(r, 2500));
    const r = await fetch(`https://www.virustotal.com/api/v3/analyses/${id}`, { headers: { "x-apikey": key } });
    if (!r.ok) continue;
    const a = (await r.json()).data?.attributes;
    if (a?.status === "completed") return NextResponse.json({ url: u.href, stats: a.stats });
  }
  return NextResponse.json({ error: "স্ক্যান শেষ হয়নি, আবার চেষ্টা করুন" }, { status: 504 });
}
