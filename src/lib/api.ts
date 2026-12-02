const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getHomeData() {
  const response = await fetch(`${API_URL}/api/home`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch homepage data");
  }

  return response.json();
}

export async function getArticleBySlug(slug: string) {
  const response = await fetch(
    `${API_URL}/api/articles/${encodeURIComponent(slug)}`,
    {
      cache: "no-store",
    }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to fetch article");
  }

  const result = await response.json();

  return result.data;
}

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

export async function getArticles(filters: ArticleFilters = {}) {
  const params = new URLSearchParams();

  if (filters.category) params.set("category", filters.category);
  if (filters.tab) params.set("tab", filters.tab);
  if (filters.featured) params.set("featured", "true");
  if (filters.trending) params.set("trending", "true");
  if (filters.webStory) params.set("webStory", "true");
  if (filters.latestPerCategory) {
    params.set("latestPerCategory", "true");
  }
  if (filters.q) params.set("q", filters.q);
  if (filters.limit) params.set("limit", String(filters.limit));

  const response = await fetch(
    `${API_URL}/api/articles?${params.toString()}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch articles");
  }

  const result = await response.json();

  return result.data;
}
