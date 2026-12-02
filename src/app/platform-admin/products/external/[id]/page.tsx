
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { categories as siteCategories } from "@/data/categories";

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
  productUrl?: string;
  status: "draft" | "published" | "inactive";
};

type ApiResponse = {
  product?: Product;
  message?: string;
};

type ConfirmationDialog = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
};

export default function ExternalProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [originalProduct, setOriginalProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmation, setConfirmation] =
    useState<ConfirmationDialog | null>(null);

  const fetchProduct = useCallback(async () => {
    const response = await fetch(
      `/api/platform-admin/products/${id}`,
      { cache: "no-store" }
    );

    const data: ApiResponse = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load product");
    }

    if (!data.product) {
      throw new Error("Product not found");
    }

    return data.product;
  }, [id]);

  const loadProduct = useCallback(async () => {
    try {
      const loadedProduct = await fetchProduct();
      setError("");
      setProduct(loadedProduct);
      setOriginalProduct(loadedProduct);
      setEditing(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [fetchProduct]);

  useEffect(() => {
    if (!id) return;

    let active = true;
    fetchProduct()
      .then((loadedProduct) => {
        if (!active) return;
        setError("");
        setProduct(loadedProduct);
        setOriginalProduct(loadedProduct);
        setEditing(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, fetchProduct]);

  const hasUnsavedChanges =
    editing &&
    product !== null &&
    originalProduct !== null &&
    JSON.stringify(product) !== JSON.stringify(originalProduct);

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  function updateField<K extends keyof Product>(
    field: K,
    value: Product[K]
  ) {
    setProduct((current) =>
      current ? { ...current, [field]: value } : current
    );
  }

  function exitEditing() {
    if (originalProduct) setProduct(originalProduct);
    setEditing(false);
  }

  function confirmLeaveEditing(event: React.MouseEvent<HTMLAnchorElement>) {
    if (
      !editing ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (hasUnsavedChanges) {
      event.preventDefault();
      const destination = `${event.currentTarget.pathname}${event.currentTarget.search}${event.currentTarget.hash}`;
      setConfirmation({
        title: "Leave without saving?",
        message:
          "Your changes will be discarded if you leave this page now.",
        confirmLabel: "Leave page",
        cancelLabel: "Stay on page",
        onConfirm: () => {
          setConfirmation(null);
          exitEditing();
          router.push(destination);
        },
      });
      return;
    }

    exitEditing();
  }

  function cancelEditing() {
    setConfirmation({
      title: "Cancel editing?",
      message: hasUnsavedChanges
        ? "Your unsaved changes will be discarded."
        : "Exit edit mode and return to the product details?",
      confirmLabel: hasUnsavedChanges ? "Discard changes" : "Exit editing",
      cancelLabel: "Continue editing",
      onConfirm: () => {
        setConfirmation(null);
        exitEditing();
      },
    });
  }

  async function saveChanges() {
    if (!product) return;

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        `/api/platform-admin/products/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: product.name,
            slug: product.slug,
            description: product.description,
            brand: product.brand,
            category: product.category,
            images: product.images,
            price: product.price,
            originalPrice: product.originalPrice,
            currency: product.currency,
            retailer: product.retailer,
            affiliateUrl: product.affiliateUrl,
            productUrl: product.productUrl,
            status: product.status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update product");
      }

      if (data.product) setProduct(data.product);

      setEditing(false);
      await loadProduct();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save changes"
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(nextStatus: Product["status"]) {
    try {
      setActionLoading(true);
      setError("");

      const response = await fetch(
        `/api/platform-admin/products/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to change product status");
      }

      await loadProduct();
      setNotice(
        data.message ||
          (nextStatus === "published"
            ? product?.status === "inactive"
              ? "Product reactivated successfully."
              : "Product published successfully."
            : nextStatus === "inactive"
              ? "Product deactivated successfully."
              : "Product status updated successfully.")
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to change status"
      );
    } finally {
      setActionLoading(false);
    }
  }

  function requestStatusChange() {
    if (!product) return;

    const nextStatus =
      product.status === "published" ? "inactive" : "published";
    const action =
      product.status === "published"
        ? "deactivate"
        : product.status === "inactive"
          ? "reactivate"
          : "publish";

    setConfirmation({
      title: `${action.charAt(0).toUpperCase()}${action.slice(1)} product?`,
      message:
        action === "deactivate"
          ? `"${product.name}" will be hidden from the public website. It will remain in your catalogue and can be reactivated later.`
          : action === "reactivate"
            ? `"${product.name}" will become visible on the public website again.`
            : `Are you sure you want to publish "${product.name}"?`,
      confirmLabel:
        action === "deactivate"
          ? "Deactivate Product"
          : action === "reactivate"
            ? "Reactivate Product"
            : "Publish Product",
      cancelLabel: "Cancel",
      onConfirm: () => {
        setConfirmation(null);
        void changeStatus(nextStatus);
      },
    });
  }

  async function deleteProduct() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      const response = await fetch(
        `/api/platform-admin/products/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete product");
      }

      router.push("/platform-admin/products/external");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete product"
      );
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-white p-8 text-center text-sm text-gray-500">
        Loading product details...
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-white px-5 py-10 text-black">
        <p className="text-sm text-red-600">
          {error || "Product not found"}
        </p>
        <Link
          href="/platform-admin/products/external"
          className="mt-5 inline-block text-sm underline"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  const statusStyles = {
    draft: "bg-gray-100 text-gray-700",
    published: "bg-green-50 text-green-700",
    inactive: "bg-amber-50 text-amber-800",
  };

  return (
    <main className="min-h-screen bg-white px-5 py-8 text-black sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/platform-admin"
            onClick={confirmLeaveEditing}
            className="text-gray-500 hover:text-black"
          >
            Platform Admin
          </Link>
          <span className="text-gray-300">/</span>
          <Link
            href="/platform-admin/products"
            onClick={confirmLeaveEditing}
            className="text-gray-500 hover:text-black"
          >
            Product Management
          </Link>
          <span className="text-gray-300">/</span>
          <Link
            href="/platform-admin/products/external"
            onClick={confirmLeaveEditing}
            className="text-gray-500 hover:text-black"
          >
            External Affiliate Products
          </Link>
          <span className="text-gray-300">/</span>
          <span>Product Details</span>
        </div>

        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-gray-500">
              Product Catalogue
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Product Details
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {!editing && (
              <button
                onClick={() => {
                  setOriginalProduct(product);
                  setEditing(true);
                }}
                title="Edit product"
                className="border border-gray-200 p-3 transition hover:border-black"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                </svg>
              </button>
            )}

            {!editing && (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  title="More options"
                  className="border border-gray-200 p-3 transition hover:border-black"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <circle cx="5" cy="12" r="1.5" />
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="19" cy="12" r="1.5" />
                  </svg>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 z-20 mt-2 w-48 border border-gray-200 bg-white py-2 shadow-lg">
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        deleteProduct();
                      }}
                      className="w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-gray-50"
                    >
                      Delete Product
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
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

        {/* Product Details */}
        <section className="grid grid-cols-1 gap-8 border border-gray-200 p-5 sm:p-8 lg:grid-cols-2">

          {/* Images */}
          <div>
            <div className="flex aspect-square items-center justify-center overflow-hidden bg-[#f4f4f2]">
              {product.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-contain p-8"
                />
              ) : (
                <span className="text-5xl text-gray-300">◇</span>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {product.images.slice(1).map((image, index) => (
                  <div
                    key={index}
                    className="flex aspect-square items-center justify-center overflow-hidden bg-[#f4f4f2]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt={`${product.name} ${index + 2}`}
                      className="h-full w-full object-contain p-2"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Information */}
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gray-500">
                {product.brand || "Unbranded"} · {product.category}
              </span>
              <span
                className={`px-3 py-1.5 text-xs font-medium uppercase tracking-wider ${statusStyles[product.status]}`}
              >
                {product.status}
              </span>
            </div>

            {editing ? (
              <div className="space-y-5">
                <Field label="Product Name">
                  <input
                    value={product.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    className="form-input"
                  />
                </Field>

                <Field label="Brand">
                  <input
                    value={product.brand || ""}
                    onChange={(e) => updateField("brand", e.target.value)}
                    className="form-input"
                  />
                </Field>

                <Field label="Category">
                  <select
                    value={product.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    className="form-input"
                  >
                    {!siteCategories.includes(product.category) && (
                      <option value={product.category}>
                        {product.category} (existing)
                      </option>
                    )}
                    {siteCategories.map((siteCategory) => (
                      <option key={siteCategory} value={siteCategory}>
                        {siteCategory}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Description">
                  <textarea
                    rows={4}
                    value={product.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    className="form-input resize-y"
                  />
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Selling Price">
                    <input
                      type="number"
                      min="0"
                      value={product.price}
                      onChange={(e) =>
                        updateField("price", Number(e.target.value))
                      }
                      className="form-input"
                    />
                  </Field>

                  <Field label="Original Price">
                    <input
                      type="number"
                      min="0"
                      value={product.originalPrice ?? ""}
                      onChange={(e) =>
                        updateField(
                          "originalPrice",
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value)
                        )
                      }
                      className="form-input"
                    />
                  </Field>
                </div>

                <Field label="Retailer">
                  <input
                    value={product.retailer || ""}
                    onChange={(e) => updateField("retailer", e.target.value)}
                    className="form-input"
                  />
                </Field>

                <Field label="Affiliate URL">
                  <input
                    type="url"
                    value={product.affiliateUrl || ""}
                    onChange={(e) => updateField("affiliateUrl", e.target.value)}
                    className="form-input"
                  />
                </Field>

                <Field label="Product URL">
                  <input
                    type="url"
                    value={product.productUrl || ""}
                    onChange={(e) => updateField("productUrl", e.target.value)}
                    className="form-input"
                  />
                </Field>

                <Field label="Product Image URLs (one per line)">
                  <textarea
                    rows={4}
                    value={product.images.join("\n")}
                    onChange={(e) =>
                      updateField(
                        "images",
                        e.target.value.split("\n").map((url) => url.trim()).filter(Boolean)
                      )
                    }
                    className="form-input resize-y"
                  />
                </Field>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-semibold leading-tight sm:text-3xl">
                  {product.name}
                </h2>

                <div className="mt-5 flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl font-semibold">
                    {product.currency || "INR"}{" "}
                    {product.price.toLocaleString("en-IN")}
                  </span>

                  {product.originalPrice != null && (
                    <span className="text-base text-gray-400 line-through">
                      {product.currency || "INR"}{" "}
                      {product.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>

                <div className="mt-7 border-y border-gray-200 py-5">
                  <h3 className="mb-3 text-sm font-semibold">
                    Product Description
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
                    {product.description}
                  </p>
                </div>

                <div className="space-y-4 py-5 text-sm">
                  <InfoRow label="Brand" value={product.brand || "—"} />
                  <InfoRow label="Category" value={product.category} />
                  <InfoRow label="Retailer" value={product.retailer || "—"} />
                  <InfoRow label="Product Slug" value={product.slug} />
                </div>

                {product.affiliateUrl && (
                  <a
                    href={product.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-medium underline underline-offset-4"
                  >
                    Open Affiliate Link ↗
                  </a>
                )}
              </>
            )}
          </div>
        </section>

        {/* Bottom Actions */}
        {editing ? (
          <div className="mt-8 flex justify-center gap-3">
            <button
              onClick={cancelEditing}
              disabled={saving}
              className="min-w-40 border border-gray-300 px-8 py-4 text-sm font-semibold transition hover:border-black disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={saveChanges}
              disabled={saving}
              className="min-w-48 bg-black px-8 py-4 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        ) : (
          <div className="mt-8 flex justify-center">
            <button
              onClick={requestStatusChange}
              disabled={actionLoading}
              className={`min-w-48 border px-8 py-4 text-sm font-semibold transition disabled:opacity-50 ${
                product.status === "published"
                  ? "border-black bg-white text-black hover:bg-gray-100"
                  : "border-black bg-black text-white hover:bg-gray-800"
              }`}
            >
              {actionLoading
                ? "Please wait..."
                : product.status === "published"
                  ? "Deactivate Product"
                  : product.status === "inactive"
                    ? "Reactivate Product"
                    : "Publish Product"}
            </button>
          </div>
        )}

        <div className="mt-10 border-t border-gray-200 pt-5">
          <Link
            href="/platform-admin/products/external"
            onClick={confirmLeaveEditing}
            className="text-sm text-gray-500 hover:text-black"
          >
            ← Back to External Affiliate Products
          </Link>
        </div>
      </div>

      {confirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-confirmation-title"
            className="w-full max-w-md border border-gray-200 bg-white p-6 shadow-xl"
          >
            <h2
              id="product-confirmation-title"
              className="text-lg font-semibold"
            >
              {confirmation.title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-600">
              {confirmation.message}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="border border-gray-300 px-4 py-2.5 text-sm font-medium hover:border-black"
              >
                {confirmation.cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => confirmation.onConfirm()}
                className="bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                {confirmation.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .form-input {
          width: 100%;
          border: 1px solid #e5e7eb;
          background: white;
          padding: 12px;
          font-size: 14px;
          outline: none;
        }
        .form-input:focus {
          border-color: black;
        }
      `}</style>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium text-gray-600">
        {label}
      </span>
      {children}
    </label>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
