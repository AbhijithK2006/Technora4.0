import type { Metadata, Viewport } from "next";
import { HomepageView } from "@/components/homepage/HomepageView";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "TECHNORA 4.0 — A New Era of Tech & Play | SIAS Vazhayur",
  description:
    "TECHNORA 4.0 is a national-level technology fest organized by the Departments of BCA, Computer Science, and AI at SAFI Institute of Advanced Study (SIAS), Vazhayur. 11 & 12 January 2027.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://www.technorafest.com",
    title: "TECHNORA 4.0 — A New Era of Tech & Play",
    description:
      "Where the pixel meets the future. Two departments, three programmes, one national-level stage at SAFI Institute of Advanced Study, Vazhayur.",
    images: ["/images/technora-logo.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "TECHNORA 4.0 — A New Era of Tech & Play",
    description:
      "Where the pixel meets the future. 11 & 12 January 2027 at SAFI Institute of Advanced Study, Vazhayur.",
    images: ["/images/technora-logo.jpg"],
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "TECHNORA 4.0",
      url: "https://www.technorafest.com",
      description:
        "Official website for TECHNORA 4.0 - A New Era of Tech & Play at SAFI Institute of Advanced Study.",
    },
    {
      "@type": "Event",
      name: "TECHNORA 4.0",
      description:
        "A two-day national-level technology, hackathon, workshop, and gaming festival at SAFI Institute of Advanced Study, Vazhayur, Kerala.",
      startDate: "2027-01-11T09:00:00+05:30",
      endDate: "2027-01-12T18:00:00+05:30",
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      url: "https://www.technorafest.com",
      image: "https://www.technorafest.com/images/technora-logo.jpg",
      location: {
        "@type": "Place",
        name: "SAFI Institute of Advanced Study",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Vazhayur",
          addressRegion: "Kerala",
          addressCountry: "IN",
        },
      },
      organizer: {
        "@type": "EducationalOrganization",
        name: "SAFI Institute of Advanced Study",
        url: "https://www.technorafest.com",
        sameAs: ["https://www.instagram.com/technora.fest"],
      },
      performer: {
        "@type": "Organization",
        name: "SAFI Institute of Advanced Study",
      },
      offers: {
        "@type": "Offer",
        url: "https://www.technorafest.com",
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        validFrom: "2026-12-15T00:00:00+05:30",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        id="technora-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <HomepageView />
    </>
  );
}
