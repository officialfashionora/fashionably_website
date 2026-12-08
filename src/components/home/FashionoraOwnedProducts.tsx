"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

type Product = {
  _id: string;
  slug: string;
  name: string;
  images: string[];
  price: number;
  originalPrice?: number | null;
  currency?: string;
  stockQuantity?: number | null;
};

type ProductsResponse = {
  success?: boolean;
  message?: string;
  products?: Product[];
};

export default function FashionoraOwnedProducts({
  showExploreAllLink = true,
}: {
  showExploreAllLink?: boolean;
} = {}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const response = await fetch("/api/public/fashionora-products", {
          cache: "no-store",
        });
        const data = (await response.json()) as ProductsResponse;

        if (!response.ok || data.success !== true || !Array.isArray(data.products)) {
          throw new Error(data.message || "Unable to load Fashionora originals.");
        }

        if (active) setProducts(data.products);
      } catch (requestError) {
        console.error("Fashionora-owned products fetch error:", requestError);
        if (active) setError("Unable to load Fashionora originals.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProducts();
    return () => {
      active = false;
    };
  }, []);

  function formatPrice(price: number, currency?: string) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(price);
  }

  return (
    <section
      id="fashionora-originals"
      className="border-y border-line bg-mist py-14 md:py-20"
    >
      <Container>
        <Reveal>
          <SectionHeading
            title="Fashionora"
            italic="originals"
            note="Thoughtful pieces from our own collection, available to order directly."
          />
        </Reveal>

        {loading && (
          <p className="py-10 text-center text-sm text-muted" aria-busy="true">
            Loading Fashionora originals...
          </p>
        )}

        {error && (
          <p className="py-10 text-center text-sm text-muted" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">
            No Fashionora originals are available right now.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
              {products.map((product, index) => {
                const stockQuantity =
                  typeof product.stockQuantity === "number" &&
                  Number.isFinite(product.stockQuantity)
                    ? Math.max(0, Math.floor(product.stockQuantity))
                    : 0;
                const inStock = stockQuantity > 0;

                return (
                  <Reveal
                    key={product._id}
                    delay={index * 80}
                    className="h-full"
                  >
                    <article className="h-full">
                      <Link
                        href={`/buy/${encodeURIComponent(product.slug)}`}
                        className="relative block aspect-[4/5] overflow-hidden bg-white"
                        aria-label={`View ${product.name}`}
                      >
                        {product.images?.[0] ? (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            unoptimized
                            quality={90}
                            sizes="(max-width: 768px) 50vw, 25vw"
                            className="object-cover transition-transform duration-700 hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-muted">
                            Image coming soon
                          </div>
                        )}
                      </Link>

                      <div className="flex min-h-44 flex-col pt-4">
                        <h3 className="text-xs font-medium uppercase tracking-[0.12em]">
                          <Link
                            href={`/buy/${encodeURIComponent(product.slug)}`}
                            className="transition-opacity hover:opacity-60"
                          >
                            {product.name}
                          </Link>
                        </h3>

                        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="text-sm">
                            {formatPrice(product.price, product.currency)}
                          </span>
                          {product.originalPrice != null &&
                            product.originalPrice > product.price && (
                              <span className="text-xs text-muted line-through">
                                {formatPrice(
                                  product.originalPrice,
                                  product.currency
                                )}
                              </span>
                            )}
                        </div>

                        <div className="mt-auto pt-4">
                          <p
                            className={`text-[10px] uppercase tracking-[0.12em] ${
                              inStock ? "text-muted" : "text-red-700"
                            }`}
                          >
                            {inStock
                              ? `${stockQuantity} in stock`
                              : "Out of stock"}
                          </p>

                          {inStock ? (
                            <Link
                              href={`/buy/${encodeURIComponent(product.slug)}`}
                              className="mt-4 inline-flex w-fit border-b border-ink pb-1 text-[10px] font-medium uppercase tracking-[0.14em] transition-opacity hover:opacity-60"
                            >
                              Buy now{" "}
                              <span className="ml-2" aria-hidden="true">
                                →
                              </span>
                            </Link>
                          ) : (
                            <span className="mt-4 inline-flex w-fit cursor-not-allowed border-b border-line pb-1 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                              Unavailable
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>

            {showExploreAllLink && (
              <div className="mt-12 flex justify-center">
                <Link
                  href="/fashionora-products"
                  className="inline-flex items-center gap-3 border border-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors hover:bg-ink hover:text-white"
                >
                  Explore All Products
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}
          </>
        )}
      </Container>
    </section>
  );
}
