
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Container from "@/components/ui/Container";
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

export default function CuratedPicksPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [redirectingId, setRedirectingId] = useState("");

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
        setError("Unable to load curated picks. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(products.map((product) => product.category).filter(Boolean))
      ).sort(),
    ],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;

      const matchesSearch =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.brand?.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        product.retailer?.toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [products, search, category]);

  const handleProductClick = async (productId: string) => {
    try {
      setRedirectingId(productId);

      const redirectUrl = await getAffiliateRedirectUrl(productId);

      window.location.assign(redirectUrl);
    } catch (err) {
      console.error("Product click error:", err);
      setRedirectingId("");
      alert("Unable to open this product. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-white py-12 md:py-20">
      <Container>
        <div className="mb-10 border-b border-line pb-8 md:mb-14">
          <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
            THE FASHIONORA EDIT
          </p>

          <h1 className="font-serif text-4xl tracking-tight md:text-6xl">
            Curated <span className="italic">Picks</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Discover products selected by our editors across fashion, beauty,
            wellness and more.
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:max-w-sm">
            <label htmlFor="product-search" className="sr-only">
              Search products
            </label>

            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products or brands..."
              className="w-full border-b border-ink bg-transparent px-1 py-3 text-sm outline-none placeholder:text-muted focus:border-b-2"
            />
          </div>

          <p className="text-xs text-muted">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
          </p>
        </div>

        {categories.length > 1 && (
          <div className="mb-10 flex gap-3 overflow-x-auto border-b border-line pb-4">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`shrink-0 pb-2 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  category === item
                    ? "border-b border-ink text-ink"
                    : "text-muted hover:text-ink"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <p className="py-20 text-center text-sm text-muted">
            Loading curated picks...
          </p>
        )}

        {!loading && error && (
          <p className="py-20 text-center text-sm text-muted">{error}</p>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <p className="py-20 text-center text-sm text-muted">
            {products.length === 0
              ? "No curated products available right now."
              : "No products match your search."}
          </p>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 sm:gap-x-5 md:grid-cols-4 md:gap-y-14">
            {filteredProducts.map((product) => (
              <button
                key={product._id}
                type="button"
                onClick={() => handleProductClick(product._id)}
                disabled={!!redirectingId}
                className="group block w-full text-left disabled:cursor-wait"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-line">
                  {product.images?.[0] && (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      unoptimized
                      quality={90}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                </div>

                <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.12em]">
                  {product.brand || product.category}
                </p>

                <p className="mt-1 text-xs leading-relaxed">
                  {product.name}
                </p>

                <p className="mt-2 text-[13px]">
                  {product.currency === "INR" ? "₹" : ""}
                  {product.price.toLocaleString("en-IN")}

                  {product.originalPrice != null && (
                    <span className="ml-2 text-muted line-through">
                      {product.currency === "INR" ? "₹" : ""}
                      {product.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </p>

                <span className="mt-2 inline-block border-b border-ink pb-0.5 text-[10px] font-medium uppercase tracking-[0.12em]">
                  {redirectingId === product._id
                    ? "Opening..."
                    : `View at ${product.retailer || "Retailer"} →`}
                </span>
              </button>
            ))}
          </div>
        )}

        <p className="mt-16 max-w-xl text-[11px] leading-relaxed text-muted">
          Affiliate disclosure: Some links on Fashionora are affiliate links.
          If you buy, we may earn a commission at no extra cost to you. It never
          changes what we recommend.
        </p>
      </Container>
    </main>
  );
}
