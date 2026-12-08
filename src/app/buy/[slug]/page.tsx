"use client";

import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";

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
  sourceType?: "fashionora_owned" | "partner_brand";
  stockQuantity?: number;
  partnerBusiness?: { name: string } | null;
};

type Customer = {
  _id: string;
  name: string;
  email: string;
  deliveryAddress?: DeliveryAddress;
};

type DeliveryAddress = {
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  district: string;
  state: string;
  postalCode: string;
  country: string;
};

const initialAddress: DeliveryAddress = {
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  district: "",
  state: "",
  postalCode: "",
  country: "India",
};

export default function BuyProductPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();

  const slug = params.slug;
  const referralCode = searchParams.get("ref") ?? "";
  const productPath = `/buy/${encodeURIComponent(slug)}`;
  const originalQuery = searchParams.toString();
  const checkoutReturnParams = new URLSearchParams(originalQuery);
  checkoutReturnParams.set("checkout", "1");
  const checkoutReturnPath = `${productPath}?${checkoutReturnParams.toString()}`;
  const shouldResumeCheckout = searchParams.get("checkout") === "1";
  const trackedClick = useRef("");

  const [product, setProduct] = useState<Product | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] =
    useState<DeliveryAddress>(initialAddress);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkCustomerSession() {
      setAuthLoading(true);
      setAuthError("");

      try {
        const currentPagePath = originalQuery
          ? `${productPath}?${originalQuery}`
          : productPath;

        const response = await fetch("/api/customer/auth/me", {
          cache: "no-store",
          credentials: "include",
        });

        if (response.status === 401) {
          if (active) {
            router.replace(
              `/login?next=${encodeURIComponent(currentPagePath)}`
            );
          }
          return;
        }

        const data = await response.json();

        if (!response.ok || !data.success || !data.customer) {
          throw new Error(
            data.message || "Unable to verify your Fashionora account."
          );
        }

        if (active) {
          const currentCustomer = data.customer as Customer;

          setCustomer(currentCustomer);
          setFullName(currentCustomer.name || "");
          setEmail(currentCustomer.email || "");

          setAddress({
            ...initialAddress,
            ...currentCustomer.deliveryAddress,
          });

          // Only open delivery form when checkout=1 is present.
          if (shouldResumeCheckout) {
            setShowDeliveryForm(true);
          }
        }
      } catch (requestError) {
        if (active) {
          setAuthError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to verify your Fashionora account."
          );
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    void checkCustomerSession();

    return () => {
      active = false;
    };
  }, [
    originalQuery,
    productPath,
    router,
    shouldResumeCheckout,
  ]);

  useEffect(() => {
    let cancelled = false;

    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/public/fashionora-products/${encodeURIComponent(slug)}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.product) {
          throw new Error(data.message || "Product not found.");
        }

        if (!cancelled) {
          setProduct(data.product);
          setQuantity(1);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load product."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (slug) fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!slug || !referralCode || !customer) return;

    const clickKey = `${slug}:${referralCode}`;

    // Prevent duplicate tracking during the same component lifecycle.
    if (trackedClick.current === clickKey) return;

    trackedClick.current = clickKey;

    fetch("/api/public/orders/track-click", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        slug,
        referralCode,
      }),
      keepalive: true,
    }).catch((error) => {
      console.error("Referral click tracking failed:", error);
    });
  }, [slug, referralCode, customer]);

  function updateAddress(
    field: keyof DeliveryAddress,
    value: string
  ) {
    setAddress((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!product) return;

    if (!customer) {
      router.replace(`/login?next=${encodeURIComponent(checkoutReturnPath)}`);
      return;
    }

    if (!referralCode && product.sourceType !== "fashionora_owned") {
      setError("This purchase requires a valid influencer referral link.");
      return;
    }

    if (
      product.sourceType === "fashionora_owned" &&
      (typeof product.stockQuantity !== "number" ||
        product.stockQuantity < quantity)
    ) {
      setError("Insufficient product stock.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/public/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product._id,
          quantity,
          referralCode,
          fullName,
          email,
          deliveryAddress: address,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace(`/login?next=${encodeURIComponent(checkoutReturnPath)}`);
        return;
      }

      if (!response.ok || !data.order) {
        throw new Error(data.message || "Unable to place your order.");
      }

      setOrderNumber(data.order.orderNumber);
      setSuccess(
        data.message ||
        "Your order has been placed. Payment is pending."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBuyNow() {
    if (!product) return;
    setError("");

    try {
      const response = await fetch("/api/customer/auth/me", {
        cache: "no-store",
        credentials: "include",
      });

      if (response.status === 401) {
        router.replace(`/login?next=${encodeURIComponent(checkoutReturnPath)}`);
        return;
      }

      const data = await response.json();
      if (!response.ok || !data.success || !data.customer) {
        throw new Error(
          data.message || "Unable to verify your Fashionora account."
        );
      }

      if (
        product.sourceType === "fashionora_owned" &&
        (typeof product.stockQuantity !== "number" ||
          product.stockQuantity < 1)
      ) {
        setError("This product is currently out of stock.");
        return;
      }

      if (!referralCode && product.sourceType !== "fashionora_owned") {
        setError(
          "Please open this product using a valid influencer referral link."
        );
        return;
      }

      const currentCustomer = data.customer as Customer;
      setCustomer(currentCustomer);
      setFullName(currentCustomer.name || "");
      setEmail(currentCustomer.email || "");
      setAddress({
        ...initialAddress,
        ...currentCustomer.deliveryAddress,
      });
      setShowDeliveryForm(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to verify your Fashionora account."
      );
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    setError("");

    try {
      const response = await fetch("/api/customer/auth/logout", {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to sign out.");
      }

      router.replace(`/login?next=${encodeURIComponent(checkoutReturnPath)}`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to sign out."
      );
    } finally {
      setSigningOut(false);
    }
  }

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: product?.currency || "INR",
      maximumFractionDigits: 2,
    }).format(price);

  if (authLoading || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-sm text-neutral-500">
          {authLoading ? "Preparing your checkout..." : "Loading product..."}
        </p>
      </main>
    );
  }

  if (authError) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white px-6">
        <div className="max-w-md text-center">
          <h1 className="font-serif text-3xl">Account verification unavailable</h1>
          <p className="mt-3 text-sm text-neutral-500">{authError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 border-b border-black pb-1 text-xs font-medium uppercase tracking-[0.14em]"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white px-6">
        <div className="max-w-md text-center">
          <h1 className="font-serif text-3xl">Product unavailable</h1>
          <p className="mt-3 text-sm text-neutral-500">{error}</p>
        </div>
      </main>
    );
  }

  if (!product) return null;

  const isFashionoraOwned = product.sourceType === "fashionora_owned";
  const availableStock =
    typeof product.stockQuantity === "number" &&
    Number.isFinite(product.stockQuantity)
      ? Math.max(0, Math.floor(product.stockQuantity))
      : 0;
  const maximumQuantity = isFashionoraOwned
    ? Math.min(5, availableStock)
    : 5;
  const isOutOfStock = isFashionoraOwned && availableStock < 1;

  if (success) {
    return (
      <main className="min-h-screen bg-white px-6 py-20">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-2xl text-green-700">
            ✓
          </div>

          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">
            Fashionora
          </p>

          <h1 className="mt-4 font-serif text-4xl">
            Thank you for your order
          </h1>

          <p className="mt-4 text-sm leading-7 text-neutral-600">
            {success}
          </p>

          <div className="mt-8 border border-neutral-200 p-6 text-left">
            <p className="text-xs uppercase tracking-wider text-neutral-500">
              Order number
            </p>
            <p className="mt-2 font-medium">{orderNumber}</p>

            <p className="mt-5 text-xs uppercase tracking-wider text-neutral-500">
              Payment status
            </p>
            <p className="mt-2 font-medium">Pending</p>
          </div>
          <a
            href="/track-order"
            className="mt-6 inline-block w-full bg-black px-6 py-4 text-center text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
          >
            Track your order
          </a>

          <p className="mt-4 text-xs leading-6 text-neutral-500">
            Save your order number and email address. You will need
            both to check your order status later.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-12 lg:grid-cols-2 lg:gap-20">
        <section>
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
            Your selection
          </p>

          <div className="relative mt-5 aspect-[4/5] overflow-hidden bg-neutral-100">
            {product.images?.[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-neutral-400">
                No product image available
              </div>
            )}
          </div>

          <div className="mt-6">
            <p className="text-xs uppercase tracking-wider text-neutral-500">
              {product.brand || product.category}
            </p>

            <h1 className="mt-2 font-serif text-3xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm leading-7 text-neutral-600">
              {product.description}
            </p>

            <div className="mt-5 flex items-center gap-3">
              <span className="text-xl font-medium">
                {formatPrice(product.price)}
              </span>

              {product.originalPrice &&
                product.originalPrice > product.price && (
                  <span className="text-sm text-neutral-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
            </div>

            {isFashionoraOwned && (
              <p
                className={`mt-3 text-sm font-medium ${
                  isOutOfStock
                    ? "text-red-600"
                    : availableStock <= 5
                      ? "text-amber-700"
                      : "text-green-700"
                }`}
              >
                {isOutOfStock
                  ? "Out of stock"
                  : availableStock <= 5
                    ? `Only ${availableStock} left in stock`
                    : "In stock"}
              </p>
            )}
          </div>
        </section>

        <section>
          {showDeliveryForm && customer ? (
            <>
              <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
                Complete your purchase
              </p>

              <h2 className="mt-3 font-serif text-3xl">
                Delivery details
              </h2>
              <p className="mt-3 text-xs leading-6 text-neutral-500">
                Delivery details are editable and saved to your account when
                you place the order.
              </p>

              <button
                type="button"
                onClick={() => setShowDeliveryForm(false)}
                className="mt-3 text-xs text-neutral-500 underline underline-offset-4"
              >
                Back to product
              </button>

              <div className="mt-5 border border-neutral-200 bg-neutral-50 p-4">
                <p className="text-[10px] uppercase tracking-[0.14em] text-neutral-500">
                  Account details for this order
                </p>
                <div className="space-y-2">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    maxLength={120}
                    className="w-full border rounded-md p-3"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    maxLength={254}
                    className="w-full border rounded-md p-3"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={signingOut}
                  className="mt-3 text-xs text-neutral-500 underline underline-offset-4 disabled:opacity-50"
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div>
                  <label className="mb-2 block text-xs font-medium">
                    Phone *
                  </label>
                  <input
                    required
                    type="tel"
                    maxLength={32}
                    value={address.phone}
                    onChange={(e) => updateAddress("phone", e.target.value)}
                    className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                    placeholder="Phone number"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium">
                    Address line 1 *
                  </label>
                  <input
                    required
                    maxLength={200}
                    value={address.addressLine1}
                    onChange={(e) =>
                      updateAddress("addressLine1", e.target.value)
                    }
                    className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                    placeholder="House number, street"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium">
                    Address line 2
                  </label>
                  <input
                    maxLength={200}
                    value={address.addressLine2}
                    onChange={(e) =>
                      updateAddress("addressLine2", e.target.value)
                    }
                    className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                    placeholder="Landmark, area (optional)"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {(
                    [
                      ["city", "City"],
                      ["district", "District"],
                      ["state", "State"],
                      ["postalCode", "Postal code"],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field}>
                      <label className="mb-2 block text-xs font-medium">
                        {label} *
                      </label>
                      <input
                        required
                        maxLength={field === "postalCode" ? 20 : 100}
                        value={address[field]}
                        onChange={(e) =>
                          updateAddress(field, e.target.value)
                        }
                        className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                        placeholder={label}
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium">
                    Country *
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={address.country}
                    onChange={(e) =>
                      updateAddress("country", e.target.value)
                    }
                    className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium">
                    Quantity
                  </label>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                  >
                    {Array.from(
                      { length: maximumQuantity },
                      (_, index) => index + 1
                    ).map((number) => (
                      <option key={number} value={number}>
                        {number}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <p className="text-sm text-red-600">{error}</p>
                )}

                <div className="border-t border-neutral-200 pt-5">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>
                      {formatPrice(product.price * quantity)}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between font-medium">
                    <span>Total</span>
                    <span>
                      {formatPrice(product.price * quantity)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    (!referralCode && !isFashionoraOwned) ||
                    (isFashionoraOwned && quantity > availableStock)
                  }
                  className="w-full bg-black px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Placing order..." : "Place order"}
                </button>

                <p className="text-center text-xs leading-6 text-neutral-500">
                  Your order will be created with payment pending.
                </p>
              </form>
            </>
          ) : (
            <div className="flex h-full flex-col justify-center">
              <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
                Fashionora exclusive
              </p>

              <h2 className="mt-3 font-serif text-4xl">
                Make it yours.
              </h2>

              <p className="mt-4 text-sm leading-7 text-neutral-600">
                A considered choice, selected for you.
                Continue to enter your delivery details and place your order.
              </p>
              <p className="mt-4 text-xs leading-6 text-neutral-500">
                {customer
                  ? `Signed in as ${customer.name} (${customer.email})`
                  : "Sign in or create an account to continue to delivery details."}
              </p>

              {error && (
                <p className="mt-5 text-sm text-red-600">{error}</p>
              )}

              <button
                type="button"
                onClick={() => void handleBuyNow()}
                disabled={isOutOfStock}
                className="mt-8 w-full bg-black px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isOutOfStock ? "Out of stock" : "Buy Now"}
              </button>

              <p className="mt-4 text-center text-xs text-neutral-500">
                {referralCode
                  ? "Influencer referral purchase"
                  : "Direct purchase · No shopping cart required"}
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}