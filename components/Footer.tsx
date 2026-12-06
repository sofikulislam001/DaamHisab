import Link from "next/link";
import { SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-black">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold tracking-wider">TEAM <span className="text-brand">BCT</span></p>
          <p className="mt-2 text-sm text-muted">{SITE.full}: {SITE.tagline}।</p>
        </div>
        <div className="text-sm">
          <p className="label">Explore</p>
          <ul className="space-y-2 text-zinc-300">
            <li><Link href="/tools" className="hover:text-brand">All Tools</Link></li>
            <li><Link href="/services" className="hover:text-brand">Services</Link></li>
            <li><Link href="/courses" className="hover:text-brand">Courses</Link></li>
            <li><a href="/osman-hadi-archive" className="hover:text-brand">Shaheed Archive</a></li>
            <li><Link href="/report" className="hover:text-brand">Report a Scam</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="label">Legal</p>
          <ul className="space-y-2 text-zinc-300">
            <li><Link href="/about" className="hover:text-brand">About Us</Link></li>
            <li><Link href="/faq" className="hover:text-brand">FAQ</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-brand">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-brand">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} All Rights Reserved by{" "}
        <a href={SITE.contact} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">{SITE.maker}</a>.
      </div>
    </footer>
  );
}
