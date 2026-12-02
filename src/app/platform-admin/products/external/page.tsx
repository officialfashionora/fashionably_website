
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Product = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand?: string;
  category: string;
  images: string[];
  price: number;
  originalPrice?: number;
  currency: string;
  retailer?: string;
  affiliateUrl?: string;
  status: "draft" | "published" | "inactive";
  createdAt?: string;
};

type StatusFilter = "all" | "published" | "draft" | "inactive";

type ApiResponse = {
  products?: Product[];
  message?: string;
};

const PAGE_SIZE = 10;

export default function ExternalAffiliateProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [retailer, setRetailer] = useState("all");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/platform-admin/products?productType=external_affiliate",
        { cache: "no-store" }
      );

      const data: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load products");
      }

      setProducts(data.products || []);
      const savedNotice = window.sessionStorage.getItem(
        "externalProductsNotice"
      );
      if (savedNotice) {
        setNotice(savedNotice);
        window.sessionStorage.removeItem("externalProductsNotice");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const publishedCount = products.filter(
    (p) => p.status === "published"
  ).length;

  const draftCount = products.filter(
    (p) => p.status === "draft"
  ).length;

  const inactiveCount = products.filter(
    (p) => p.status === "inactive"
  ).length;

  const retailers = useMemo(
    () =>
      [...new Set(
        products.map((p) => p.retailer).filter(Boolean)
      )] as string[],
    [products]
  );

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    const result = products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchText) ||
        (product.brand || "").toLowerCase().includes(searchText);

      const matchesRetailer =
        retailer === "all" || product.retailer === retailer;

      const matchesCategory =
        category === "all" || product.category === category;

      const matchesStatus =
        status === "all" || product.status === status;

      return (
        matchesSearch &&
        matchesRetailer &&
        matchesCategory &&
        matchesStatus
      );
    });

    return result.sort((a, b) => {
      if (sort === "oldest") {
        return (
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
        );
      }

      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;

      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    });
  }, [products, search, retailer, category, status, sort]);

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function clearFilters() {
    setSearch("");
    setRetailer("all");
    setCategory("all");
    setStatus("all");
    setSort("newest");
    setCurrentPage(1);
  }

  useEffect(() => {
    setCurrentPage(1);
  }, [search, retailer, category, status, sort]);

  return (
    <main className="min-h-screen bg-white px-5 py-8 text-black sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/platform-admin"
            className="text-gray-500 hover:text-black"
          >
            Platform Admin
          </Link>
          <span className="text-gray-300">/</span>
          <Link
            href="/platform-admin/products"
            className="text-gray-500 hover:text-black"
          >
            Product Management
          </Link>
          <span className="text-gray-300">/</span>
          <span>External Affiliate Products</span>
        </div>

        {/* Header */}
        <section className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-gray-500">
              Product Catalogue
            </p>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              External Affiliate Products
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500">
              Manage products from Amazon, Flipkart, Myntra and
              other external affiliate retailers.
            </p>
          </div>

          <Link
            href="/platform-admin/products/new"
            className="inline-flex items-center justify-center bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            <span className="mr-2 text-lg">+</span>
            Add Product
          </Link>
        </section>

        {/* Error message */}
        {error && (
          <div className="mb-6 flex items-center justify-between border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="ml-4 font-semibold"
            >
              ×
            </button>
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mb-6 border border-green-200 bg-green-50 p-4 text-sm text-green-800"
          >
            {notice}
          </div>
        )}

        {/* Statistics */}
        <section className="mb-9">
          <div className="mb-4">
            <h2 className="text-base font-semibold">Product Overview</h2>
            <p className="mt-1 text-sm text-gray-500">
              Overview of your external affiliate catalogue.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              title="Total Products"
              value={products.length}
              loading={loading}
            />
            <StatCard
              title="Published"
              value={publishedCount}
              loading={loading}
            />
            <StatCard
              title="Drafts"
              value={draftCount}
              loading={loading}
            />
            <StatCard
              title="Inactive"
              value={inactiveCount}
              loading={loading}
            />
          </div>
        </section>

        {/* Status Tabs */}
        <section className="mb-6 border-b border-gray-200">
          <div className="flex gap-6 overflow-x-auto">
            {([
              { value: "all", label: "All Products", count: products.length },
              { value: "published", label: "Published", count: publishedCount },
              { value: "draft", label: "Drafts", count: draftCount },
              { value: "inactive", label: "Inactive", count: inactiveCount },
            ] as { value: StatusFilter; label: string; count: number }[]).map(
              (tab) => (
                <button
                  key={tab.value}
                  onClick={() => setStatus(tab.value)}
                  className={`flex shrink-0 items-center gap-2 border-b-2 px-1 pb-4 text-sm transition ${
                    status === tab.value
                      ? "border-black font-semibold text-black"
                      : "border-transparent text-gray-500 hover:text-black"
                  }`}
                >
                  {tab.label}
                  <span className="text-xs text-gray-400">
                    {tab.count}
                  </span>
                </button>
              )
            )}
          </div>
        </section>

        {/* Search and Filters */}
        <section className="mb-6 border border-gray-200 p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold">Search and Filters</h2>
            <p className="mt-1 text-xs text-gray-500">
              Find and organize your products.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or brand..."
              className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />

            <select
              value={retailer}
              onChange={(e) => setRetailer(e.target.value)}
              className="w-full border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            >
              <option value="all">All Retailers</option>
              {retailers.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            >
              <option value="all">All Categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              Showing {filteredProducts.length} of {products.length} products
            </p>

            <button
              onClick={clearFilters}
              className="text-xs font-semibold underline underline-offset-4"
            >
              Clear filters
            </button>
          </div>
        </section>

        {/* Product Cards */}
        <section className="border border-gray-200">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold">
                {status === "all"
                  ? "All Products"
                  : status === "draft"
                    ? "Draft Products"
                    : `${status.charAt(0).toUpperCase()}${status.slice(1)} Products`}
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Manage your external retailer products.
              </p>
            </div>

            <button
              onClick={loadProducts}
              disabled={loading}
              className="border border-gray-200 px-4 py-2 text-xs font-medium transition hover:border-black disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading products...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-base font-medium">No products found</p>
              <p className="mt-2 text-sm text-gray-500">
                Try changing your filters or add a new product.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <article
                    key={product._id}
                    className="group overflow-hidden border border-gray-200 bg-white transition duration-300 hover:border-gray-400 hover:shadow-md"
                  >
                    {/* Image */}
                    <Link
                      href={`/platform-admin/products/external/${product._id}`}
                      className="relative block aspect-[4/3] overflow-hidden bg-[#f4f4f2]"
                    >
                      {product.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl text-gray-300">
                          ◇
                        </div>
                      )}

                      <div className="absolute left-3 top-3">
                        <StatusBadge status={product.status} />
                      </div>
                    </Link>

                    {/* Product information */}
                    <div className="p-4">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gray-500">
                            {product.brand || "Unbranded"}
                          </p>

                          <Link
                            href={`/platform-admin/products/external/${product._id}`}
                            className="mt-1 block text-base font-semibold leading-6 hover:underline"
                          >
                            {product.name}
                          </Link>
                        </div>

                        <span className="shrink-0 bg-[#f4f4f2] px-2 py-1 text-[10px] text-gray-600">
                          {product.category}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
                        <div>
                          <p className="text-base font-semibold">
                            {product.currency || "INR"}{" "}
                            {product.price.toLocaleString("en-IN")}
                          </p>

                          {product.originalPrice != null && (
                            <p className="mt-1 text-xs text-gray-400 line-through">
                              {product.currency || "INR"}{" "}
                              {product.originalPrice.toLocaleString("en-IN")}
                            </p>
                          )}
                        </div>

                        <p className="text-xs text-gray-500">
                          {product.retailer || "No retailer"}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="mt-4">
                        <Link
                          href={`/platform-admin/products/external/${product._id}`}
                          className="flex items-center justify-center border border-black px-3 py-2.5 text-xs font-semibold transition hover:bg-black hover:text-white"
                        >
                          View Product
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-4">
                  <p className="text-xs text-gray-500">
                    Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                    {Math.min(
                      currentPage * PAGE_SIZE,
                      filteredProducts.length
                    )}{" "}
                    of {filteredProducts.length} products
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
                      disabled={currentPage === 1}
                      className="border border-gray-200 px-3 py-2 text-xs disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span className="px-2 text-xs">
                      {currentPage} / {totalPages}
                    </span>

                    <button
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.min(totalPages, page + 1)
                        )
                      }
                      disabled={currentPage === totalPages}
                      className="border border-gray-200 px-3 py-2 text-xs disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* Footer */}
        <div className="mt-8 border-t border-gray-200 pt-5">
          <p className="text-xs text-gray-400">
            Fashionora Platform Administration · External Affiliate Products
          </p>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  loading,
}: {
  title: string;
  value: number;
  loading: boolean;
}) {
  return (
    <div className="border border-gray-200 p-5 transition hover:border-gray-400">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-4 text-3xl font-semibold tracking-tight">
        {loading ? "—" : value}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: Product["status"] }) {
  const styles = {
    draft: "bg-gray-100 text-gray-600",
    published: "bg-green-50 text-green-700",
    inactive: "bg-amber-50 text-amber-800",
  };

  return (
    <span
      className={`inline-block px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider ${styles[status]}`}
    >
      {status}
    </span>
  );
}
