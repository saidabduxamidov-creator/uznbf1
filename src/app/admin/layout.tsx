import type { Metadata, Viewport } from "next";
import { Fira_Sans_Extra_Condensed, Inter } from "next/font/google";
import "../globals.css";

const display = Fira_Sans_Extra_Condensed({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["600", "700", "800"],
  variable: "--font-display-condensed",
  display: "swap",
});
const sans = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "UZNBF — Boshqaruv paneli", template: "%s — UZNBF Admin" },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#080808" };
export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz-Latn" className={`${display.variable} ${sans.variable}`}>
      <body className="bg-[#f4f2ee] text-ink-950 [color-scheme:light]">{children}</body>
    </html>
  );
}
