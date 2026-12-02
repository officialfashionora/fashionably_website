"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getAffiliateRedirectUrl } from "@/lib/productClick";

type Product = {
  _id: string;
  name: string;
  brand?: string;
  category: string;
  images: string[];
  price: number;
  originalPrice?: number;
  currency: string;
  retailer?: string;
};

type ProductsResponse = {
  success?: boolean;
  products?: Product[];
  message?: string;
};

export default function RelatedAffiliateProducts({
  category,
}: {
  category: string;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(() => Boolean(category.trim()));
  const [openingId, setOpeningId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const response = await fetch(
          `/api/public/products?category=${encodeURIComponent(category)}`,
          { cache: "no-store", signal: controller.signal }
        );
        const data: ProductsResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load related products.");
        }

        setProducts(data.products || []);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load related products."
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    if (category.trim()) void loadProducts();

    return () => controller.abort();
  }, [category]);

  async function openProduct(productId: string) {
    try {
      setOpeningId(productId);
      setError("");
      const redirectUrl = await getAffiliateRedirectUrl(productId);
      window.location.assign(redirectUrl);
    } catch (clickError) {
      setError(
        clickError instanceof Error
          ? clickError.message
          : "Unable to open this product."
      );
      setOpeningId("");
    }
  }

  if (!loading && products.length === 0 && !error) return null;

  return (
    <section className="mx-auto mt-14 max-w-[1000px] px-5 md:px-7">
      <div className="border-t border-ink pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.14em] text-muted">
              Shop the story
            </p>
            <h2 className="mt-1 font-display text-3xl">Related products</h2>
          </div>
          <p className="text-[9px] text-muted">
            Affiliate links · we may earn a commission
          </p>
        </div>

        {loading && (
          <p className="py-8 text-sm text-muted">Loading related products...</p>
        )}
        {error && <p role="alert" className="py-8 text-sm text-muted">{error}</p>}

        {!loading && products.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {products.slice(0, 4).map((product) => (
              <button
                key={product._id}
                type="button"
                onClick={() => void openProduct(product._id)}
                disabled={Boolean(openingId)}
                className="group text-left disabled:cursor-wait"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-line">
                  {product.images?.[0] && (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  {openingId === product._id && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm text-white">
                      Opening retailer...
                    </span>
                  )}
                </div>
                <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.12em]">
                  {product.name}
                </p>
                <p className="mt-1 text-[13px]">
                  {product.currency === "INR" ? "₹" : ""}
                  {product.price.toLocaleString("en-IN")}
                  {product.originalPrice != null && (
                    <span className="ml-1 text-muted line-through">
                      {product.currency === "INR" ? "₹" : ""}
                      {product.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </p>
                <span className="mt-2 inline-block border-b border-ink pb-0.5 text-[10px] font-medium uppercase tracking-[0.12em]">
                  View at {product.retailer || "Retailer"} →
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
