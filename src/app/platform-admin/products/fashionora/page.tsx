"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type ProductStatus = "draft" | "published" | "inactive";
type ProductSource = "fashionora_owned" | "partner_brand";

type Product = {
  _id: string;
  name: string;
  description: string;
  brand?: string;
  category: string;
  images: string[];
  price: number;
  stockQuantity?: number;
  currency?: string;
  status: ProductStatus;
  sourceType: ProductSource;
  partnerBusiness?: string;
  influencerEligible: boolean;
  createdAt?: string;
};

type Business = {
  _id: string;
  name: string;
  businessType: string;
  status: "active" | "inactive";
};

type ProductResponse = {
  success?: boolean;
  products?: Product[];
  message?: string;
  imageCleanup?: {
    failedPublicIds?: string[];
  };
};

type BusinessResponse = {
  success?: boolean;
  businesses?: Business[];
  message?: string;
};

const PAGE_SIZE = 12;
const cleanupNoticeKey = "fashionoraProductCleanupNotice";

const statusStyles: Record<ProductStatus, string> = {
  draft: "bg-gray-100 text-gray-700",
  published: "bg-green-50 text-green-700",
  inactive: "bg-amber-50 text-amber-800",
};

function formatPrice(price: number, currency = "INR") {
  return `${currency} ${price.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function FashionoraProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [businessesLoading, setBusinessesLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [businessReloadKey, setBusinessReloadKey] = useState(0);
  const [error, setError] = useState("");
  const [businessError, setBusinessError] = useState("");
  const [notice, setNotice] = useState("");
  const [cleanupRetryIds, setCleanupRetryIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      try {
        const response = await fetch(
          "/api/platform-admin/products?productType=fashionora",
          { cache: "no-store" }
        );
        const data: ProductResponse = await response.json();

        if (!active) return;
        setError("");
        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Unable to load Fashionora products.");
        }

        setProducts(data.products || []);
        const savedNotice = window.sessionStorage.getItem(cleanupNoticeKey);
        if (savedNotice) {
          try {
            const parsed: { message?: unknown; publicIds?: unknown } =
              JSON.parse(savedNotice);
            if (
              typeof parsed.message === "string" &&
              Array.isArray(parsed.publicIds) &&
              parsed.publicIds.every((id) => typeof id === "string")
            ) {
              setNotice(parsed.message);
              setCleanupRetryIds(parsed.publicIds);
            }
            window.sessionStorage.removeItem(cleanupNoticeKey);
          } catch {
            window.sessionStorage.removeItem(cleanupNoticeKey);
            setError("A pending image-cleanup notice could not be read.");
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load Fashionora products."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchProducts();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let active = true;

    async function fetchBusinesses() {
      try {
        const response = await fetch("/api/platform-admin/businesses", {
          cache: "no-store",
        });
        const data: BusinessResponse = await response.json();

        if (!active) return;
        setBusinessError("");
        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Unable to load partner businesses.");
        }

        setBusinesses(data.businesses || []);
      } catch (err) {
        if (active) {
          setBusinessError(
            err instanceof Error
              ? err.message
              : "Unable to load partner businesses."
          );
        }
      } finally {
        if (active) setBusinessesLoading(false);
      }
    }

    void fetchBusinesses();
    return () => {
      active = false;
    };
  }, [businessReloadKey]);

  const businessNames = useMemo(
    () => new Map(businesses.map((business) => [business._id, business.name])),
    [businesses]
  );

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category).filter(Boolean))].sort(),
    [products]
  );

  const brands = useMemo(
    () => [...new Set(products.map((product) => product.brand).filter(Boolean))].sort(),
    [products]
  );

  const counts = useMemo(
    () => ({
      total: products.length,
      published: products.filter((product) => product.status === "published").length,
      drafts: products.filter((product) => product.status === "draft").length,
      inactive: products.filter((product) => product.status === "inactive").length,
    }),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter((product) => {
      const businessName = product.partnerBusiness
        ? businessNames.get(product.partnerBusiness) || ""
        : "";
      const matchesSearch =
        !term ||
        [product.name, product.brand, product.category, businessName].some(
          (value) => value?.toLowerCase().includes(term)
        );
      const matchesSource =
        sourceFilter === "all" || product.sourceType === sourceFilter;
      const matchesCategory =
        categoryFilter === "all" || product.category === categoryFilter;
      const matchesBrand =
        brandFilter === "all" || product.brand === brandFilter;
      const matchesStatus =
        statusFilter === "all" || product.status === statusFilter;

      return (
        matchesSearch &&
        matchesSource &&
        matchesCategory &&
        matchesBrand &&
        matchesStatus
      );
    });
  }, [
    products,
    businessNames,
    search,
    sourceFilter,
    categoryFilter,
    brandFilter,
    statusFilter,
  ]);

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
  const displayPage = Math.min(currentPage, Math.max(totalPages, 1));
  const visibleProducts = filteredProducts.slice(
    (displayPage - 1) * PAGE_SIZE,
    displayPage * PAGE_SIZE
  );

  function resetPage() {
    setCurrentPage(1);
  }

  async function changeStatus(product: Product, nextStatus: ProductStatus) {
    const labels: Record<ProductStatus, string> = {
      draft: "move to Draft",
      published: "publish or reactivate",
      inactive: "deactivate",
    };

    if (
      !window.confirm(
        `Are you sure you want to ${labels[nextStatus]} "${product.name}"?`
      )
    ) {
      return;
    }

    try {
      setUpdatingId(product._id);
      setError("");
      setNotice("");

      const response = await fetch(
        `/api/platform-admin/products/${product._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const data: ProductResponse & { message?: string } =
        await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update product status.");
      }

      setNotice(data.message || "Product status updated.");
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update product status."
      );
    } finally {
      setUpdatingId("");
    }
  }

  async function deleteProduct(product: Product) {
    if (
      !window.confirm(
        `Delete "${product.name}"? This removes the product record and cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setUpdatingId(product._id);
      setError("");
      setNotice("");

      const response = await fetch(
        `/api/platform-admin/products/${product._id}`,
        { method: "DELETE" }
      );
      const data: ProductResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete product.");
      }

      setNotice(data.message || "Product deleted.");
      setCleanupRetryIds(data.imageCleanup?.failedPublicIds || []);
      setCurrentPage(1);
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete product."
      );
    } finally {
      setUpdatingId("");
    }
  }

  async function retryImageCleanup() {
    try {
      const response = await fetch("/api/platform-admin/images", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicIds: cleanupRetryIds }),
      });
      const data: {
        success?: boolean;
        message?: string;
        cleanup?: { failedPublicIds?: string[] };
      } = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to retry image cleanup.");
      }

      const failedPublicIds = data.cleanup?.failedPublicIds || [];
      setCleanupRetryIds(failedPublicIds);
      setNotice(
        failedPublicIds.length > 0
          ? "Some images still could not be removed. You can retry cleanup."
          : "Image cleanup completed."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to retry image cleanup."
      );
    }
  }

  const inputClass =
    "w-full border border-gray-300 bg-white px-3 py-2.5 text-sm text-black outline-none transition focus:border-black";

  return (
    <main className="min-h-screen bg-white px-5 py-8 text-black sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
          <Link href="/platform-admin" className="text-gray-500 hover:text-black">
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
          <span>Fashionora Products</span>
        </div>

        <section className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-gray-500">
              Owned & Partner Catalogue
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Fashionora Products
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500">
              Manage Fashionora-owned and partner-business products, including
              publication and influencer promotion settings.
            </p>
          </div>

          <Link
            href="/platform-admin/products/fashionora/new"
            className="inline-flex items-center justify-center bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            <span className="mr-2 text-lg">+</span>
            Add Product
          </Link>
        </section>

        {error && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setReloadKey((key) => key + 1);
              }}
              className="font-semibold underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}
        {businessError && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <span>{businessError} Partner product names may be unavailable.</span>
            <button
              type="button"
              onClick={() => {
                setBusinessesLoading(true);
                setBusinessReloadKey((key) => key + 1);
              }}
              className="font-semibold underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}
        {notice && (
          <div
            role="status"
            className={`mb-5 border p-4 text-sm ${
              cleanupRetryIds.length > 0
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-green-200 bg-green-50 text-green-800"
            }`}
          >
            {notice}
            {cleanupRetryIds.length > 0 && (
              <button
                type="button"
                onClick={() => void retryImageCleanup()}
                className="ml-3 font-semibold underline underline-offset-2"
              >
                Retry image cleanup
              </button>
            )}
          </div>
        )}

        <section className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard title="All products" value={counts.total} loading={loading} />
          <StatCard title="Published" value={counts.published} loading={loading} />
          <StatCard title="Drafts" value={counts.drafts} loading={loading} />
          <StatCard title="Inactive" value={counts.inactive} loading={loading} />
        </section>

        <section className="mb-6 border border-gray-200 bg-[#fafafa] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold">Find products</h2>
            <p className="mt-1 text-xs text-gray-500">
              Search and filter by source, category, brand, or status.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
              }}
              placeholder="Search products"
              aria-label="Search products"
              className={inputClass}
            />
            <select
              value={sourceFilter}
              onChange={(event) => {
                setSourceFilter(event.target.value);
                resetPage();
              }}
              aria-label="Filter by source"
              className={inputClass}
            >
              <option value="all">All sources</option>
              <option value="fashionora_owned">Fashionora-owned</option>
              <option value="partner_brand">Partner business</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                resetPage();
              }}
              aria-label="Filter by category"
              className={inputClass}
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <select
              value={brandFilter}
              onChange={(event) => {
                setBrandFilter(event.target.value);
                resetPage();
              }}
              aria-label="Filter by brand"
              className={inputClass}
            >
              <option value="all">All brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                resetPage();
              }}
              aria-label="Filter by status"
              className={inputClass}
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </section>

        {loading ? (
          <div className="border border-gray-200 p-10 text-center text-sm text-gray-500">
            Loading Fashionora products...
          </div>
        ) : error ? (
          <div className="border border-gray-200 bg-[#fafafa] px-5 py-10 text-center text-sm text-gray-600">
            Product results are unavailable. Use Retry above to try again.
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="border border-gray-200 bg-[#fafafa] px-5 py-14 text-center">
            <h2 className="text-lg font-semibold">
              {products.length === 0
                ? "No Fashionora products yet"
                : "No products match these filters"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {products.length === 0
                ? "Add a Fashionora-owned product or connect one to an existing partner business."
                : "Try changing the search text or filters."}
            </p>
            {products.length === 0 && (
              <Link
                href="/platform-admin/products/fashionora/new"
                className="mt-5 inline-flex bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800"
              >
                Add your first product
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product) => {
                const businessName = product.partnerBusiness
                  ? businessNames.get(product.partnerBusiness)
                  : undefined;
                const nextStatus: ProductStatus =
                  product.status === "published" ? "inactive" : "published";
                const actionLabel =
                  product.status === "published"
                    ? "Deactivate"
                    : product.status === "inactive"
                      ? "Reactivate"
                      : "Publish";

                return (
                  <article
                    key={product._id}
                    className="flex min-w-0 flex-col border border-gray-200 bg-white"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#f4f4f2]">
                      {product.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl text-gray-300">
                          ◇
                        </div>
                      )}
                      <span
                        className={`absolute left-3 top-3 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider ${statusStyles[product.status]}`}
                      >
                        {product.status}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gray-500">
                        {product.sourceType === "partner_brand"
                          ? "Partner business"
                          : "Fashionora-owned"}
                        {product.category ? ` · ${product.category}` : ""}
                      </p>
                      <h2 className="mt-2 line-clamp-2 text-lg font-semibold">
                        {product.name}
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        {product.brand || "Brand not specified"}
                        {businessName ? ` · ${businessName}` : ""}
                      </p>
                      <p className="mt-3 text-sm font-medium">
                        {formatPrice(product.price, product.currency)}
                      </p>

                      {typeof product.stockQuantity === "number" && (
                        <p className="mt-2 text-xs">
                          Available stock:{" "}
                          <span
                            className={`font-semibold ${
                              product.stockQuantity === 0
                                ? "text-red-600"
                                : product.stockQuantity <= 5
                                  ? "text-amber-600"
                                  : "text-green-700"
                            }`}
                          >
                            {product.stockQuantity} units
                          </span>
                        </p>
                      )}

                      <p className="mt-2 text-xs text-gray-500">
                        Influencer promotion:{" "}
                        {product.influencerEligible ? "Eligible" : "Not eligible"}
                      </p>

                      <div className="mt-auto flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                        <Link
                          href={`/platform-admin/products/fashionora/${product._id}`}
                          className="border border-gray-300 px-3 py-2 text-xs font-medium transition hover:border-black"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={updatingId === product._id}
                          onClick={() => void changeStatus(product, nextStatus)}
                          className="border border-gray-300 px-3 py-2 text-xs font-medium transition hover:border-black disabled:opacity-50"
                        >
                          {updatingId === product._id
                            ? "Working..."
                            : actionLabel}
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === product._id}
                          onClick={() => void deleteProduct(product)}
                          className="ml-auto border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-black hover:text-black disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="mt-7 flex items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={displayPage === 1}
                  onClick={() => setCurrentPage(displayPage - 1)}
                  className="border border-gray-300 px-4 py-2 text-sm disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-500">
                  Page {displayPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={displayPage === totalPages}
                  onClick={() => setCurrentPage(displayPage + 1)}
                  className="border border-gray-300 px-4 py-2 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

        {businessesLoading && (
          <p className="mt-6 text-xs text-gray-400">
            Loading partner business names...
          </p>
        )}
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
    <div className="border border-gray-200 p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-3 text-2xl font-semibold">{loading ? "—" : value}</p>
    </div>
  );
}