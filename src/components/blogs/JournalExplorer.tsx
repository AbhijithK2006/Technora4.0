"use client";

import React, { useMemo, useState } from "react";
import type { Article, ArticleCategory } from "@/data/articles";
import { ArticleCard } from "./ArticleCard";

const CATEGORIES: Array<"All" | ArticleCategory> = [
  "All",
  "Competitions",
  "Workshops",
  "Experiences",
  "Legacy & Leadership",
];

interface JournalExplorerProps {
  articles: Article[];
  surface?: "light" | "dark";
}

export function JournalExplorer({
  articles,
  surface = "light",
}: JournalExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ArticleCategory
  >("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesCat =
        selectedCategory === "All" || a.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.metaDescription.toLowerCase().includes(q) ||
        a.tag.toLowerCase().includes(q) ||
        a.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [articles, selectedCategory, query]);

  const isDark = surface === "dark";

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter articles by category">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-bold border-2 transition-all cursor-pointer ${
                  active
                    ? "bg-[#D4FF33] text-[#2A156C] border-[#2A156C] shadow-[3px_3px_0px_#2A156C]"
                    : isDark
                    ? "bg-[#2A156C] text-[#FFFFFF] border-[#FFFFFF]/30 hover:border-[#D4FF33] hover:text-[#D4FF33]"
                    : "bg-[#FFFFFF] text-[#2A156C] border-[#2A156C]/25 hover:border-[#2A156C]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="journal-search" className="sr-only">
            Search articles
          </label>
          <input
            id="journal-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, workshops..."
            className={`w-full px-4 py-2.5 text-sm font-medium border-2 focus:outline-none ${
              isDark
                ? "bg-[#2A156C] text-[#FFFFFF] placeholder:text-[#FFFFFF]/60 border-[#D4FF33]"
                : "bg-[#FFFFFF] text-[#2A156C] placeholder:text-[#2A156C]/50 border-[#2A156C] focus:shadow-[3px_3px_0px_#D4FF33]"
            }`}
          />
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
        <span className={isDark ? "text-[#D4FF33]" : "text-[#2A156C]/70"}>
          Showing {filtered.length} of {articles.length} articles
        </span>
        {(selectedCategory !== "All" || query.trim() !== "") && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
            className={`underline font-bold cursor-pointer ${
              isDark ? "text-[#FFFFFF]" : "text-[#2A156C]"
            }`}
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => (
            <ArticleCard key={article.slug} article={article} surface={surface} />
          ))}
        </div>
      ) : (
        <div
          className={`p-10 border-2 text-center ${
            isDark
              ? "border-[#D4FF33] bg-[#2A156C] text-[#FFFFFF]"
              : "border-[#2A156C] bg-[#FFFFFF] text-[#2A156C]"
          }`}
        >
          <p className="text-base font-bold mb-2">No matching articles found.</p>
          <p className="text-sm opacity-80 mb-4">
            Try clearing your search term or switching to another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
            className="px-4 py-2 bg-[#D4FF33] text-[#2A156C] text-sm font-bold border-2 border-[#2A156C] cursor-pointer"
          >
            Show All Articles
          </button>
        </div>
      )}
    </div>
  );
}
