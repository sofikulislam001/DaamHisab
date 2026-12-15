import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "TeamBCT | BCT IT SOLUTIONS", description: "Build • Design • Grow — Powered by TeamBCT" };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
