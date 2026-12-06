import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "CompetitorPulse AI",
  description:
    "Autonomous competitive intelligence agent — Cloudflare Pages Edge Runtime.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} dark`}>
      <body className={`bg-[#09090B] text-zinc-100 antialiased min-h-screen ${jetBrainsMono.variable}`}>
        <div className="spotlight-glow" />
        <div className="bg-grid-arch fixed inset-0 pointer-events-none z-0" />
        {children}
      </body>
    </html>
  );
}
