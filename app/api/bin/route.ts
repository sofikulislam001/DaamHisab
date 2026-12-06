import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/server";

export async function GET(req: Request) {
  if (!rateLimit(`bin:${clientIp(req)}`, 20)) return NextResponse.json({ error: "অনেক বেশি রিকোয়েস্ট" }, { status: 429 });
  const bin = new URL(req.url).searchParams.get("bin") || "";
  if (!/^\d{6,8}$/.test(bin)) return NextResponse.json({ error: "৬-৮ ডিজিটের BIN দিন" }, { status: 400 });
  try {
    const r = await fetch(`https://lookup.binlist.net/${bin}`, { headers: { "Accept-Version": "3" }, cache: "no-store" });
    if (!r.ok) return NextResponse.json({ error: "এই BIN এর তথ্য পাওয়া যায়নি" }, { status: 404 });
    return NextResponse.json(await r.json());
  } catch { return NextResponse.json({ error: "সার্ভিস পাওয়া যাচ্ছে না" }, { status: 502 }); }
}
