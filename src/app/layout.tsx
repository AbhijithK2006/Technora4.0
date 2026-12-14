import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk, Pixelify_Sans } from "next/font/google";
import "./globals.css";

const bodyFont = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const displayFont = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const pixelFont = Pixelify_Sans({
  variable: "--font-pixel-fallback",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "TECHNORA 4.0 — Coming Soon",
    template: "%s | TECHNORA 4.0",
  },
  description:
    "TECHNORA 4.0 — A New Era of Tech & Play. Where the pixel meets the future. Coming soon to SAFI Institute of Advanced Studies.",
  keywords: [
    "TECHNORA 4.0",
    "TECHNORA",
    "SAFI Institute of Advanced Studies",
    "student tech fest",
    "hackathon",
    "Vazhayur",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${displayFont.variable} ${pixelFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#3c206a] text-[#ffffff]">
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
