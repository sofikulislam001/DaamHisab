"use client";
import { useEffect, useMemo, useState } from "react";
import { convertPace, convertTemp, paceUnits, unitSets } from "@/lib/units";
import { Err, Field, Select } from "./ui";

const fmt = (n: number) => !isFinite(n) ? "—" : Number(n.toPrecision(10)).toLocaleString("en-US", { maximumFractionDigits: 10 });

function UnitConverter({ slug }: { slug: string }) {
  const set = unitSets[slug];
  const names = useMemo(() => "units" in set ? Object.keys(set.units)
    : set.special === "temperature" ? ["Celsius", "Fahrenheit", "Kelvin"] : paceUnits, [set]);
  const [v, setV] = useState("1");
  const [from, setFrom] = useState(names[0]);
  const [to, setTo] = useState(names[1] ?? names[0]);
  const n = parseFloat(v);

  const calc = (target: string) => {
    if (isNaN(n)) return NaN;
    if ("units" in set) return (n * set.units[from]) / set.units[target];
    return set.special === "temperature" ? convertTemp(n, from, target) : convertPace(n, from, target);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <Field label="From"><Select value={from} onChange={setFrom} options={names} /></Field>
        <button className="btn-ghost sm:mb-0" onClick={() => { setFrom(to); setTo(from); }} aria-label="swap">⇄</button>
        <Field label="To"><Select value={to} onChange={setTo} options={names} /></Field>
      </div>
      <Field label="মান"><input className="input" type="number" inputMode="decimal" value={v} onChange={(e) => setV(e.target.value)} /></Field>
      <div className="rounded-xl border border-brand/40 bg-brand/10 p-4 text-center">
        <p className="text-sm text-muted">{isNaN(n) ? "—" : `${v} ${from} =`}</p>
        <p className="mt-1 break-all text-3xl font-bold">{fmt(calc(to))} <span className="text-lg text-brand">{to}</span></p>
      </div>
      <details className="card p-3 text-sm"><summary className="cursor-pointer text-muted">সব ইউনিটে দেখুন</summary>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">{names.map((u) => <li key={u} className="flex justify-between border-b border-line/50 py-1"><span className="text-muted">{u}</span><span>{fmt(calc(u))}</span></li>)}</ul></details>
    </div>
  );
}

function Currency() {
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  const [err, setErr] = useState(""); const [updated, setUpdated] = useState("");
  const [amount, setAmount] = useState("1"); const [from, setFrom] = useState("USD"); const [to, setTo] = useState("BDT");
  useEffect(() => {
    fetch("https://open.er-api.com/v6/latest/USD").then((r) => r.json())
      .then((j) => { if (j.rates) { setRates(j.rates); setUpdated(j.time_last_update_utc || ""); } else setErr("রেট আনা যায়নি"); })
      .catch(() => setErr("ইন্টারনেট সংযোগ বা সার্ভিস সমস্যা"));
  }, []);
  if (err) return <Err>{err}</Err>;
  if (!rates) return <p className="text-muted">রেট লোড হচ্ছে…</p>;
  const codes = Object.keys(rates).sort();
  const n = parseFloat(amount);
  const res = isNaN(n) ? NaN : (n / rates[from]) * rates[to];
  return (
    <div className="space-y-4">
      <Field label="পরিমাণ"><input className="input" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <Field label="From"><Select value={from} onChange={setFrom} options={codes} /></Field>
        <button className="btn-ghost" onClick={() => { setFrom(to); setTo(from); }}>⇄</button>
        <Field label="To"><Select value={to} onChange={setTo} options={codes} /></Field>
      </div>
      <div className="rounded-xl border border-brand/40 bg-brand/10 p-4 text-center"><p className="text-3xl font-bold">{fmt(res)} <span className="text-lg text-brand">{to}</span></p></div>
      <p className="text-xs text-muted">রেট: open.er-api.com {updated && `· ${updated}`}</p>
    </div>
  );
}

function NumberSystem() {
  const [val, setVal] = useState("255"); const [base, setBase] = useState("10");
  const bases = { Binary: 2, Octal: 8, Decimal: 10, Hex: 16 } as const;
  const valid = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i } as Record<number, RegExp>;
  const b = parseInt(base); const clean = val.trim();
  const ok = clean && valid[b].test(clean);
  const big = ok ? BigInt(b === 10 ? clean : b === 16 ? "0x" + clean : b === 8 ? "0o" + clean : "0b" + clean) : null;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="ইনপুট বেস"><select className="input" value={base} onChange={(e) => setBase(e.target.value)}>
          {Object.entries(bases).map(([k, v]) => <option key={k} value={v}>{k} ({v})</option>)}</select></Field>
        <Field label="সংখ্যা"><input className="input font-mono" value={val} onChange={(e) => setVal(e.target.value)} /></Field>
      </div>
      {!ok && clean && <Err>এই বেসের জন্য সংখ্যাটি সঠিক নয়।</Err>}
      {big !== null && <div className="grid gap-2 sm:grid-cols-2">{Object.entries(bases).map(([k, v]) => (
        <div key={k} className="card p-3"><p className="label !mb-1">{k}</p><p className="break-all font-mono">{k === "Hex" ? big.toString(v).toUpperCase() : big.toString(v)}</p></div>))}</div>}
    </div>
  );
}

const R: [number, string][] = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
function Roman() {
  const [num, setNum] = useState("2026"); const [rom, setRom] = useState("MMXXVI");
  const toRoman = (n: number) => { let s = ""; for (const [v, r] of R) while (n >= v) { s += r; n -= v; } return s; };
  const fromRoman = (s: string) => {
    if (!/^[MDCLXVI]+$/i.test(s)) return null; s = s.toUpperCase(); let i = 0, t = 0;
    for (const [v, r] of R) while (s.startsWith(r, i)) { t += v; i += r.length; }
    return i === s.length && toRoman(t) === s ? t : null;
  };
  const n = parseInt(num); const r = fromRoman(rom.trim());
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-2"><Field label="সংখ্যা (১–৩৯৯৯)"><input className="input" type="number" value={num} onChange={(e) => setNum(e.target.value)} /></Field>
        <p className="rounded-xl border border-brand/40 bg-brand/10 p-3 text-center text-2xl font-bold">{n >= 1 && n <= 3999 ? toRoman(n) : "—"}</p></div>
      <div className="space-y-2"><Field label="রোমান সংখ্যা"><input className="input uppercase" value={rom} onChange={(e) => setRom(e.target.value)} /></Field>
        <p className="rounded-xl border border-brand/40 bg-brand/10 p-3 text-center text-2xl font-bold">{r ?? "—"}</p></div>
    </div>
  );
}

export default function Converters({ slug }: { slug: string }) {
  if (slug === "currency-converter") return <Currency />;
  if (slug === "number-system-converter") return <NumberSystem />;
  if (slug === "roman-numeral-converter") return <Roman />;
  if (unitSets[slug]) return <UnitConverter slug={slug} />;
  return <p className="text-muted">পাওয়া যায়নি।</p>;
}
