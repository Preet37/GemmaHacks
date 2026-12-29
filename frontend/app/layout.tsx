import type { Metadata } from "next";
import { Cormorant_Garamond, Crimson_Pro, DM_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import ScrollProgress from "@/components/site/ScrollProgress";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const crimson = Crimson_Pro({
  variable: "--font-crimson",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Kelp — Gemma 4 Tutor for Santa Cruz",
  description:
    "An AI tutor, voice agent, and on-device learning companion built entirely on Gemma 4 for the Santa Cruz community.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${crimson.variable} ${dmMono.variable} h-full antialiased`}
    >
      <body className="grain min-h-full flex flex-col bg-ink text-cream-0">
        <ScrollProgress />
        <Nav />
        <main className="flex-1 flex flex-col">{children}</main>
      </body>
    </html>
  );
}
