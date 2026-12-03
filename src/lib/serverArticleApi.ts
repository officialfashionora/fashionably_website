import "server-only";

import { cacheLife } from "next/cache";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ArticleFilters = {
  category?: string;
  tab?: string;
  featured?: boolean;
  trending?: boolean;
  webStory?: boolean;
  latestPerCategory?: boolean;
  q?: string;
  limit?: number;
};

export async function getRequestArticleBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");

  try {
    const response = await fetch(
      `${API_URL}/api/articles/${encodeURIComponent(slug)}`
    );

    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Failed to fetch article");

    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error("Unable to load article data during rendering.", error);
    return null;
  }
}

export async function getRequestArticles(filters: ArticleFilters = {}) {
  "use cache";
  cacheLife("minutes");

  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.tab) params.set("tab", filters.tab);
  if (filters.featured) params.set("featured", "true");
  if (filters.trending) params.set("trending", "true");
  if (filters.webStory) params.set("webStory", "true");
  if (filters.latestPerCategory) params.set("latestPerCategory", "true");
  if (filters.q) params.set("q", filters.q);
  if (filters.limit) params.set("limit", String(filters.limit));

  try {
    const response = await fetch(
      `${API_URL}/api/articles?${params.toString()}`
    );

    if (!response.ok) throw new Error("Failed to fetch articles");

    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error("Unable to load article listings during rendering.", error);
    return [];
  }
}
