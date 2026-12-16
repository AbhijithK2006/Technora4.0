import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ARTICLES,
  EVENT_INFO,
  getArticleBySlug,
  getRelatedArticles,
} from "@/data/articles";
import { ArticleCard } from "@/components/blogs/ArticleCard";
import { ReadingProgress } from "@/components/blogs/ReadingProgress";
import { TechnoraPixelMark } from "@/components/TechnoraLogo";

export function generateStaticParams() {
  return ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: "Article Not Found" };
  }
  return {
    title: article.title,
    description: article.metaDescription,
    keywords: article.keywords,
    alternates: {
      canonical: `/blogs/${article.slug}`,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "article",
      url: `https://www.technorafest.com/blogs/${article.slug}`,
      title: article.title,
      description: article.metaDescription,
      tags: article.keywords,
      images: ["/images/technora-logo.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.metaDescription,
      images: ["/images/technora-logo.jpg"],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const currentIdx = ARTICLES.findIndex((a) => a.slug === article.slug);
  const prevArticle = currentIdx > 0 ? ARTICLES[currentIdx - 1] : null;
  const nextArticle =
    currentIdx >= 0 && currentIdx < ARTICLES.length - 1
      ? ARTICLES[currentIdx + 1]
      : null;

  const headings = article.blocks.filter(
    (b): b is { type: "heading"; text: string; id: string } =>
      b.type === "heading"
  );
  const related = getRelatedArticles(article.slug, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.metaDescription,
    keywords: article.keywords.join(", "),
    articleSection: article.category,
    wordCount: article.wordCount,
    inLanguage: "en-IN",
    image: "https://www.technorafest.com/images/technora-logo.jpg",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.technorafest.com/blogs/${article.slug}`,
    },
    url: `https://www.technorafest.com/blogs/${article.slug}`,
    author: {
      "@type": "Organization",
      name: "TECHNORA 4.0 Editorial Team",
      url: "https://www.technorafest.com",
    },
    publisher: {
      "@type": "Organization",
      name: "TECHNORA 4.0 — SAFI Institute of Advanced Studies",
      url: "https://www.technorafest.com",
      logo: {
        "@type": "ImageObject",
        url: "https://www.technorafest.com/images/technora-logo.jpg",
      },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.technorafest.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blogs",
        item: "https://www.technorafest.com/blogs",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `https://www.technorafest.com/blogs/${article.slug}`,
      },
    ],
  };

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ReadingProgress />

      {/* Article Hero Header */}
      <header className="bg-pixel-grid text-[#FFFFFF] border-b-4 border-[#D4FF33]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#D4FF33] text-[#2A156C] text-xs font-bold uppercase tracking-wider hover:bg-[#FFFFFF] transition-colors"
            >
              <span aria-hidden="true">←</span>
              Back to Blog
            </Link>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D4FF33]">
              {article.category}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D4FF33] text-[#2A156C] text-xs font-bold uppercase tracking-wider"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              <TechnoraPixelMark className="w-3.5 h-2.5" />
              {article.tag}
            </span>
            <span className="px-3 py-1 border border-[#FFFFFF]/30 text-xs font-semibold text-[#FFFFFF]/90">
              {article.readingMinutes} min read • {article.wordCount} words
            </span>
            <span className="px-3 py-1 border border-[#D4FF33]/50 text-xs font-semibold text-[#D4FF33]">
              {article.featuredStat}
            </span>
          </div>

          <h1
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] mb-5"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-[#FFFFFF]/85 leading-relaxed max-w-3xl">
            {article.metaDescription}
          </p>
        </div>
      </header>

      {/* Main Article Body + Sidebar */}
      <div className="bg-[#FFFFFF] text-[#2A156C] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Article Content */}
            <article className="lg:col-span-8 space-y-6">
              {article.blocks.map((block, index) => {
                if (block.type === "heading") {
                  return (
                    <h2
                      key={`${block.id}-${index}`}
                      id={block.id}
                      className="scroll-mt-24 pt-6 pb-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#2A156C] border-l-4 border-[#D4FF33] pl-4"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {block.text}
                    </h2>
                  );
                }

                if (block.type === "bullets") {
                  return (
                    <ul
                      key={`bullets-${index}`}
                      className="my-6 space-y-3 bg-[#FFFFFF] border-2 border-[#2A156C] p-5 sm:p-6 shadow-lime-sm"
                    >
                      {block.items.map((item, itemIdx) => (
                        <li
                          key={itemIdx}
                          className="flex items-start gap-3 text-base leading-relaxed text-[#2A156C]"
                        >
                          <span
                            className="mt-1.5 w-2.5 h-2.5 bg-[#D4FF33] border border-[#2A156C] shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            {item.lead ? (
                              <>
                                <strong className="font-bold text-[#2A156C]">
                                  {item.lead}:
                                </strong>{" "}
                                {item.body}
                              </>
                            ) : (
                              item.body
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  );
                }

                if (block.type === "table") {
                  return (
                    <div
                      key={`table-${index}`}
                      className="my-6 overflow-x-auto border-2 border-[#2A156C] bg-[#FFFFFF] shadow-lime-sm"
                    >
                      <table className="w-full text-left border-collapse text-sm sm:text-base">
                        <thead>
                          <tr className="bg-[#2A156C] text-[#D4FF33]">
                            {block.headers.map((header, hIdx) => (
                              <th
                                key={hIdx}
                                className="px-4 py-3 font-bold uppercase tracking-wider text-xs sm:text-sm border-b-2 border-[#2A156C]"
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {block.rows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className="border-b border-[#2A156C]/15 last:border-b-0 odd:bg-[#FFFFFF] even:bg-[#2A156C]/[0.03]"
                            >
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 align-top leading-relaxed text-[#2A156C] ${
                                    cIdx === 0 ? "font-bold" : ""
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }

                return (
                  <p
                    key={`p-${index}`}
                    className={`leading-[1.8] text-[#2A156C]/90 ${
                      index === 0
                        ? "text-lg sm:text-xl font-medium text-[#2A156C]"
                        : "text-base sm:text-[17px]"
                    }`}
                  >
                    {block.text}
                  </p>
                );
              })}

              {/* Previous / Next Navigation */}
              <div className="mt-12 pt-8 border-t-2 border-[#2A156C] grid grid-cols-1 sm:grid-cols-2 gap-4">
                {prevArticle ? (
                  <Link
                    href={`/blogs/${prevArticle.slug}`}
                    className="group p-4 border-2 border-[#2A156C] hover:bg-[#2A156C] hover:text-[#FFFFFF] transition-colors"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider opacity-70 block mb-1">
                      ← Previous Story
                    </span>
                    <span
                      className="text-sm font-bold line-clamp-2 group-hover:text-[#D4FF33]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {prevArticle.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}

                {nextArticle && (
                  <Link
                    href={`/blogs/${nextArticle.slug}`}
                    className="group p-4 border-2 border-[#2A156C] hover:bg-[#2A156C] hover:text-[#FFFFFF] transition-colors sm:text-right"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider opacity-70 block mb-1">
                      Next Story →
                    </span>
                    <span
                      className="text-sm font-bold line-clamp-2 group-hover:text-[#D4FF33]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {nextArticle.title}
                    </span>
                  </Link>
                )}
              </div>
            </article>

            {/* Sticky Sidebar */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="lg:sticky lg:top-24 space-y-6">
                {/* On This Page TOC */}
                {headings.length > 0 && (
                  <div className="p-6 border-2 border-[#2A156C] bg-[#FFFFFF] shadow-purple-sm">
                    <h2
                      className="text-xs font-bold uppercase tracking-widest text-[#2A156C] mb-4 pb-2 border-b border-[#2A156C]/15"
                      style={{ fontFamily: "var(--font-pixel)" }}
                    >
                      On This Page
                    </h2>
                    <nav aria-label="Article Sections">
                      <ul className="space-y-2.5">
                        {headings.map((h) => (
                          <li key={h.id}>
                            <a
                              href={`#${h.id}`}
                              className="text-sm font-semibold text-[#2A156C]/80 hover:text-[#2A156C] hover:underline decoration-[#D4FF33] decoration-2 underline-offset-4 block leading-snug"
                            >
                              {h.text}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </div>
                )}

                {/* Event Callout Card */}
                <div className="p-6 bg-[#2A156C] text-[#FFFFFF] border-2 border-[#2A156C] shadow-lime-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-bold uppercase tracking-widest text-[#D4FF33]"
                      style={{ fontFamily: "var(--font-pixel)" }}
                    >
                      EVENT INFO
                    </span>
                    <TechnoraPixelMark className="w-5 h-3.5 text-[#D4FF33]" />
                  </div>
                  <div
                    className="text-xl font-bold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {EVENT_INFO.name}
                  </div>
                  <p className="text-sm text-[#FFFFFF]/85 leading-relaxed">
                    <strong>Dates:</strong> {EVENT_INFO.dates}
                    <br />
                    <strong>Venue:</strong> {EVENT_INFO.venue},{" "}
                    {EVENT_INFO.location}
                  </p>
                  <Link
                    href="/blogs"
                    className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-[#D4FF33] text-[#2A156C] text-sm font-bold hover:bg-[#FFFFFF] transition-colors"
                  >
                    All {ARTICLES.length} Journal Articles →
                  </Link>
                </div>

                {/* Keywords */}
                {article.keywords.length > 0 && (
                  <div className="p-6 border-2 border-[#2A156C] bg-[#FFFFFF]">
                    <h2
                      className="text-xs font-bold uppercase tracking-widest text-[#2A156C] mb-3"
                      style={{ fontFamily: "var(--font-pixel)" }}
                    >
                      Topics
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {article.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="px-2.5 py-1 bg-[#D4FF33] text-[#2A156C] text-xs font-bold"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Related Stories */}
      <section className="bg-pixel-grid text-[#FFFFFF] py-14 sm:py-20 border-t-4 border-[#D4FF33]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-8">
            <h2
              className="text-2xl sm:text-3xl font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Continue Reading
            </h2>
            <Link
              href="/blogs"
              className="text-sm font-bold text-[#D4FF33] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <ArticleCard key={item.slug} article={item} surface="dark" />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
