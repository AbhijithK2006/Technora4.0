import type { Metadata } from "next";
import Script from "next/script";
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
  metadataBase: new URL("https://www.technorafest.com"),
  title: {
    default: "TECHNORA 4.0 — Tech & Play Festival | SAFI Institute of Advanced Studies",
    template: "%s | TECHNORA 4.0",
  },
  description:
    "TECHNORA 4.0 is a flagship student-led tech and gaming festival at SAFI Institute of Advanced Studies (SIAS), Vazhayur, Kerala. Featuring hackathons, coding competitions, web development, esports tournaments, workshops, and interactive experiences.",
  keywords: [
    "TECHNORA 4.0",
    "TECHNORA",
    "TECHNORA Fest",
    "technorafest.com",
    "TECHNORA 3.0",
    "SAFI Institute of Advanced Studies",
    "SIAS Vazhayur",
    "SAFI Group of Institutions",
    "Kerala tech fest",
    "college tech fest Kerala",
    "student tech festival",
    "hackathon Kerala",
    "student hackathon",
    "Malappuram tech fest",
    "Kozhikode tech fest",
    "coding competition",
    "web development challenge",
    "paper presentation",
    "prompt challenge",
    "quantum computing workshop",
    "AI digital marketing workshop",
    "gaming tournament Kerala",
    "tech expo Kerala",
  ],
  authors: [{ name: "TECHNORA 4.0 Team — SAFI Institute of Advanced Studies" }],
  creator: "TECHNORA 4.0",
  publisher: "SAFI Institute of Advanced Studies",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.technorafest.com",
    siteName: "TECHNORA 4.0",
    title: "TECHNORA 4.0 — A New Era of Tech & Play | SIAS Vazhayur",
    description:
      "Where the pixel meets the future. TECHNORA 4.0 brings hackathons, coding competitions, gaming tournaments, workshops, and interactive experiences to SAFI Institute of Advanced Studies.",
    images: [
      {
        url: "/images/technora-logo.jpg",
        width: 1024,
        height: 1024,
        alt: "TECHNORA 4.0 Official Mascot Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TECHNORA 4.0 — Tech & Play Festival",
    description:
      "Where the pixel meets the future. Coming soon to SAFI Institute of Advanced Studies, Vazhayur.",
    images: ["/images/technora-logo.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${displayFont.variable} ${pixelFont.variable} h-full antialiased`}
    >
      <head>
        <meta name="msvalidate.01" content="F65C5F1D0D97323EA60EDB2B9E084E84" />
      </head>
      <body className="min-h-full flex flex-col bg-[#3c206a] text-[#ffffff]">
        {/* Google Tag Manager (GTM-W6LPVMC5 & GTM-NM5672SG) */}
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-W6LPVMC5"
          strategy="afterInteractive"
        />
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-NM5672SG"
          strategy="afterInteractive"
        />
        <Script id="gtm-datalayer-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>

        {/* Microsoft Clarity (ztbdi0wkp6) */}
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "ztbdi0wkp6");
          `}
        </Script>

        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
