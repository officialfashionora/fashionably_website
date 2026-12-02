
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
  trending?: boolean;
  webStory?: boolean;
  storySlides?: {
    image?: string;
    heading?: string;
    text?: string;
  }[];
  pieces?: number;
};

type StatusFilter = "All" | "Published" | "Draft";

function getCategory(article: Article) {
  return typeof article.category === "string"
    ? article.category
    : article.category?.name || "Uncategorized";
}

function getStatus(article: Article): "Draft" | "Published" {
  const status = article.status?.toLowerCase();

  if (status === "published") return "Published";
  if (status === "draft") return "Draft";
  return article.isPublished === true ? "Published" : "Draft";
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

export default function WebStoriesPage() {
  const [stories, setStories] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All");

  useEffect(() => {
    async function loadStories() {
      try {
        const response = await fetch("/api/admin/web-stories");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load Web Stories"
          );
        }

        const data = Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.data?.articles)
            ? result.data.articles
            : [];

        const webStories = data.filter(
          (article: Article) => article.webStory === true
        );

        setStories(webStories);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    loadStories();
  }, []);

  const filteredStories = useMemo(() => {
    return stories.filter((story) => {
      const matchesSearch = story.title
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        getStatus(story) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [stories, search, statusFilter]);

  const publishedCount = stories.filter(
    (story) => getStatus(story) === "Published"
  ).length;

  const draftCount = stories.filter(
    (story) => getStatus(story) === "Draft"
  ).length;

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#20231f] md:flex">

      {/* Sidebar */}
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
            className="block rounded-lg px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-100"
          >
            Articles
          </Link>

          <Link
            href="/admin/web-stories"
            className="block rounded-lg bg-[#252a24] px-4 py-3 text-sm font-medium text-white"
          >
            Web Stories
          </Link>

          <div className="rounded-lg px-4 py-3 text-sm text-gray-400">
            Media Library
          </div>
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

        {/* Header */}
        <header className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a47b42]">
              Content Studio / Web Stories
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              Visual stories.
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Create, organize and manage Fashionora Web Stories.
            </p>
          </div>

          <Link
            href="/admin/web-stories/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#252a24] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#41483e]"
          >
            <span className="text-lg">+</span>
            Create Web Story
          </Link>
        </header>

        {/* Statistics */}
        <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Web Stories"
            value={loading ? "—" : stories.length}
            detail="All visual stories"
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

        {/* Web Stories Library */}
        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold">
                Web Stories Library
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Explore and manage your visual storytelling collection.
              </p>
            </div>

            <span className="text-xs text-gray-500">
              {filteredStories.length} stories
            </span>
          </div>

          {/* Search */}
          <div className="mb-7 flex flex-col gap-3 lg:flex-row">
            <input
              type="search"
              placeholder="Search Web Stories by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-[#e5e5df] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a47b42]"
            />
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

          {/* Loading / Error / Empty */}
          {loading ? (
            <div className="rounded-xl border border-[#e9e9e4] bg-white p-12 text-center text-sm text-gray-500">
              Loading Web Stories...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-100 bg-white p-8 text-center text-sm text-red-600">
              {error}
            </div>
          ) : filteredStories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d8d8d0] bg-white p-12 text-center">
              <p className="text-lg font-medium">
                No Web Stories found
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Create your first Web Story or change your search filters.
              </p>

              <Link
                href="/admin/web-stories/new"
                className="mt-5 inline-flex rounded-lg bg-[#252a24] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#41483e]"
              >
                + Create Web Story
              </Link>
            </div>
          ) : (
            /* Web Story Cards */
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
              {filteredStories.map((story, index) => {
                const status = getStatus(story);
                const image = getImage(story);
                const storyId = story._id || story.id;

                return (
                  <article
                    key={storyId || index}
                    className="group overflow-hidden rounded-xl border border-[#e9e9e4] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    {/* Story Cover */}
                    <Link
                      href={`/admin/web-stories/${storyId}`}
                      className="block"
                    >
                      <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#eae8e1]">
                        {image ? (
                          <img
                            src={image}
                            alt={
                              typeof story.hero === "object"
                                ? story.hero?.alt ||
                                story.title ||
                                "Web Story cover"
                                : story.title || "Web Story cover"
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

                        <span className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
                          {story.storySlides?.length || story.pieces || 0} slides
                        </span>
                      </div>
                    </Link>

                    {/* Story Details */}
                    <div className="p-4 sm:p-5">
                      <div className="mb-3">
                        <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#a47b42]">
                          {getCategory(story)}
                        </span>
                      </div>

                      <h4 className="line-clamp-2 min-h-[3.5rem] text-lg font-semibold leading-snug">
                        {story.title || "Untitled Web Story"}
                      </h4>

                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-gray-500">
                        {story.description ||
                          "No description added yet."}
                      </p>

                      <div className="mt-4 border-t border-gray-100 pt-4">
                        <p className="mb-3 text-xs text-gray-400">
                          Updated {getDate(story)}
                        </p>

                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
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

      <p className="mt-3 text-3xl font-semibold tracking-tight">
        {value}
      </p>

      <p className="mt-2 text-xs text-gray-400">
        {detail}
      </p>
    </div>
  );
}
