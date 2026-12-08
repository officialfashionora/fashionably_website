
"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FormEvent, useCallback, useEffect, useState } from "react";

type OrderItem = {
  name: string;
  slug: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

type TrackedOrder = {
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  shippingCharge: number;
  totalAmount: number;
  currency: string;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
};

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrderNumber = searchParams.get("orderNumber") || "";
  const initialEmail = searchParams.get("email") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [email, setEmail] = useState(initialEmail);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const trackOrder = useCallback(
    async (lookupOrderNumber: string, lookupEmail: string) => {
      setLoading(true);
      setError("");
      setOrder(null);

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) {
          throw new Error("API configuration is missing.");
        }

        const params = new URLSearchParams({
          orderNumber: lookupOrderNumber.trim(),
          email: lookupEmail.trim(),
        });

        const response = await fetch(
          `${apiUrl}/api/public/orders/track?${params.toString()}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.order) {
          throw new Error(
            data.message || "Unable to find your order."
          );
        }

        setOrder(data.order);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  function handleTrackOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void trackOrder(orderNumber, email);
  }

  useEffect(() => {
    if (initialOrderNumber && initialEmail) {
      void Promise.resolve().then(() =>
        trackOrder(initialOrderNumber, initialEmail)
      );
    }
  }, [initialEmail, initialOrderNumber, trackOrder]);

  function formatPrice(amount: number, currency: string) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  }

  function formatStatus(status: string) {
    return status
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  return (
    <main className="min-h-screen bg-white px-5 py-16 text-black">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
            Fashionora
          </p>

          <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
            Track your order
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-neutral-500">
            Check the latest status and details of your Fashionora order.
          </p>
        </div>

        <form
          onSubmit={handleTrackOrder}
          className="mt-12 space-y-5 border border-neutral-200 p-6 sm:p-8"
        >
          <div>
            <label className="mb-2 block text-xs font-medium">
              Order number
            </label>
            <input
              required
              value={orderNumber}
              onChange={(event) =>
                setOrderNumber(event.target.value)
              }
              placeholder="e.g. FRL-1796644401974-9B486B"
              className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium">
              Email address
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email used during purchase"
              className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Checking order..." : "Track order"}
          </button>
        </form>

        {order && (
          <section className="mt-10 border border-neutral-200 p-6 sm:p-8">
            <div className="flex flex-col gap-2 border-b border-neutral-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-neutral-500">
                  Order number
                </p>
                <p className="mt-2 font-medium">
                  {order.orderNumber}
                </p>
              </div>

              <p className="text-xs text-neutral-500">
                Placed on{" "}
                {new Date(order.createdAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )}
              </p>
            </div>

            <div className="grid gap-4 py-6 sm:grid-cols-2">
              <div className="bg-neutral-50 p-4">
                <p className="text-xs text-neutral-500">
                  Order status
                </p>
                <p className="mt-2 font-medium">
                  {formatStatus(order.orderStatus)}
                </p>
              </div>

              <div className="bg-neutral-50 p-4">
                <p className="text-xs text-neutral-500">
                  Payment status
                </p>
                <p className="mt-2 font-medium">
                  {formatStatus(order.paymentStatus)}
                </p>
              </div>
            </div>

            <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
              Order items
            </h2>

            <div className="mt-5 space-y-5">
              {order.items.map((item, index) => (
                <div
                  key={`${item.slug}-${index}`}
                  className="flex gap-4"
                >
                  {item.image ? (
                    <div className="relative h-24 w-20 shrink-0 bg-neutral-100">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-24 w-20 shrink-0 bg-neutral-100" />
                  )}

                  <div className="flex flex-1 flex-col justify-center">
                    <p className="text-sm font-medium">
                      {item.name}
                    </p>
                    <p className="mt-2 text-xs text-neutral-500">
                      Quantity: {item.quantity}
                    </p>
                    <p className="mt-2 text-sm">
                      {formatPrice(item.subtotal, order.currency)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 space-y-3 border-t border-neutral-200 pt-5 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500">Subtotal</span>
                <span>
                  {formatPrice(order.subtotal, order.currency)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-neutral-500">
                  Shipping charge
                </span>
                <span>
                  {formatPrice(
                    order.shippingCharge,
                    order.currency
                  )}
                </span>
              </div>

              <div className="flex justify-between border-t border-neutral-200 pt-4 font-medium">
                <span>Total</span>
                <span>
                  {formatPrice(order.totalAmount, order.currency)}
                </span>
              </div>
            </div>
          </section>
        )}

        <p className="mt-8 text-center text-xs leading-6 text-neutral-400">
          Keep your order number and purchase email safe.
          You will need both to check your order again.
        </p>
      </div>
    </main>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white px-5 py-16 text-center">
          <p className="text-sm text-neutral-500">Loading order tracking...</p>
        </main>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
