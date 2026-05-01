// app/layout.tsx
import type { Metadata } from "next";
import { Sora, DM_Sans } from "next/font/google";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thelma's Data Hub",
  description: "Buy MTN, Telecel, and AT mobile data bundles instantly in Ghana",
  themeColor: "#0D1117",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${dmSans.variable}`}>
      <body className="bg-gray-100 antialiased">{children}</body>
    </html>
  );
}
