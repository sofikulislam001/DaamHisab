"use client";
import Link from "next/link";
import { useState } from "react";
import { SITE } from "@/lib/site";

const links = [
  ["/tools", "Tools"], ["/services", "Services"], ["/courses", "Courses"],
  ["/scan", "Link Scanner"], ["/about", "About"], ["/faq", "FAQ"]
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-brand/15 bg-black/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Team BCT" className="h-9 w-9 rounded-full border border-brand/60 object-cover shadow-glow" />
          <span className="text-lg font-extrabold tracking-wider">
            TEAM <span className="text-brand">BCT</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-lg px-3 py-2 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white">
              {label}
            </Link>
          ))}
          <a href={SITE.joinForm} target="_blank" rel="noopener noreferrer" className="btn ml-2">Join Now</a>
        </nav>

        <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}
          className="rounded-lg border border-line px-3 py-2 text-lg md:hidden">
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <nav className="border-t border-line bg-black px-4 pb-4 md:hidden">
          {links.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              className="block border-b border-line/60 py-3 text-zinc-200">{label}</Link>
          ))}
          <a href={SITE.joinForm} target="_blank" rel="noopener noreferrer" className="btn mt-4 w-full">Join Now</a>
        </nav>
      )}
    </header>
  );
}
