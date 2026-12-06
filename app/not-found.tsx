import Link from "next/link";
export default function NotFound() {
  return (<div className="py-24 text-center"><p className="text-6xl font-extrabold text-brand">404</p>
    <p className="mt-3 text-zinc-400">পেজটি পাওয়া যায়নি।</p><Link href="/tools" className="btn mt-6">টুলস দেখুন</Link></div>);
}
