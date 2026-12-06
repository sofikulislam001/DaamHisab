"use client";
import { useMemo, useState } from "react";
import { Err, Field, Output, Select, download } from "./ui";

type J = string | number | boolean | null | J[] | { [k: string]: J };

// ---------- CSV / TSV ----------
function parseDelimited(text: string, d: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === d) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x !== ""));
}
const toCell = (v: unknown, d: string) => {
  const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  return s.includes(d) || /["\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
function jsonToDelimited(src: string, d: string) {
  const data = JSON.parse(src);
  const arr: Record<string, unknown>[] = Array.isArray(data) ? data : [data];
  if (!arr.every((x) => x && typeof x === "object")) throw new Error("JSON অবজেক্টের অ্যারে হতে হবে");
  const keys = [...new Set(arr.flatMap((o) => Object.keys(o)))];
  return [keys.map((k) => toCell(k, d)).join(d), ...arr.map((o) => keys.map((k) => toCell(o[k], d)).join(d))].join("\n");
}
const autoType = (v: string): J => v === "" ? "" : /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v === "true" ? true : v === "false" ? false : v;
function delimitedToJson(src: string, d: string) {
  const rows = parseDelimited(src, d); if (rows.length < 1) throw new Error("ডেটা খালি");
  const [h, ...rest] = rows;
  return JSON.stringify(rest.map((r) => Object.fromEntries(h.map((k, i) => [k, autoType(r[i] ?? "")]))), null, 2);
}

// ---------- XML ----------
const xmlEsc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]!));
const tag = (k: string) => (/^[A-Za-z_][\w.-]*$/.test(k) ? k : "item");
function toXml(v: J, name: string, ind: string): string {
  if (Array.isArray(v)) return v.map((x) => toXml(x, name, ind)).join("\n");
  if (v && typeof v === "object") {
    const inner = Object.entries(v).map(([k, x]) => toXml(x, tag(k), ind + "  ")).join("\n");
    return `${ind}<${name}>\n${inner}\n${ind}</${name}>`;
  }
  return `${ind}<${name}>${xmlEsc(String(v ?? ""))}</${name}>`;
}
function xmlNode(n: Element): J {
  const kids = [...n.children];
  if (!kids.length) return autoType(n.textContent?.trim() ?? "");
  const o: Record<string, J> = {};
  kids.forEach((k) => {
    const v = xmlNode(k);
    if (k.tagName in o) { const cur = o[k.tagName]; o[k.tagName] = Array.isArray(cur) ? [...cur, v] : [cur, v]; } else o[k.tagName] = v;
  });
  return o;
}

// ---------- Tree ----------
function Tree({ name, value, open = false }: { name?: string; value: J; open?: boolean }) {
  const isObj = value !== null && typeof value === "object";
  if (!isObj) return <div className="py-0.5 pl-4 font-mono text-sm">{name !== undefined && <span className="text-red-300">{name}: </span>}
    <span className={typeof value === "string" ? "text-green-300" : "text-amber-300"}>{JSON.stringify(value)}</span></div>;
  const entries = Object.entries(value as object);
  return (
    <details open={open} className="pl-3 font-mono text-sm">
      <summary className="cursor-pointer py-0.5">{name !== undefined && <span className="text-red-300">{name}: </span>}
        <span className="text-muted">{Array.isArray(value) ? `[${entries.length}]` : `{${entries.length}}`}</span></summary>
      <div className="ml-1 border-l border-line">{entries.map(([k, v]) => <Tree key={k} name={k} value={v as J} />)}</div>
    </details>
  );
}

const SAMPLE = '{"name":"Team BCT","tools":[{"id":1,"free":true},{"id":2,"free":true}]}';

export default function JsonTools({ slug }: { slug: string }) {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState("2");
  const isViewer = slug === "json-viewer";

  const { out, err, parsed } = useMemo(() => {
    if (!input.trim()) return { out: "", err: "", parsed: null as J | null };
    try {
      switch (slug) {
        case "json-formatter": return { out: JSON.stringify(JSON.parse(input), null, indent === "tab" ? "\t" : Number(indent)), err: "", parsed: null };
        case "json-minifier": return { out: JSON.stringify(JSON.parse(input)), err: "", parsed: null };
        case "json-validator": { const p = JSON.parse(input); return { out: `✅ সঠিক JSON\nধরন: ${Array.isArray(p) ? `Array (${p.length} আইটেম)` : typeof p === "object" && p ? `Object (${Object.keys(p).length} কী)` : typeof p}`, err: "", parsed: null }; }
        case "json-viewer": return { out: "", err: "", parsed: JSON.parse(input) as J };
        case "json-to-csv": return { out: jsonToDelimited(input, ","), err: "", parsed: null };
        case "json-to-tsv": return { out: jsonToDelimited(input, "\t"), err: "", parsed: null };
        case "csv-to-json": return { out: delimitedToJson(input, ","), err: "", parsed: null };
        case "tsv-to-json": return { out: delimitedToJson(input, "\t"), err: "", parsed: null };
        case "json-to-xml": { const p = JSON.parse(input) as J; const body = p && typeof p === "object" && !Array.isArray(p) ? toXml(p, "root", "") : toXml({ item: p } as J, "root", ""); return { out: `<?xml version="1.0" encoding="UTF-8"?>\n${body}`, err: "", parsed: null }; }
        case "xml-to-json": {
          const doc = new DOMParser().parseFromString(input, "application/xml");
          const e = doc.querySelector("parsererror"); if (e) throw new Error("XML সঠিক নয়");
          return { out: JSON.stringify({ [doc.documentElement.tagName]: xmlNode(doc.documentElement) }, null, 2), err: "", parsed: null };
        }
      }
    } catch (e) { return { out: "", err: e instanceof Error ? e.message : "ত্রুটি", parsed: null }; }
    return { out: "", err: "", parsed: null };
  }, [input, slug, indent]);

  const ext = slug.endsWith("csv") ? "csv" : slug.endsWith("tsv") ? "tsv" : slug.endsWith("xml") ? "xml" : "json";
  const isJsonIn = slug.startsWith("json-");
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><span className="label !mb-0">ইনপুট</span>
        {isJsonIn && <button className="chip" onClick={() => setInput(SAMPLE)}>নমুনা দিন</button>}</div>
      <textarea className="input font-mono" rows={9} spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} placeholder="এখানে পেস্ট করুন…" />
      {slug === "json-formatter" && <Field label="ইন্ডেন্ট"><Select value={indent} onChange={setIndent} options={["2", "4", "tab"]} /></Field>}
      {err ? <Err>{err}</Err> : isViewer ? (parsed !== null && <div className="card max-h-[28rem] overflow-auto p-3"><Tree value={parsed} open /></div>) : (
        <>
          <Output value={out} rows={10} />
          {out && slug !== "json-validator" && <button className="btn-ghost" onClick={() => download(`output.${ext}`, out)}>⬇ ডাউনলোড (.{ext})</button>}
        </>)}
    </div>
  );
}
