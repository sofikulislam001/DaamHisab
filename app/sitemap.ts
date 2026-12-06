import type { MetadataRoute } from "next";
import { tools } from "@/lib/tools";
import { SITE } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/tools", "/services", "/courses", "/scan", "/report", "/about", "/faq", "/privacy-policy", "/terms", "/osman-hadi-archive"];
  const now = new Date();
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, lastModified: now, priority: p === "" ? 1 : 0.8 })),
    ...tools.map((t) => ({ url: `${SITE.url}/tools/${t.slug}`, lastModified: now, priority: 0.6 }))
  ];
}
