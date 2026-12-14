import React from "react";
import Link from "next/link";
import type { Article } from "@/data/articles";

interface ArticleCardProps {
  article: Article;
  surface?: "light" | "dark";
}

export function ArticleCard({ article, surface = "light" }: ArticleCardProps) {
  const isDark = surface === "dark";

  return (
    <Link
      href={`/blogs/${article.slug}`}
      className={`group flex flex-col justify-between p-6 border-2 transition-all duration-150 ${
        isDark
          ? "bg-[#2A156C] border-[#D4FF33] text-[#FFFFFF] hover:-translate-y-1 shadow-lime-sm"
          : "bg-[#FFFFFF] border-[#2A156C] text-[#2A156C] hover:-translate-y-1 shadow-purple-sm hover:shadow-[6px_6px_0px_#D4FF33]"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span
            className="inline-block px-2.5 py-1 bg-[#D4FF33] text-[#2A156C] text-[11px] font-bold uppercase tracking-wider"
            style={{ fontFamily: "var(--font-pixel)" }}
          >
            {article.tag}
          </span>
          <span
            className={`text-xs font-semibold ${
              isDark ? "text-[#FFFFFF]/75" : "text-[#2A156C]/70"
            }`}
          >
            {article.readingMinutes} min read
          </span>
        </div>

        <h3
          className="text-xl font-bold leading-snug tracking-tight mb-3 group-hover:underline decoration-[#D4FF33] decoration-2 underline-offset-4"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {article.title}
        </h3>

        <p
          className={`text-sm leading-relaxed line-clamp-3 mb-5 ${
            isDark ? "text-[#FFFFFF]/80" : "text-[#2A156C]/80"
          }`}
        >
          {article.metaDescription}
        </p>
      </div>

      <div
        className={`pt-4 border-t flex items-center justify-between gap-3 ${
          isDark ? "border-[#FFFFFF]/15" : "border-[#2A156C]/15"
        }`}
      >
        <div className="flex flex-col">
          <span
            className={`text-[11px] uppercase tracking-wider font-semibold ${
              isDark ? "text-[#D4FF33]" : "text-[#2A156C]/65"
            }`}
          >
            {article.accentLabel}
          </span>
          <span className="text-sm font-bold">{article.featuredStat}</span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors ${
            isDark
              ? "bg-[#D4FF33] text-[#2A156C] group-hover:bg-[#FFFFFF]"
              : "bg-[#2A156C] text-[#FFFFFF] group-hover:bg-[#D4FF33] group-hover:text-[#2A156C]"
          }`}
        >
          Read
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5"
          >
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
