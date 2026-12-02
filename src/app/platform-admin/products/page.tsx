
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Product = {
  _id: string;
  productType: "external_affiliate" | "fashionora";
  status: "draft" | "published" | "inactive";
};

type ApiResponse = {
  products?: Product[];
  count?: number;
  message?: string;
};

export default function ProductManagementPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);

        const response = await fetch("/api/platform-admin/products", {
          cache: "no-store",
        });

        const data: ApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load products");
        }

        setProducts(data.products || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const externalProducts = products.filter(
    (product) => product.productType === "external_affiliate"
  );

  const fashionoraProducts = products.filter(
    (product) => product.productType === "fashionora"
  );

  const publishedProducts = products.filter(
    (product) => product.status === "published"
  );

  const draftProducts = products.filter(
    (product) => product.status === "draft"
  );

  const inactiveProducts = products.filter(
    (product) => product.status === "inactive"
  );

  return (
    <main className="min-h-screen bg-white px-5 py-8 text-black sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/platform-admin"
            className="text-sm text-gray-500 transition hover:text-black"
          >
            Platform Admin
          </Link>

          <span className="mx-2 text-gray-300">/</span>

          <span className="text-sm text-black">
            Product Management
          </span>
        </div>

        {/* Page Header */}
        <section className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-gray-500">
              Fashionora Administration
            </p>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Product Management
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500">
              Manage and organize the products displayed across
              the Fashionora platform.
            </p>
          </div>

          <Link
            href="/platform-admin/products/external"
            className="inline-flex items-center justify-center bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Manage External Products
            <span className="ml-3">→</span>
          </Link>
        </section>

        {/* Statistics */}
        <section className="mb-12">
          <div className="mb-5">
            <h2 className="text-base font-semibold">
              Product Overview
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Current product catalogue statistics.
            </p>
          </div>

          {error && (
            <div className="mb-4 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total Products"
              value={products.length}
              loading={loading}
              description="Across all product types"
            />

            <StatCard
              title="External Affiliate"
              value={externalProducts.length}
              loading={loading}
              description="Products from external retailers"
            />

            <StatCard
              title="Published"
              value={publishedProducts.length}
              loading={loading}
              description="Currently published products"
            />

            <StatCard
              title="Drafts"
              value={draftProducts.length}
              loading={loading}
              description="Products saved as drafts"
            />

            <StatCard
              title="Inactive"
              value={inactiveProducts.length}
              loading={loading}
              description="Hidden from the public website"
            />
          </div>
        </section>

        {/* Product Categories */}
        <section>
          <div className="mb-5">
            <h2 className="text-base font-semibold">
              Product Categories
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Choose which type of products you want to manage.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

            {/* External Affiliate Products */}
            <Link
              href="/platform-admin/products/external"
              className="group border border-gray-200 bg-white transition duration-300 hover:border-black"
            >
              <div className="relative flex h-52 items-center justify-center overflow-hidden bg-[#f4f4f2]">
                <div className="text-center transition duration-300 group-hover:scale-105">
                  <div className="mb-4 text-5xl">↗</div>
                  <p className="text-xs uppercase tracking-[0.25em] text-gray-500">
                    External Retailers
                  </p>
                </div>

                <span className="absolute right-5 top-5 border border-gray-300 bg-white px-3 py-1 text-[10px] uppercase tracking-wider">
                  Active Section
                </span>
              </div>

              <div className="p-6 sm:p-8">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xl font-semibold">
                    External Affiliate Products
                  </h3>

                  <span className="text-xl transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>

                <p className="max-w-md text-sm leading-6 text-gray-500">
                  Manage products listed from Amazon, Flipkart,
                  Myntra and other external affiliate retailers.
                </p>

                <div className="mt-7 flex items-center justify-between border-t border-gray-100 pt-5">
                  <span className="text-sm text-gray-600">
                    {loading
                      ? "Loading..."
                      : `${externalProducts.length} products`}
                  </span>

                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Manage Products
                  </span>
                </div>
              </div>
            </Link>

            {/* Fashionora Products */}
            <Link
              href="/platform-admin/products/fashionora"
              className="group border border-gray-200 bg-white transition duration-300 hover:border-black"
            >
              <div className="relative flex h-52 flex-col items-center justify-center bg-[#f4f4f2]">
                <div className="mb-4 text-5xl transition duration-300 group-hover:scale-105">
                  ◇
                </div>

                <p className="text-xs uppercase tracking-[0.25em] text-gray-500">
                  Fashionora Collection
                </p>

                <span className="absolute right-5 top-5 border border-gray-300 bg-white px-3 py-1 text-[10px] uppercase tracking-wider">
                  Active Section
                </span>
              </div>

              <div className="p-6 sm:p-8">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xl font-semibold">
                    Fashionora Products
                  </h3>

                  <span className="text-xl transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>

                <p className="max-w-md text-sm leading-6 text-gray-500">
                  Manage Fashionora-owned and partner-brand products,
                  including promotion eligibility and commission settings.
                </p>

                <div className="mt-7 flex items-center justify-between border-t border-gray-100 pt-5">
                  <span className="text-sm text-gray-600">
                    {loading
                      ? "Loading..."
                      : `${fashionoraProducts.length} products`}
                  </span>

                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Manage Products
                  </span>
                </div>
              </div>
            </Link>

          </div>
        </section>

        {/* Footer Note */}
        <div className="mt-12 border-t border-gray-200 pt-6">
          <p className="text-xs leading-5 text-gray-400">
            Fashionora Platform Administration · Product Management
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
  description,
}: {
  title: string;
  value: number;
  loading: boolean;
  description: string;
}) {
  return (
    <div className="border border-gray-200 p-5 transition hover:border-gray-400">
      <p className="text-sm text-gray-500">{title}</p>

      <p className="mt-4 text-3xl font-semibold tracking-tight">
        {loading ? "—" : value}
      </p>

      <p className="mt-2 text-xs text-gray-400">
        {description}
      </p>
    </div>
  );
}
