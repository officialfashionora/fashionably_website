
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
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

export default function CuratedPicks({
  showExploreAllLink = true,
}: {
  showExploreAllLink?: boolean;
} = {}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/public/products", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to load products");
        }

        setProducts(data.products || []);
      } catch (err) {
        setError("Unable to load curated picks.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleProductClick = async (productId: string) => {
    try {
      const redirectUrl = await getAffiliateRedirectUrl(productId);
      window.location.assign(redirectUrl);
    } catch (error) {
      console.error("Product click error:", error);
      alert("Unable to open this product. Please try again.");
    }
  };

  return (
    <section id="picks" className="py-14 md:py-20">
      <Container>
        <Reveal>
          <SectionHeading
            title="Curated"
            italic="picks"
            note="A short list our editors would buy themselves."
          />
        </Reveal>

        {loading && (
          <p className="py-10 text-center text-sm text-muted">
            Loading curated picks...
          </p>
        )}

        {error && (
          <p className="py-10 text-center text-sm text-muted">
            {error}
          </p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">
            No curated products available right now.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <div
            role="region"
            aria-label="Curated product picks"
            tabIndex={0}
            className="grid grid-flow-col auto-cols-[56%] snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-5 sm:auto-cols-[38%] md:auto-cols-[calc((100%-3.75rem)/4)] md:gap-5"
          >
            {products.map((product, index) => (
              <Reveal key={product._id} delay={index * 120} className="snap-start">
                <button
                  type="button"
                  onClick={() => handleProductClick(product._id)}
                  className="group block w-full text-left"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-line">
                    {product.images?.[0] && (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        unoptimized
                        quality={90}
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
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
              </Reveal>
            ))}
          </div>
        )}

        {showExploreAllLink &&
          !loading &&
          !error &&
          products.length > 0 && (
            <div className="mt-10 flex justify-center">
              <Link
                href="/curated-picks"
                className="inline-flex items-center gap-3 border border-ink px-8 py-4 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors hover:bg-ink hover:text-white"
              >
                Explore All Curated Picks
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}

        <p
          id="disclosure"
          className="mt-10 max-w-xl text-[11px] leading-relaxed text-muted"
        >
          Affiliate disclosure: some links on Fashionora are affiliate links.
          If you buy, we may earn a commission at no extra cost to you.
          It never changes what we recommend.
        </p>
      </Container>
    </section>
  );
}
