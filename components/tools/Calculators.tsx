"use client";
import { useState } from "react";
import { Err, Field } from "./ui";

const Box = ({ l, v }: { l: string; v: string | number }) => (
  <div className="card p-3 text-center"><p className="text-xl font-bold text-brand">{v}</p><p className="text-xs text-muted">{l}</p></div>
);
const money = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

function Age() {
  const [dob, setDob] = useState(""); const [on, setOn] = useState(new Date().toISOString().slice(0, 10));
  if (!dob) return <Field label="জন্মতারিখ"><input type="date" className="input" value={dob} onChange={(e) => setDob(e.target.value)} /></Field>;
  const a = new Date(dob), b = new Date(on);
  const wrap = (
    <div className="mb-4 grid gap-3 sm:grid-cols-2">
      <Field label="জন্মতারিখ"><input type="date" className="input" value={dob} onChange={(e) => setDob(e.target.value)} /></Field>
      <Field label="যে তারিখে হিসাব"><input type="date" className="input" value={on} onChange={(e) => setOn(e.target.value)} /></Field>
    </div>);
  if (a > b) return <>{wrap}<Err>জন্মতারিখ ভবিষ্যতে হতে পারে না।</Err></>;
  let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
  if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  const days = Math.floor((+b - +a) / 864e5);
  const next = new Date(b.getFullYear(), a.getMonth(), a.getDate()); if (next < b) next.setFullYear(b.getFullYear() + 1);
  return (
    <div>{wrap}
      <div className="grid grid-cols-3 gap-2"><Box l="বছর" v={y} /><Box l="মাস" v={m} /><Box l="দিন" v={d} /></div>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3"><Box l="মোট দিন" v={days.toLocaleString()} /><Box l="মোট সপ্তাহ" v={Math.floor(days / 7).toLocaleString()} />
        <Box l="পরবর্তী জন্মদিনে বাকি" v={`${Math.ceil((+next - +b) / 864e5)} দিন`} /></div>
    </div>
  );
}

function Loan() {
  const [p, setP] = useState("500000"), [r, setR] = useState("9"), [m, setM] = useState("36");
  const P = +p, n = +m, i = +r / 1200;
  const ok = P > 0 && n > 0 && +r >= 0;
  const emi = !ok ? 0 : i === 0 ? P / n : (P * i * (1 + i) ** n) / ((1 + i) ** n - 1);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="ঋণের পরিমাণ"><input type="number" className="input" value={p} onChange={(e) => setP(e.target.value)} /></Field>
        <Field label="বার্ষিক সুদ (%)"><input type="number" className="input" value={r} onChange={(e) => setR(e.target.value)} /></Field>
        <Field label="মেয়াদ (মাস)"><input type="number" className="input" value={m} onChange={(e) => setM(e.target.value)} /></Field>
      </div>
      {ok ? <div className="grid gap-2 sm:grid-cols-3"><Box l="মাসিক কিস্তি" v={money(emi)} /><Box l="মোট সুদ" v={money(emi * n - P)} /><Box l="মোট পরিশোধ" v={money(emi * n)} /></div> : <Err>সঠিক মান দিন।</Err>}
    </div>
  );
}

function Discount() {
  const [price, setPrice] = useState("1000"), [off, setOff] = useState("20");
  const P = +price, D = +off, ok = P >= 0 && D >= 0 && D <= 100;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="আসল দাম"><input type="number" className="input" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
        <Field label="ডিসকাউন্ট (%)"><input type="number" className="input" value={off} onChange={(e) => setOff(e.target.value)} /></Field>
      </div>
      {ok ? <div className="grid gap-2 sm:grid-cols-2"><Box l="ছাড়ের পর দাম" v={money(P * (1 - D / 100))} /><Box l="আপনি বাঁচালেন" v={money((P * D) / 100)} /></div> : <Err>ডিসকাউন্ট ০–১০০ এর মধ্যে দিন।</Err>}
    </div>
  );
}

function Average() {
  const [t, setT] = useState("");
  const nums = (t.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  const sorted = [...nums].sort((a, b) => a - b), sum = nums.reduce((a, b) => a + b, 0);
  const median = nums.length ? (sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2) : 0;
  const freq = new Map<number, number>(); nums.forEach((n) => freq.set(n, (freq.get(n) || 0) + 1));
  const top = Math.max(0, ...freq.values()); const mode = top > 1 ? [...freq].filter(([, c]) => c === top).map(([n]) => n).join(", ") : "নেই";
  return (
    <div className="space-y-4">
      <Field label="সংখ্যাগুলো (কমা, স্পেস বা নতুন লাইনে)"><textarea className="input" rows={4} value={t} onChange={(e) => setT(e.target.value)} placeholder="10, 20, 30, 40" /></Field>
      {nums.length > 0 && <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Box l="গড়" v={+(sum / nums.length).toFixed(4)} /><Box l="মিডিয়ান" v={median} /><Box l="মোড" v={mode} />
        <Box l="যোগফল" v={+sum.toFixed(4)} /><Box l="সর্বনিম্ন" v={sorted[0]} /><Box l="সর্বোচ্চ" v={sorted[sorted.length - 1]} /><Box l="সংখ্যা" v={nums.length} /></div>}
    </div>
  );
}

export default function Calculators({ slug }: { slug: string }) {
  return slug === "age-calculator" ? <Age /> : slug === "loan-calculator" ? <Loan /> : slug === "discount-calculator" ? <Discount /> : <Average />;
}
