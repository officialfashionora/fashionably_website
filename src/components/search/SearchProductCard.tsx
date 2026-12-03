"use client";

import Image from "next/image";
import { useState } from "react";
import { getAffiliateRedirectUrl } from "@/lib/productClick";

export type SearchProduct = {
  _id: string;
  name: string;
  brand?: string;
  category: string;
  images: string[];
  price: number;
  currency: string;
  retailer?: string;
};

export default function SearchProductCard({
  product,
}: {
  product: SearchProduct;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function openProduct() {
    setLoading(true);
    setError("");
    try {
      const redirectUrl = await getAffiliateRedirectUrl(product._id);
      window.location.assign(redirectUrl);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to open this product."
      );
      setLoading(false);
    }
  }

  return (
    <article className="min-w-0">
      <button
        type="button"
        onClick={() => void openProduct()}
        disabled={loading}
        className="group block w-full text-left disabled:cursor-wait"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-mist">
          {product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-xs text-muted">
              No image
            </span>
          )}
        </div>
        <p className="mt-3 line-clamp-2 text-xs font-medium uppercase tracking-[0.08em]">
          {product.name}
        </p>
        <p className="mt-1 text-sm">
          {new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: product.currency || "INR",
            maximumFractionDigits: 2,
          }).format(product.price)}
        </p>
        <span className="mt-2 inline-block text-[10px] font-medium uppercase tracking-[0.12em] underline underline-offset-4">
          {loading ? "Opening…" : `View at ${product.retailer || "Retailer"}`}
        </span>
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </article>
  );
}
