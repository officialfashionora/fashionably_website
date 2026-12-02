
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
  webStory?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type AdminContentResponse = {
  data?: Article[] | { articles?: Article[] };
  message?: string;
};

export default function AdminDashboard() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchArticles() {
      try {
        const [articlesResponse, storiesResponse] = await Promise.all([
          fetch("/api/admin/articles", { cache: "no-store" }),
          fetch("/api/admin/web-stories", { cache: "no-store" }),
        ]);
        const [articlesResult, storiesResult] = (await Promise.all([
          articlesResponse.json(),
          storiesResponse.json(),
        ])) as [AdminContentResponse, AdminContentResponse];

        if (!articlesResponse.ok || !storiesResponse.ok) {
          throw new Error(
            articlesResult.message ||
            storiesResult.message ||
            "Unable to load dashboard content."
          );
        }

        const articleData = Array.isArray(articlesResult.data)
          ? articlesResult.data
          : articlesResult.data?.articles || [];
        const webStoryData = Array.isArray(storiesResult.data)
          ? storiesResult.data
          : storiesResult.data?.articles || [];

        setArticles(
          [...articleData, ...webStoryData].sort((left, right) => {
            const leftDate = left.updatedAt || left.createdAt || "";
            const rightDate = right.updatedAt || right.createdAt || "";
            return rightDate.localeCompare(leftDate);
          })
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchArticles();
  }, []);

  const published = articles.filter(
    (article) =>
      article.status?.toLowerCase() === "published" ||
      article.isPublished === true
  ).length;

  const drafts = articles.filter(
    (article) =>
      article.status?.toLowerCase() === "draft" ||
      (!article.status && !article.isPublished)
  ).length;

  const filteredArticles = useMemo(
    () =>
      articles.filter((article) =>
        article.title?.toLowerCase().includes(search.toLowerCase())
      ),
    [articles, search]
  );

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
            className="block rounded-lg bg-[#252a24] px-4 py-3 text-sm font-medium text-white"
          >
            Dashboard
          </Link>

          <Link
            href="/admin/articles"
            className="block rounded-lg px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-100 hover:text-black"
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
          <Link href="/" className="text-sm text-gray-500 hover:text-black">
            ← Back to Website
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 md:p-10">

        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">Editorial Workspace / Overview</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              Dashboard
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Manage your stories and editorial content.
            </p>
          </div>

          <div className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm">
            Editor Workspace
          </div>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Content"
            value={loading ? "..." : articles.length}
            description="Articles and Web Stories"
          />

          <StatCard
            title="Published"
            value={loading ? "..." : published}
            description="Live on Fashionora"
          />

          <StatCard
            title="Drafts"
            value={loading ? "..." : drafts}
            description="Waiting for publication"
          />
        </section>

        {/* Article Management */}
        <section className="mt-10 rounded-xl border border-[#e9e9e4] bg-white">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-6">
            <div>
              <h3 className="text-lg font-semibold">Recent Content</h3>
              <p className="mt-1 text-sm text-gray-500">
                Articles and Web Stories across your workspace.
              </p>
            </div>

            <input
              type="search"
              placeholder="Search content..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-[#a47b42] sm:w-64"
            />
          </div>

          {loading ? (
            <p className="p-8 text-sm text-gray-500">
              Loading content...
            </p>
          ) : error ? (
            <p className="p-8 text-sm text-red-600">{error}</p>
          ) : filteredArticles.length === 0 ? (
            <p className="p-8 text-sm text-gray-500">
              No content found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#fafaf8] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Article</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredArticles.map((article, index) => {
                    const isPublished =
                      article.status?.toLowerCase() === "published" ||
                      article.isPublished === true;

                    const category =
                      typeof article.category === "string"
                        ? article.category
                        : article.category?.name || "Uncategorized";

                    return (
                      <tr
                        key={article._id || article.id || index}
                        className="hover:bg-[#fafaf8]"
                      >
                        <td className="px-6 py-5 font-medium">
                          {article.title || "Untitled article"}
                        </td>

                        <td className="px-6 py-5 text-gray-500">
                          {article.webStory ? "Web Story" : "Article"}
                        </td>

                        <td className="px-6 py-5 text-gray-500">
                          {category}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs ${isPublished
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-700"
                              }`}
                          >
                            {isPublished ? "Published" : "Draft"}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-gray-500">
                          {article.updatedAt || article.createdAt
                            ? new Date(
                              article.updatedAt || article.createdAt!
                            ).toLocaleDateString()
                            : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: number | string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-[#e9e9e4] bg-white p-6">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-4 text-3xl font-semibold">{value}</p>
      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}
