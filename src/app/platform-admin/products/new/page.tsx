"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { categories as siteCategories } from "@/data/categories";

export default function AddExternalProductPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([""]);
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [retailer, setRetailer] = useState("Amazon");
  const [otherRetailer, setOtherRetailer] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [productUrl, setProductUrl] = useState("");

  const [submittingStatus, setSubmittingStatus] = useState<
    "draft" | "published" | null
  >(null);
  const submittingRef = useRef(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setName("");
    setBrand("");
    setCategory("");
    setDescription("");
    setImages([""]);
    setPrice("");
    setOriginalPrice("");
    setRetailer("Amazon");
    setOtherRetailer("");
    setAffiliateUrl("");
    setProductUrl("");
    setSubmittingStatus(null);
    setError("");
  };

  const createSlug = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const isValidUrl = (value: string) => {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  };

  const updateImage = (index: number, value: string) => {
    setImages((current) =>
      current.map((image, i) => (i === index ? value : image))
    );
  };

  const addImage = () => {
    setImages((current) => [...current, ""]);
  };

  const removeImage = (index: number) => {
    setImages((current) => current.filter((_, i) => i !== index));
  };

  const handleSubmit = async (status: "draft" | "published") => {
    if (submittingRef.current) return;
    setError("");

    const cleanImages = images.map((image) => image.trim()).filter(Boolean);
    const finalRetailer =
      retailer === "Other" ? otherRetailer.trim() : retailer;

    if (
      !name.trim() ||
      !brand.trim() ||
      !category.trim() ||
      !description.trim() ||
      !price.trim() ||
      !finalRetailer
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (retailer === "Other" && !otherRetailer.trim()) {
      setError("Please enter the retailer name.");
      return;
    }

    if (status === "published" && !affiliateUrl.trim()) {
      setError("Affiliate URL is required before publishing.");
      return;
    }

    if (affiliateUrl.trim() && !isValidUrl(affiliateUrl.trim())) {
      setError("Please enter a valid affiliate URL.");
      return;
    }

    if (cleanImages.length === 0) {
      setError("Please add at least one product image URL.");
      return;
    }

    if (!cleanImages.every(isValidUrl)) {
      setError("Please enter valid image URLs beginning with http:// or https://.");
      return;
    }

    if (productUrl.trim() && !isValidUrl(productUrl.trim())) {
      setError("Please enter a valid product URL.");
      return;
    }

    const sellingPrice = Number(price);
    const mrp = originalPrice.trim() ? Number(originalPrice) : undefined;

    if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
      setError("Please enter a valid selling price.");
      return;
    }

    if (
      mrp !== undefined &&
      (!Number.isFinite(mrp) || mrp < 0)
    ) {
      setError("Please enter a valid original price.");
      return;
    }

    if (mrp !== undefined && mrp < sellingPrice) {
      setError("Original price should not be lower than selling price.");
      return;
    }

    submittingRef.current = true;
    setSubmittingStatus(status);

    try {
      const payload = {
        name: name.trim(),
        slug: createSlug(name),
        description: description.trim(),
        productType: "external_affiliate",
        brand: brand.trim() || undefined,
        category: category.trim(),
        images: cleanImages,
        price: sellingPrice,
        ...(mrp !== undefined ? { originalPrice: mrp } : {}),
        currency: "INR",
        retailer: finalRetailer,
        ...(affiliateUrl.trim()
          ? { affiliateUrl: affiliateUrl.trim() }
          : {}),
        ...(productUrl.trim() ? { productUrl: productUrl.trim() } : {}),
        influencerEligible: false,
        featured: false,
        status,
      };

      const response = await fetch("/api/platform-admin/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create product.");
      }

      resetForm();
      window.sessionStorage.setItem(
        "externalProductsNotice",
        data.message ||
          (status === "published"
            ? "Product published successfully."
            : "Product saved as draft.")
      );
      router.replace("/platform-admin/products/external");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmittingStatus(null);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-lg border border-[#dedede] bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-black";

  const labelClass = "text-sm font-medium text-[#292929]";

  return (
    <div className="min-h-screen bg-[#f7f7f7] px-4 py-8 text-black sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/platform-admin/products/external"
          onClick={(event) => {
            if (submittingStatus !== null) {
              event.preventDefault();
              return;
            }
            resetForm();
          }}
          aria-disabled={submittingStatus !== null}
          className={`text-sm text-[#777] transition hover:text-black ${
            submittingStatus !== null ? "pointer-events-none opacity-50" : ""
          }`}
        >
          ← Back to External Affiliate Products
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-3 border-b border-[#e5e5e5] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#888]">
              Product Management
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              Add External Product
            </h1>
            <p className="mt-2 text-sm text-[#777]">
              Add a product from an external retailer to your catalogue.
            </p>
          </div>
          <span className="w-fit rounded-full border border-[#dedede] bg-white px-3 py-1.5 text-xs text-[#666]">
            External Affiliate
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-7 space-y-6">
          {/* Basic information */}
          <section className="rounded-xl border border-[#e7e7e7] bg-white p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Basic Information</h2>
              <p className="mt-1 text-sm text-[#888]">
                Enter the main details of the product.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  className={inputClass}
                  placeholder="e.g. Women's Casual Summer Dress"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Brand <span className="text-red-500">*</span>
                </label>
                <input
                  className={inputClass}
                  placeholder="e.g. H&M"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  className={inputClass}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="" disabled>
                    Select a Fashionora category
                  </option>
                  {siteCategories.map((siteCategory) => (
                    <option key={siteCategory} value={siteCategory}>
                      {siteCategory}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  className={`${inputClass} min-h-28 resize-y`}
                  placeholder="Write a short product description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Images */}
          <section className="rounded-xl border border-[#e7e7e7] bg-white p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Product Images</h2>
              <p className="mt-1 text-sm text-[#888]">
                Add direct image URLs. At least one image is required.
              </p>
            </div>

            <div className="space-y-3">
              {images.map((image, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    className={inputClass.replace("mt-2 ", "")}
                    placeholder="https://example.com/product-image.jpg"
                    value={image}
                    onChange={(e) => updateImage(index, e.target.value)}
                  />
                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="shrink-0 rounded-lg border border-[#e5e5e5] px-3 text-sm text-[#777] hover:border-red-300 hover:text-red-600"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addImage}
              className="mt-4 text-sm font-medium text-black underline underline-offset-4"
            >
              + Add another image
            </button>
          </section>

          {/* Pricing */}
          <section className="rounded-xl border border-[#e7e7e7] bg-white p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Pricing</h2>
              <p className="mt-1 text-sm text-[#888]">
                Enter the product&apos;s displayed price.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Selling Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  placeholder="1499"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>Original Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  placeholder="1999"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Retailer */}
          <section className="rounded-xl border border-[#e7e7e7] bg-white p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Retailer Information</h2>
              <p className="mt-1 text-sm text-[#888]">
                Add the retailer and the link users should visit.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Retailer <span className="text-red-500">*</span>
                </label>
                <select
                  className={inputClass}
                  value={retailer}
                  onChange={(e) => setRetailer(e.target.value)}
                >
                  <option>Amazon</option>
                  <option>Flipkart</option>
                  <option>Myntra</option>
                  <option>Other</option>
                </select>
              </div>

              {retailer === "Other" && (
                <div>
                  <label className={labelClass}>
                    Retailer Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={inputClass}
                    placeholder="Enter retailer name"
                    value={otherRetailer}
                    onChange={(e) => setOtherRetailer(e.target.value)}
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Affiliate URL
                  {submittingStatus === null && (
                    <span className="ml-1 text-xs font-normal text-[#999]">
                      (Required for publishing)
                    </span>
                  )}
                </label>
                <input
                  type="url"
                  className={inputClass}
                  placeholder="https://retailer.com/your-affiliate-link"
                  value={affiliateUrl}
                  onChange={(e) => setAffiliateUrl(e.target.value)}
                />
                <p className="mt-2 text-xs text-[#999]">
                  This is the link users will click to visit the retailer.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Original Product URL</label>
                <input
                  type="url"
                  className={inputClass}
                  placeholder="https://retailer.com/product-page"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                />
                <p className="mt-2 text-xs text-[#999]">
                  Optional: the retailer&apos;s normal product page URL.
                </p>
              </div>
            </div>
          </section>

          {/* Publishing */}
          <section className="rounded-xl border border-[#e7e7e7] bg-white p-5 sm:p-7">
            <h2 className="text-lg font-semibold">Publishing</h2>
            <p className="mt-1 text-sm text-[#888]">
              Save the product as a draft or publish it to your catalogue.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Link
                href="/platform-admin/products/external"
                onClick={(event) => {
                  if (submittingStatus !== null) {
                    event.preventDefault();
                    return;
                  }
                  resetForm();
                }}
                aria-disabled={submittingStatus !== null}
                className={`rounded-lg border border-[#dedede] px-6 py-3 text-center text-sm font-medium transition hover:bg-[#f7f7f7] ${
                  submittingStatus !== null
                    ? "pointer-events-none opacity-50"
                    : ""
                }`}
              >
                Cancel
              </Link>

              <button
                type="button"
                disabled={submittingStatus !== null}
                onClick={() => handleSubmit("draft")}
                className="rounded-lg border border-black px-6 py-3 text-sm font-medium transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submittingStatus === "draft" ? "Saving draft..." : "Save as Draft"}
              </button>

              <button
                type="button"
                disabled={submittingStatus !== null}
                onClick={() => handleSubmit("published")}
                className="rounded-lg bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submittingStatus === "published"
                  ? "Publishing..."
                  : "Publish Product"}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}