import { NextResponse } from "next/server";
import { clientIp, rateLimit, safePublicUrl } from "@/lib/server";

export async function GET(req: Request) {
  if (!rateLimit(`status:${clientIp(req)}`, 15)) return NextResponse.json({ error: "অনেক বেশি রিকোয়েস্ট" }, { status: 429 });
  const u = await safePublicUrl(new URL(req.url).searchParams.get("url") || "");
  if (!u) return NextResponse.json({ error: "সঠিক পাবলিক URL দিন" }, { status: 400 });
  const t0 = Date.now();
  try {
    const r = await fetch(u.href, { method: "GET", redirect: "manual", signal: AbortSignal.timeout(8000), headers: { "User-Agent": "TeamBCT-StatusChecker/1.0" } });
    return NextResponse.json({ url: u.href, status: r.status, ok: r.status < 400, ms: Date.now() - t0, server: r.headers.get("server"), location: r.headers.get("location") });
  } catch { return NextResponse.json({ url: u.href, status: 0, ok: false, ms: Date.now() - t0 }); }
}
