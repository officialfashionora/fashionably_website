
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Article = {
  _id?: string;
  id?: string;
  title?: string;
  slug?: string;
  category?: string | { name?: string };
  status?: string;
  isPublished?: boolean;
  createdAt?: string;
  updatedAt?: string;
  description?: string;
  hero?: {
    image?: string;
    src?: string;
    alt?: string;
  } | string;
  featured?: boolean;
};

type StatusFilter = "All" | "Published" | "Draft";

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All");

  useEffect(() => {
    async function loadArticles() {
      try {
        const response = await fetch("/api/admin/articles");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load articles");
        }

        const data = Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.data?.articles)
            ? result.data.articles
            : [];

        setArticles(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    loadArticles();
  }, []);

  function getCategory(article: Article) {
    return typeof article.category === "string"
      ? article.category
      : article.category?.name || "Uncategorized";
  }

  function getStatus(article: Article): "Draft" | "Published" {
    return article.status?.toLowerCase() === "draft" ||
      article.isPublished === false
      ? "Draft"
      : "Published";
  }

  function getImage(article: Article) {
    if (typeof article.hero === "string") {
      return article.hero;
    }

    return article.hero?.image || article.hero?.src || "";
  }

  function getDate(article: Article) {
    const date = article.updatedAt || article.createdAt;

    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const categories = [
    "All",
    ...Array.from(new Set(articles.map(getCategory))).sort(),
  ];

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesSearch =
        article.title?.toLowerCase().includes(search.toLowerCase()) ||
        getCategory(article).toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" ||
        getCategory(article) === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        getStatus(article) === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [articles, search, categoryFilter, statusFilter]);

  const publishedCount = articles.filter(
    (article) => getStatus(article) === "Published"
  ).length;

  const draftCount = articles.filter(
    (article) => getStatus(article) === "Draft"
  ).length;

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#20231f] md:flex">

      {/* Editor Sidebar */}
      <aside className="w-full border-b border-[#e8e8e3] bg-white p-6 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <h1 className="text-2xl font-bold tracking-tight">
          fashionora<span className="text-[#a47b42]">.</span>
        </h1>

        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-gray-400">
          Editorial Workspace
        </p>

        <nav className="mt-10 space-y-2">
          <Link
            href="/admin"
            className="block rounded-lg px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-100"
          >
            Overview
          </Link>

          <Link
            href="/admin/articles"
            className="block rounded-lg bg-[#252a24] px-4 py-3 text-sm font-medium text-white"
          >
            Articles
          </Link>

          <Link
            href="/admin/web-stories"
            className="block rounded-lg px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-100 hover:text-black"
          >
            Web Stories
          </Link>

          <Link
            href="/admin/media"
            className="block rounded-lg px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-100 hover:text-black"
          >
            Media Library
          </Link>
        </nav>

        <div className="mt-12 border-t border-gray-100 pt-5">
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-black"
          >
            ← Back to Website
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="min-w-0 flex-1 p-5 md:p-10">

        {/* Page Header */}
        <header className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a47b42]">
              Content Studio / Library
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              Your stories.
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Create, organize and manage Fashionora editorial content.
            </p>
          </div>

          <Link
            href="/admin/articles/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#252a24] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#41483e]"
          >
            <span className="text-lg">+</span>
            Create Article
          </Link>
        </header>

        {/* Overview Statistics */}
        <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Stories"
            value={loading ? "—" : articles.length}
            detail="All editorial content"
          />

          <StatCard
            label="Published"
            value={loading ? "—" : publishedCount}
            detail="Live on Fashionora"
          />

          <StatCard
            label="Drafts"
            value={loading ? "—" : draftCount}
            detail="Waiting for publication"
          />
        </section>

        {/* Article Library */}
        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold">Article Library</h3>
              <p className="mt-1 text-sm text-gray-500">
                Explore and manage your editorial collection.
              </p>
            </div>

            <span className="text-xs text-gray-500">
              {filteredArticles.length} stories
            </span>
          </div>

          {/* Search and Filters */}
          <div className="mb-7 flex flex-col gap-3 lg:flex-row">
            <input
              type="search"
              placeholder="Search stories by title or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-[#e5e5df] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a47b42]"
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-[#e5e5df] bg-white px-4 py-3 text-sm outline-none focus:border-[#a47b42]"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All Categories" : category}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filters */}
          <div className="mb-7 flex flex-wrap gap-2">
            {(["All", "Published", "Draft"] as StatusFilter[]).map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-5 py-2 text-sm transition ${statusFilter === status
                    ? "bg-[#252a24] text-white"
                    : "border border-[#e5e5df] bg-white text-gray-600 hover:bg-gray-100"
                    }`}
                >
                  {status}
                </button>
              )
            )}
          </div>

          {/* Loading and Error */}
          {loading ? (
            <div className="rounded-xl border border-[#e9e9e4] bg-white p-12 text-center text-sm text-gray-500">
              Loading your stories...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-100 bg-white p-8 text-center text-sm text-red-600">
              {error}
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d8d8d0] bg-white p-12 text-center">
              <p className="text-lg font-medium">No stories found</p>
              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
            </div>
          ) : (

            /* Visual Article Cards */
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

              {filteredArticles.map((article, index) => {
                const status = getStatus(article);
                const image = getImage(article);
                const articleId = article._id || article.id;

                return (
                  <Link
                    key={articleId || index}
                    href={`/admin/articles/${articleId}/preview`}
                    className="block"
                  >
                    <article className="group overflow-hidden rounded-xl border border-[#e9e9e4] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg">


                      {/* Article Image */}
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#eae8e1]">
                        {image ? (
                          <img
                            src={image}
                            alt={
                              typeof article.hero === "object"
                                ? article.hero?.alt || article.title || "Article image"
                                : article.title || "Article image"
                            }
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-[#e9e6de]">
                            <span className="text-4xl font-serif text-[#a47b42]">
                              F.
                            </span>
                          </div>
                        )}

                        <span
                          className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-medium ${status === "Published"
                            ? "bg-white text-green-700"
                            : "bg-[#252a24] text-white"
                            }`}
                        >
                          {status}
                        </span>
                      </div>

                      {/* Article Details */}
                      <div className="p-5">
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#a47b42]">
                            {getCategory(article)}
                          </span>

                          {article.featured && (
                            <span className="text-xs text-gray-400">
                              Featured
                            </span>
                          )}
                        </div>

                        <h4 className="line-clamp-2 min-h-[3.5rem] text-lg font-semibold leading-snug">
                          {article.title || "Untitled Article"}
                        </h4>

                        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-gray-500">
                          {article.description || "No description added yet."}
                        </p>

                        <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                          <span className="text-xs text-gray-400">
                            Updated {getDate(article)}
                          </span>

                          <span className="text-xs font-medium text-[#a47b42]">
                            Article
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          )
          }
        </section>
      </main>
    </div >
  );
}

function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: number | string;
  detail: string;
}) {
  return (
    <div className="rounded-xl border border-[#e9e9e4] bg-white p-6 transition hover:shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-2 text-xs text-gray-400">{detail}</p>
    </div>
  );
}
