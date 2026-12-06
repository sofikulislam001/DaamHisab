"use client";
import dynamic from "next/dynamic";

const Loading = () => <p className="text-sm text-muted">লোড হচ্ছে…</p>;
const Converters = dynamic(() => import("./Converters"), { loading: Loading });
const TextTools = dynamic(() => import("./TextTools"), { loading: Loading });
const JsonTools = dynamic(() => import("./JsonTools"), { loading: Loading });
const DevTools = dynamic(() => import("./DevTools"), { loading: Loading });
const Calculators = dynamic(() => import("./Calculators"), { loading: Loading });
const WebTools = dynamic(() => import("./WebTools"), { loading: Loading });
const ExtraTools = dynamic(() => import("./ExtraTools"), { loading: Loading });
const MediaTools = dynamic(() => import("./MediaTools"), { loading: Loading });

export default function ToolRunner({ slug }: { slug: string }) {
  if (["temp-mail","random-address","threat-report","website-speed","js-obfuscator","js-deobfuscator","profile-maker"].includes(slug)) return <ExtraTools slug={slug} />;
  if (/converter$/.test(slug) && !/^(image|color)/.test(slug)) return <Converters slug={slug} />;
  if (["word-counter","case-converter","text-to-slug","text-repeater","line-remover","text-modifier","font-generator"].includes(slug) || /^(base64|url|html)-(en|de)code$/.test(slug))
    return <TextTools slug={slug} />;
  if (slug.startsWith("json-") || slug.includes("-to-json") || slug.endsWith("-to-xml") || slug.endsWith("-to-csv") || slug.endsWith("-to-tsv"))
    return slug === "image-to-base64" ? <MediaTools slug={slug} /> : <JsonTools slug={slug} />;
  if (/(minifier|beautifier)$/.test(slug) || slug === "user-agent") return <DevTools slug={slug} />;
  if (/calculator$/.test(slug)) return <Calculators slug={slug} />;
  if (["password-generator","ip-locator","bin-checker","website-status","dns-lookup"].includes(slug)) return <WebTools slug={slug} />;
  if (["qr-code-generator","color-converter","image-to-base64","image-converter"].includes(slug)) return <MediaTools slug={slug} />;
  return <p className="text-muted">এই টুলটি শীঘ্রই আসছে।</p>;
}
