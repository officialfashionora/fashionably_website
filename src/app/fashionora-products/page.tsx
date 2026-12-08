
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";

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

export default function FashionoraProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const response = await fetch(
          "/api/public/fashionora-products",
          { cache: "no-store" }
        );

        const data = (await response.json()) as ProductsResponse;

        if (
          !response.ok ||
          data.success !== true ||
          !Array.isArray(data.products)
        ) {
          throw new Error(
            data.message || "Unable to load products."
          );
        }

        if (active) setProducts(data.products);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load products."
          );
        }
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
    <main className="min-h-screen bg-white py-12 md:py-20">
      <Container>
        <div className="border-b border-line pb-8 md:pb-12">
          <Link
            href="/"
            className="text-[10px] uppercase tracking-[0.18em] text-muted hover:text-ink"
          >
            ← Back to Home
          </Link>

          <p className="mt-10 text-[10px] uppercase tracking-[0.25em] text-muted">
            Discover our collection
          </p>

          <h1 className="mt-3 font-serif text-4xl text-ink md:text-6xl">
            Fashionora <span className="italic">Originals</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-muted">
            Explore our complete collection of thoughtfully
            selected Fashionora products.
          </p>

          {!loading && !error && (
            <p className="mt-6 text-xs uppercase tracking-widest text-muted">
              {products.length} Products
            </p>
          )}
        </div>

        {loading && (
          <p className="py-20 text-center text-sm text-muted">
            Loading products...
          </p>
        )}

        {error && (
          <div className="py-20 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 border border-ink px-6 py-3 text-xs uppercase tracking-widest"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="py-20 text-center text-sm text-muted">
            No products are available right now.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 pt-10 sm:grid-cols-3 md:gap-x-6 md:gap-y-14 lg:grid-cols-4">
            {products.map((product) => {
              const stock =
                typeof product.stockQuantity === "number"
                  ? Math.max(0, product.stockQuantity)
                  : 0;

              const inStock = stock > 0;

              return (
                <article key={product._id}>
                  <Link
                    href={`/buy/${encodeURIComponent(product.slug)}`}
                    className="relative block aspect-[4/5] overflow-hidden bg-mist"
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

                  <div className="flex min-h-40 flex-col pt-4">
                    <Link
                      href={`/buy/${encodeURIComponent(product.slug)}`}
                      className="text-xs font-medium uppercase tracking-[0.12em] hover:opacity-60"
                    >
                      {product.name}
                    </Link>

                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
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
                        className={`text-[10px] uppercase tracking-widest ${
                          inStock ? "text-muted" : "text-red-700"
                        }`}
                      >
                        {inStock ? `${stock} in stock` : "Out of stock"}
                      </p>

                      {inStock ? (
                        <Link
                          href={`/buy/${encodeURIComponent(product.slug)}`}
                          className="mt-3 inline-flex border-b border-ink pb-1 text-[10px] uppercase tracking-widest hover:opacity-60"
                        >
                          Buy Now →
                        </Link>
                      ) : (
                        <span className="mt-3 inline-flex text-[10px] uppercase tracking-widest text-muted">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </main>
  );
}
