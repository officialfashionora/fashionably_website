
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { menu } from "@/data/navigation";
import { getAffiliateRedirectUrl } from "@/lib/productClick";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Article = {
  _id?: string;
  title: string;
  slug: string;
  category?: string;
  image?: string;
  featuredImage?: string;
  heroImage?: string;
};

type Product = {
  _id: string;
  name: string;
  brand?: string;
  price?: number;
  currency?: string;
  images?: (string | { url?: string; src?: string })[];
};

type Suggestion =
  | { type: "topic"; label: string }
  | { type: "article"; article: Article }
  | { type: "product"; product: Product }
  | { type: "search"; label: string };

const popularTopics = menu.map((item) => item.label);

function getImageUrl(value: unknown): string {
  if (typeof value === "string") return value;

  if (value && typeof value === "object") {
    const image = value as { url?: string; src?: string };
    return image.url || image.src || "";
  }

  return "";
}

export default function SearchBox({ query }: { query: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [value, setValue] = useState(query);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [articles, setArticles] = useState<Article[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch matching articles and products as the user types.
  useEffect(() => {
    const term = value.trim();

    if (term.length < 2) {
      setArticles([]);
      setProducts([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      if (!API_URL) return;

      setLoading(true);

      try {
        const articleUrl = new URL(
          "/api/articles",
          API_URL
        );
        articleUrl.searchParams.set("q", term);
        articleUrl.searchParams.set("limit", "5");

        const productUrl = new URL(
          "/api/public/products",
          API_URL
        );
        productUrl.searchParams.set("search", term);

        const [articleResponse, productResponse] = await Promise.all([
          fetch(articleUrl.toString(), {
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(productUrl.toString(), {
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);

        if (!articleResponse.ok || !productResponse.ok) {
          throw new Error("Search request failed");
        }

        const [articlePayload, productPayload] = await Promise.all([
          articleResponse.json(),
          productResponse.json(),
        ]);

        const articleData = Array.isArray(articlePayload.data)
          ? articlePayload.data
          : Array.isArray(articlePayload.articles)
            ? articlePayload.articles
            : [];

        const productData = Array.isArray(productPayload.products)
          ? productPayload.products
          : [];

        setArticles(articleData.slice(0, 5));
        setProducts(productData.slice(0, 5));
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setArticles([]);
        setProducts([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  const options = useMemo<Suggestion[]>(() => {
    const term = value.trim();

    if (!term) {
      return popularTopics.slice(0, 6).map((label) => ({
        type: "topic",
        label,
      }));
    }

    if (term.length < 2) {
      return [{ type: "search", label: term }];
    }

    return [
      ...articles.map((article) => ({
        type: "article" as const,
        article,
      })),
      ...products.map((product) => ({
        type: "product" as const,
        product,
      })),
      { type: "search" as const, label: term },
    ];
  }, [value, articles, products]);

  function search(term = value) {
    const normalized = term.trim();

    if (!normalized) {
      setOpen(true);
      inputRef.current?.focus();
      return;
    }

    setOpen(false);
    router.push(
      `/search?q=${encodeURIComponent(normalized.slice(0, 100))}`
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    search();
  }

  async function openProduct(product: Product) {
    setOpen(false);

    try {
      const redirectUrl = await getAffiliateRedirectUrl(product._id);
      window.location.assign(redirectUrl);
    } catch (error) {
      console.error("Unable to open affiliate product:", error);
    }
  }

  function selectOption(option: Suggestion) {
    if (option.type === "article") {
      setOpen(false);
      router.push(`/stories/${encodeURIComponent(option.article.slug)}`);
      return;
    }

    if (option.type === "product") {
      void openProduct(option.product);
      return;
    }

    search(option.label);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }

    if (!open || options.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % options.length);
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(
        (index) => (index - 1 + options.length) % options.length
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const option = options[activeIndex];

      if (option) selectOption(option);
    }
  }

  return (
    <div className="relative mx-auto mt-7 w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="relative z-20 flex items-center border border-white/50 bg-white transition-all duration-300 focus-within:border-white focus-within:ring-2 focus-within:ring-white/20"
      >
        <div className="flex h-14 w-12 shrink-0 items-center justify-center text-neutral-500 sm:h-16 sm:w-14">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="10.8"
              cy="10.8"
              r="6.8"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="m16 16 4.2 4.2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <label htmlFor="site-search" className="sr-only">
          Search Fashionora
        </label>

        <input
          ref={inputRef}
          id="site-search"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="fashionora-search-options"
          autoComplete="off"
          value={value}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setValue(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search fashion, beauty, trends..."
          className="h-14 min-w-0 flex-1 bg-transparent pr-2 text-sm text-black outline-none placeholder:text-neutral-400 sm:h-16 sm:text-base"
        />

        {value && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setActiveIndex(0);
              setOpen(true);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="flex h-10 w-9 shrink-0 items-center justify-center text-xl text-neutral-400 transition hover:text-black"
          >
            ×
          </button>
        )}

        <button
          type="submit"
          className="mr-1 flex h-12 shrink-0 items-center gap-2 bg-black px-5 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition hover:bg-neutral-700 sm:mr-1.5 sm:h-14 sm:px-8"
        >
          Search
          <span aria-hidden="true">→</span>
        </button>
      </form>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close search suggestions"
            tabIndex={-1}
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div
            id="fashionora-search-options"
            role="listbox"
            aria-label="Search suggestions"
            className="absolute left-0 right-0 top-full z-30 mt-2 max-h-[420px] overflow-y-auto border border-neutral-200 bg-white py-3 text-left shadow-[0_14px_35px_rgba(0,0,0,0.12)]"
          >
            <p className="px-5 pb-3 text-[9px] font-medium uppercase tracking-[0.2em] text-neutral-400">
              {value.trim() ? "Search results" : "Explore Fashionora"}
            </p>

            {loading && (
              <p className="px-5 py-4 text-xs text-neutral-400">
                Finding matching stories and products...
              </p>
            )}

            {!loading &&
              value.trim().length >= 2 &&
              articles.length === 0 &&
              products.length === 0 && (
                <p className="px-5 py-4 text-sm text-neutral-500">
                  No matching stories or products found.
                </p>
              )}

            {options.map((option, index) => {
              const isActive = index === activeIndex;

              if (option.type === "article") {
                const article = option.article;
                const image =
                  article.image ||
                  article.featuredImage ||
                  article.heroImage;

                return (
                  <button
                    key={`article-${article.slug}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectOption(option)}
                    className={`flex w-full items-center gap-3 px-5 py-3 text-left transition ${
                      isActive ? "bg-neutral-50" : "hover:bg-neutral-50"
                    }`}
                  >
                    {image ? (
                      <img
                        src={image}
                        alt=""
                        className="h-12 w-12 shrink-0 object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-neutral-100 text-neutral-400">
                        <span aria-hidden="true">↗</span>
                      </span>
                    )}

                    <span className="min-w-0 flex-1">
                      <span className="mb-1 block text-[9px] uppercase tracking-[0.15em] text-neutral-400">
                        Story{article.category ? ` · ${article.category}` : ""}
                      </span>
                      <span className="block line-clamp-2 text-sm text-neutral-800">
                        {article.title}
                      </span>
                    </span>

                    <span className="text-xs text-neutral-300">→</span>
                  </button>
                );
              }

              if (option.type === "product") {
                const product = option.product;
                const image = getImageUrl(product.images?.[0]);

                return (
                  <button
                    key={`product-${product._id}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectOption(option)}
                    className={`flex w-full items-center gap-3 px-5 py-3 text-left transition ${
                      isActive ? "bg-neutral-50" : "hover:bg-neutral-50"
                    }`}
                  >
                    {image ? (
                      <img
                        src={image}
                        alt=""
                        className="h-12 w-12 shrink-0 object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-neutral-100 text-neutral-400">
                        ◇
                      </span>
                    )}

                    <span className="min-w-0 flex-1">
                      <span className="mb-1 block text-[9px] uppercase tracking-[0.15em] text-neutral-400">
                        Product{product.brand ? ` · ${product.brand}` : ""}
                      </span>
                      <span className="block line-clamp-2 text-sm text-neutral-800">
                        {product.name}
                      </span>
                    </span>

                    <span className="text-xs text-neutral-300">→</span>
                  </button>
                );
              }

              const label =
                option.type === "topic" ? option.label : option.label;

              return (
                <button
                  key={`${option.type}-${label}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectOption(option)}
                  className={`flex w-full items-center gap-4 px-5 py-3 text-left text-sm transition ${
                    isActive
                      ? "bg-neutral-50 text-black"
                      : "text-neutral-600 hover:bg-neutral-50 hover:text-black"
                  }`}
                >
                  <span className="text-neutral-400">
                    {option.type === "search" ? "⌕" : "↗"}
                  </span>

                  <span className="flex-1">
                    {option.type === "search"
                      ? `View all results for “${label}”`
                      : label}
                  </span>

                  <span className="text-xs text-neutral-300">→</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
