import type { Metadata } from "next";
import { Pixelify_Sans, Press_Start_2P, VT323 } from "next/font/google";
import type { ReactNode } from "react";
import { profile } from "@/content/portfolio";
import "./globals.css";

const pressStart = Press_Start_2P({ weight: "400", subsets: ["latin"], variable: "--font-press-start" });
// For sentences, dates and key names: in Pixelify Sans, 5 looks like S and Z looks like 2.
const vt323 = VT323({ weight: "400", subsets: ["latin"], variable: "--font-vt323" });
const pixelify = Pixelify_Sans({ subsets: ["latin"], variable: "--font-pixelify" });

// Vercel sets this while building; link previews need a full address.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3210"),
  openGraph: { type: "website", siteName: "Raul's Adventure" },
  twitter: { card: "summary_large_image" },
  title: `Raul's Adventure | ${profile.name}`,
  description: `${profile.name}, ${profile.title}. ${profile.focus}.`,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${pressStart.variable} ${pixelify.variable} ${vt323.variable}`}>
      <body>{children}</body>
    </html>
  );
}
