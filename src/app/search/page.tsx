import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SearchBox from "@/components/search/SearchBox";
import SearchProductCard, {
  type SearchProduct,
} from "@/components/search/SearchProductCard";
import { getArticles } from "@/lib/api";

export const metadata: Metadata = {
  title: "Search | Fashionora",
  description: "Search Fashionora stories and product edits.",
};

type SearchParams = Promise<{ q?: string | string[] }>;

type SearchArticle = {
  title: string;
  slug: string;
  category: string;
  tab?: string;
  description?: string;
  hero?: { image?: string; alt?: string };
};

type SearchData<T> = {
  items: T[];
  error?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSearchArticle(value: unknown): value is SearchArticle {
  if (!isRecord(value)) return false;
  const hero = value.hero;
  return (
    typeof value.title === "string" &&
    typeof value.slug === "string" &&
    typeof value.category === "string" &&
    (value.tab === undefined || typeof value.tab === "string") &&
    (value.description === undefined ||
      typeof value.description === "string") &&
    (hero === undefined ||
      (isRecord(hero) &&
        (hero.image === undefined || typeof hero.image === "string") &&
        (hero.alt === undefined || typeof hero.alt === "string")))
  );
}

function isSearchProduct(value: unknown): value is SearchProduct {
  return (
    isRecord(value) &&
    typeof value._id === "string" &&
    typeof value.name === "string" &&
    typeof value.price === "number" &&
    typeof value.currency === "string" &&
    (value.retailer === undefined || typeof value.retailer === "string") &&
    Array.isArray(value.images) &&
    value.images.every((image) => typeof image === "string")
  );
}

async function loadArticles(query: string): Promise<SearchData<SearchArticle>> {
  try {
    const result: unknown = await getArticles({ q: query, limit: 30 });
    if (!Array.isArray(result)) {
      throw new Error("The article service returned an unexpected response.");
    }
    return { items: result.filter(isSearchArticle) };
  } catch (error) {
    return {
      items: [],
      error:
        error instanceof Error ? error.message : "Unable to search stories.",
    };
  }
}

async function loadProducts(query: string): Promise<SearchData<SearchProduct>> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    return {
      items: [],
      error: "The product service is not configured.",
    };
  }

  try {
    const params = new URLSearchParams({ search: query });
    const response = await fetch(
      `${apiUrl}/api/public/products?${params.toString()}`,
      { cache: "no-store" }
    );
    const result: unknown = await response.json();
    if (!response.ok || !isRecord(result) || !Array.isArray(result.products)) {
      throw new Error(
        isRecord(result) && typeof result.message === "string"
          ? result.message
          : "Unable to search products."
      );
    }
    return { items: result.products.filter(isSearchProduct) };
  } catch (error) {
    return {
      items: [],
      error:
        error instanceof Error ? error.message : "Unable to search products.",
    };
  }
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = rawQuery?.trim().slice(0, 100) ?? "";

  const [articleResults, productResults] = query
    ? await Promise.all([loadArticles(query), loadProducts(query)])
    : [
        { items: [] as SearchArticle[] },
        { items: [] as SearchProduct[] },
      ];

  const articles = articleResults.items.filter(
    (article) => article.hero?.image
  );
  const products = productResults.items;
  const hasResults = articles.length + products.length > 0;

  return (
    <main className="min-h-[65vh] pb-16">
      <section className="border-b border-line bg-mist/70">
        <Container className="py-12 text-center sm:py-16 md:py-20">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
            Discover Fashionora
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl md:text-6xl">
            What are you looking for?
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
            Search stories, style ideas and product edits from across Fashionora.
          </p>
          <SearchBox query={query} />
          {!query ? (
            <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-2 text-xs">
              <span className="mr-1 text-muted">Try:</span>
              {["Fashion", "Beauty", "Wellness", "Travel"].map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-stone-300 bg-white px-3.5 py-2 text-stone-700 transition hover:border-stone-500 hover:text-black"
                >
                  {term}
                </Link>
              ))}
            </div>
          ) : null}
        </Container>
      </section>

      {query ? (
        <Container className="mt-9 md:mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
                Search results
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl">
                &ldquo;{query}&rdquo;
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted">
              {hasResults ? (
                <span>{articles.length + products.length} results</span>
              ) : null}
              <Link
                href="/search"
                className="underline underline-offset-4 transition hover:text-ink"
              >
                Clear search
              </Link>
            </div>
          </div>

          {articleResults.error || productResults.error ? (
            <div
              role="status"
              className="mt-5 border border-line bg-mist p-4 text-sm text-muted"
            >
              {[
                articleResults.error && `Stories: ${articleResults.error}`,
                productResults.error && `Products: ${productResults.error}`,
              ]
                .filter(Boolean)
                .join(" ")}
            </div>
          ) : null}

          {articles.length > 0 ? (
            <section aria-labelledby="story-results" className="mt-8">
              <h3
                id="story-results"
                className="text-xs font-medium uppercase tracking-[0.15em]"
              >
                Stories
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                  <Link
                    key={article.slug}
                    href={`/stories/${encodeURIComponent(article.slug)}`}
                    className="group min-w-0"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                      <Image
                        src={article.hero!.image!}
                        alt={article.hero?.alt || article.title}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                      {article.tab || article.category}
                    </p>
                    <h4 className="mt-1 font-display text-xl leading-snug group-hover:underline group-hover:underline-offset-4">
                      {article.title}
                    </h4>
                    {article.description ? (
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">
                        {article.description}
                      </p>
                    ) : null}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {products.length > 0 ? (
            <section aria-labelledby="product-results" className="mt-12">
              <h3
                id="product-results"
                className="text-xs font-medium uppercase tracking-[0.15em]"
              >
                Products
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => (
                  <SearchProductCard key={product._id} product={product} />
                ))}
              </div>
            </section>
          ) : null}

          {!hasResults && !articleResults.error && !productResults.error ? (
            <div className="py-16 text-center">
              <p className="font-display text-2xl">No results found</p>
              <p className="mt-2 text-sm text-muted">
                Try another search term or browse our latest stories.
              </p>
              <Link
                href="/fashion"
                className="mt-5 inline-block border-b border-ink pb-1 text-xs font-medium uppercase tracking-[0.12em]"
              >
                Explore Fashion
              </Link>
            </div>
          ) : null}
        </Container>
      ) : (
        <Container className="mt-10">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
            Explore popular topics
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Fashion", "Beauty", "Wellness", "Travel", "Trending"].map(
              (category) => (
                <Link
                  key={category}
                  href={`/${category.toLowerCase()}`}
                  className="border border-line bg-white px-4 py-2.5 text-xs transition hover:border-ink"
                >
                  {category}
                </Link>
              )
            )}
          </div>
        </Container>
      )}
    </main>
  );
}
