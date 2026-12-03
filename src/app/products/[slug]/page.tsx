"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Container from "@/components/ui/Container";

type PublicProduct = {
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
  partnerBusiness: { name: string } | null;
};

export default function PublicFashionoraProductPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [product, setProduct] = useState<PublicProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `/api/public/fashionora-products/${encodeURIComponent(slug)}`,
          { cache: "no-store" }
        );
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Product not found.");
        }
        if (active) setProduct(result.product as PublicProduct);
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load this product."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProduct();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="py-16">
        <Container>
          <p className="text-sm text-muted" aria-busy="true">
            Loading product...
          </p>
        </Container>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="py-16">
        <Container className="max-w-2xl">
          <h1 className="font-display text-3xl">Product unavailable</h1>
          <p className="mt-3 text-sm text-muted">
            {error || "This product could not be found."}
          </p>
          <Link href="/" className="mt-6 inline-block text-sm underline">
            Return to Fashionora
          </Link>
        </Container>
      </main>
    );
  }

  return (
    <main className="py-10 md:py-16">
      <Container className="grid max-w-6xl gap-8 md:grid-cols-2 md:items-start">
        <div className="relative aspect-[4/5] bg-stone">
          {product.images[0] && (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          )}
        </div>
        <section className="py-2 md:py-8">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">
            {product.category}
          </p>
          <h1 className="mt-3 font-display text-3xl leading-tight md:text-4xl">
            {product.name}
          </h1>
          {(product.partnerBusiness?.name || product.brand) && (
            <p className="mt-2 text-sm text-muted">
              {product.partnerBusiness?.name || product.brand}
            </p>
          )}
          <p className="mt-5 text-lg font-medium">
            {new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: product.currency || "INR",
              maximumFractionDigits: 2,
            }).format(product.price)}
          </p>
          {product.originalPrice !== undefined &&
            product.originalPrice > product.price && (
              <p className="mt-1 text-sm text-muted line-through">
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: product.currency || "INR",
                  maximumFractionDigits: 2,
                }).format(product.originalPrice)}
              </p>
            )}
          <div className="mt-7 border-t border-line pt-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em]">
              About this product
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">
              {product.description}
            </p>
          </div>
          <p className="mt-8 border border-line bg-mist p-4 text-xs leading-5 text-muted">
            Product information only. Online purchasing is not available in this
            phase.
          </p>
        </section>
      </Container>
    </main>
  );
}
