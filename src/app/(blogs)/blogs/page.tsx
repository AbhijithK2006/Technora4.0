import React from "react";
import type { Metadata } from "next";
import { ARTICLES } from "@/data/articles";
import { JournalExplorer } from "@/components/blogs/JournalExplorer";

export const metadata: Metadata = {
  title: `All ${ARTICLES.length} Articles — Tech & Fest Stories`,
  description:
    `Browse all ${ARTICLES.length} articles covering TECHNORA 4.0 hackathons, workshops, web development, paper presentations, interactive experiences, student leadership, AI, cybersecurity, quantum computing, and Kerala's tech ecosystem.`,
  keywords: [
    "TECHNORA 4.0 blog",
    "TECHNORA articles",
    "SAFI Institute of Advanced Studies tech fest",
    "Kerala hackathon stories",
    "quantum computing workshop Kerala",
    "AI digital marketing workshop",
    "student tech leadership",
    "web development competition",
  ],
  alternates: {
    canonical: "/blogs",
  },
  openGraph: {
    type: "website",
    url: "https://www.technorafest.com/blogs",
    title: `TECHNORA 4.0 Blog — All ${ARTICLES.length} Stories`,
    description:
      `Explore ${ARTICLES.length} editorial stories on hackathons, workshops, esports, and student innovation at TECHNORA 4.0.`,
    images: ["/images/technora-logo.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: `TECHNORA 4.0 Blog — All ${ARTICLES.length} Stories`,
    description:
      `Explore ${ARTICLES.length} stories on hackathons, workshops, esports, and student innovation at TECHNORA 4.0.`,
    images: ["/images/technora-logo.jpg"],
  },
};

export default function ArticlesIndexPage() {
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `TECHNORA 4.0 Blog — All ${ARTICLES.length} Stories`,
    url: "https://www.technorafest.com/blogs",
    description:
      "Editorial stories covering TECHNORA 4.0 hackathons, workshops, web development, paper presentations, and student innovation at SIAS Vazhayur.",
    isPartOf: {
      "@type": "WebSite",
      name: "TECHNORA 4.0",
      url: "https://www.technorafest.com",
    },
  };

  return (
    <section className="bg-light-grid text-[#2A156C] min-h-screen py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 max-w-2xl mb-10">
          <span
            className="inline-block px-2.5 py-1 bg-[#D4FF33] text-[#2A156C] border border-[#2A156C] text-xs font-bold uppercase tracking-widest"
            style={{ fontFamily: "var(--font-pixel)" }}
          >
            TECHNORA 4.0 BLOG
          </span>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            All {ARTICLES.length} Stories Behind TECHNORA
          </h1>
          <p className="text-[#2A156C]/80 text-base">
            Filter by category or search across hackathons, web development,
            paper presentations, interactive experiences, workshops, and student
            leadership.
          </p>
        </div>

        <JournalExplorer articles={ARTICLES} surface="light" />
      </div>
    </section>
  );
}
