import type { MetadataRoute } from "next";
import { ARTICLES } from "@/data/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.technorafest.com";
  const now = new Date();

  const blogEntries: MetadataRoute.Sitemap = ARTICLES.map((article, idx) => ({
    url: `${baseUrl}/blogs/${article.slug}`,
    lastModified: now,
    changeFrequency: idx < 18 ? "weekly" : "monthly",
    priority: idx < 18 ? 0.8 : 0.7,
    images: [`${baseUrl}/images/technora-logo.jpg`],
  }));

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
      images: [`${baseUrl}/images/technora-logo.jpg`],
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
      images: [`${baseUrl}/images/technora-logo.jpg`],
    },
    ...blogEntries,
  ];
}
