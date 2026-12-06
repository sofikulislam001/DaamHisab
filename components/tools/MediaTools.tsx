"use client";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Err, Field, Output, Select, download } from "./ui";

function Qr() {
  const [t, setT] = useState("https://www.teambct.top"); const [size, setSize] = useState(320);
  const [fg, setFg] = useState("#000000"); const [bg, setBg] = useState("#ffffff"); const [url, setUrl] = useState("");
  useEffect(() => { if (!t) return setUrl(""); QRCode.toDataURL(t, { width: size, margin: 2, color: { dark: fg, light: bg } }).then(setUrl).catch(() => setUrl("")); }, [t, size, fg, bg]);
  return (
    <div className="space-y-4">
      <Field label="লেখা বা লিংক"><textarea className="input" rows={3} value={t} onChange={(e) => setT(e.target.value)} /></Field>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={`সাইজ: ${size}px`}><input type="range" min={160} max={800} step={20} value={size} onChange={(e) => setSize(+e.target.value)} className="w-full accent-red-600" /></Field>
        <Field label="অগ্রভাগ"><input type="color" className="h-10 w-full rounded-lg bg-black" value={fg} onChange={(e) => setFg(e.target.value)} /></Field>
        <Field label="পটভূমি"><input type="color" className="h-10 w-full rounded-lg bg-black" value={bg} onChange={(e) => setBg(e.target.value)} /></Field>
      </div>
      {url && <div className="text-center">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={url} alt="QR" className="mx-auto max-w-full rounded-xl bg-white p-2" />
        <a className="btn mt-4" href={url} download="qr-code.png">⬇ PNG ডাউনলোড</a></div>}
    </div>
  );
}

const hex2rgb = (h: string) => { const m = h.replace("#", "").match(/^([\da-f]{3}|[\da-f]{6})$/i); if (!m) return null; let s = m[1]; if (s.length === 3) s = [...s].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); };
const rgb2hsl = ([r, g, b]: number[]) => {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
};
function ColorConv() {
  const [hex, setHex] = useState("#dc2626"); const rgb = hex2rgb(hex);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
        <Field label="পিকার"><input type="color" className="h-11 w-full rounded-lg bg-black" value={rgb ? "#" + rgb.map((x) => x.toString(16).padStart(2, "0")).join("") : "#000000"} onChange={(e) => setHex(e.target.value)} /></Field>
        <Field label="HEX"><input className="input font-mono" value={hex} onChange={(e) => setHex(e.target.value)} /></Field>
      </div>
      {rgb ? <><div className="h-20 rounded-xl border border-line" style={{ background: `rgb(${rgb.join(",")})` }} />
        <Output label="CSS মান" rows={4} value={`HEX: #${rgb.map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase()}\nRGB: rgb(${rgb.join(", ")})\nHSL: hsl(${rgb2hsl(rgb)[0]}, ${rgb2hsl(rgb)[1]}%, ${rgb2hsl(rgb)[2]}%)`} /></> : <Err>সঠিক HEX দিন (যেমন #ff0000)</Err>}
    </div>
  );
}

function ImgToB64() {
  const [data, setData] = useState(""); const [name, setName] = useState("");
  const pick = (f?: File) => { if (!f) return; setName(f.name); const r = new FileReader(); r.onload = () => setData(String(r.result)); r.readAsDataURL(f); };
  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" className="input" onChange={(e) => pick(e.target.files?.[0])} />
      {data && <>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={data} alt={name} className="max-h-48 rounded-xl" />
        <p className="text-xs text-muted">{name} · {Math.round(data.length / 1024)} KB (Base64)</p>
        <Output label="Data URI" value={data} rows={6} /></>}
    </div>
  );
}

function ImgConv() {
  const [src, setSrc] = useState(""); const [fmt, setFmt] = useState("PNG"); const [q, setQ] = useState(0.9); const [name, setName] = useState("image"); const [err, setErr] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const mime: Record<string, string> = { PNG: "image/png", JPG: "image/jpeg", WebP: "image/webp" };
  const pick = (f?: File) => { if (!f) return; setName(f.name.replace(/\.[^.]+$/, "")); setErr(""); const r = new FileReader(); r.onload = () => setSrc(String(r.result)); r.readAsDataURL(f); };
  const convert = () => {
    const img = new Image();
    img.onload = () => {
      const c = ref.current!; c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext("2d")!;
      if (fmt === "JPG") { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }
      x.drawImage(img, 0, 0);
      c.toBlob((b) => b ? download(`${name}.${fmt.toLowerCase()}`, b) : setErr("এই ফরম্যাট আপনার ব্রাউজার সাপোর্ট করে না"), mime[fmt], q);
    };
    img.onerror = () => setErr("ছবি পড়া যায়নি"); img.src = src;
  };
  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" className="input" onChange={(e) => pick(e.target.files?.[0])} />
      {src && <>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt="preview" className="max-h-56 rounded-xl" />
        <div className="grid gap-3 sm:grid-cols-2"><Field label="কনভার্ট করুন"><Select value={fmt} onChange={setFmt} options={Object.keys(mime)} /></Field>
          {fmt !== "PNG" && <Field label={`কোয়ালিটি: ${Math.round(q * 100)}%`}><input type="range" min={0.3} max={1} step={0.05} value={q} onChange={(e) => setQ(+e.target.value)} className="w-full accent-red-600" /></Field>}</div>
        <button className="btn" onClick={convert}>কনভার্ট ও ডাউনলোড</button></>}
      {err && <Err>{err}</Err>}
      <canvas ref={ref} className="hidden" />
      <p className="text-xs text-muted">ছবি আপনার ব্রাউজারেই প্রসেস হয়, কোথাও আপলোড হয় না।</p>
    </div>
  );
}

export default function MediaTools({ slug }: { slug: string }) {
  return slug === "qr-code-generator" ? <Qr /> : slug === "color-converter" ? <ColorConv /> : slug === "image-to-base64" ? <ImgToB64 /> : <ImgConv />;
}
