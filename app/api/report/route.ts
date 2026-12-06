import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/server";

export const runtime = "nodejs";
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export async function POST(req: Request) {
  if (!rateLimit(`report:${clientIp(req)}`, 3, 10 * 60_000))
    return NextResponse.json({ ok: false, error: "অনেক বেশি রিকোয়েস্ট। কিছুক্ষণ পর চেষ্টা করুন।" }, { status: 429 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, error: "ভুল ডেটা" }, { status: 400 });
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: বট ধরা

  const type = clip(body.type, 60), target = clip(body.target, 300), details = clip(body.details, 1500), contact = clip(body.contact, 120);
  if (!type || !target || details.length < 10)
    return NextResponse.json({ ok: false, error: "সব তথ্য ঠিকভাবে দিন।" }, { status: 400 });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chats = (process.env.TELEGRAM_CHAT_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!token || !chats.length)
    return NextResponse.json({ ok: false, error: "সার্ভার কনফিগার করা নেই।" }, { status: 500 });

  const text = `🚨 <b>New Scam Report</b>\n<b>Type:</b> ${esc(type)}\n<b>Target:</b> ${esc(target)}\n<b>Contact:</b> ${esc(contact || "—")}\n\n${esc(details)}`;
  const results = await Promise.all(chats.map((id) =>
    fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: id, text, parse_mode: "HTML", disable_web_page_preview: true })
    }).then((r) => r.ok).catch(() => false)));

  return results.some(Boolean)
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ ok: false, error: "পাঠানো যায়নি, পরে চেষ্টা করুন।" }, { status: 502 });
}
