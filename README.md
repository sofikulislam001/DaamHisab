# Team BCT — নতুন সাইট (Next.js 14 + Tailwind)

## চালানো
```bash
npm install
cp .env.example .env.local   # তারপর ভ্যালুগুলো বসান
npm run dev                  # http://localhost:3000
npm run build && npm start
```

## Vercel এ ডিপ্লয়
1. GitHub এ পুশ করুন → Vercel এ Import।
2. Settings → Environment Variables এ `.env.example` এর সব কী বসান।
3. `teambct.top` ডোমেইন যুক্ত করুন।

## কাঠামো
- `lib/tools.ts` — সব টুলের তালিকা (নতুন টুল যোগ করতে এখানে একটি এন্ট্রি + কম্পোনেন্ট)
- `lib/units.ts` — ১৬টি ইউনিট কনভার্টারের ডেটা (একটি কম্পোনেন্টেই সব চলে)
- `components/tools/*` — টুলের UI, গ্রুপ অনুযায়ী
- `app/api/*` — সিক্রেট লাগে এমন কাজ (রিপোর্ট → Telegram, স্ক্যান → VirusTotal, BIN, স্ট্যাটাস)
- `lib/site.ts` — সার্ভিস, কোর্স, FAQ এর লেখা

## নিরাপত্তা
- Telegram টোকেন ও VirusTotal কী শুধু সার্ভারে (env)। **পুরনো সাইটের টোকেন/কী অবশ্যই revoke করুন।**
- API route এ রেট লিমিট (মেমোরি ভিত্তিক; বেশি ট্রাফিক হলে Upstash/Supabase দিয়ে বদলান)
- স্ট্যাটাস/স্ক্যান টুলে SSRF সুরক্ষা (প্রাইভেট IP ব্লক)
- বাদ দেওয়া হয়েছে: CC Checker, CC Generator, Web Cloner (প্রতারণা/ফিশিং এ অপব্যবহারযোগ্য)

## এখনো যোগ হয়নি (পরের ধাপ)
Temp Mail, Random Address, Threat Reporter, Website Speed Checker, JS Obfuscator/Deobfuscator,
BCT Profile Maker, Osman Hadi Archive, এডমিন প্যানেল (Supabase)।
