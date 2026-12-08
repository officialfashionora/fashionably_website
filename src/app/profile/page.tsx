
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Customer = {
  _id: string;
  name: string;
  email: string;
};

type OrderItem = {
  productId: string;
  name: string;
  slug: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  currency: string;
};

type Order = {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  shippingCharge: number;
  totalAmount: number;
  currency: string;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  deliveryAddress?: {
    email?: string;
  };
};

export default function ProfilePage() {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const authResponse = await fetch("/api/customer/auth/me", {
          cache: "no-store",
          credentials: "include",
        });

        const authData = await authResponse.json();

        if (!authResponse.ok || !authData.customer) {
          window.location.href = "/login";
          return;
        }

        setCustomer(authData.customer);

        const ordersResponse = await fetch("/api/public/orders", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const ordersData = await ordersResponse.json();

        if (!ordersResponse.ok) {
          throw new Error(
            ordersData.message || "Unable to load your orders."
          );
        }

        setOrders(ordersData.orders || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const formatPrice = (amount: number, currency = "INR") =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);

  const statusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
      case "paid":
        return "bg-green-50 text-green-700";
      case "cancelled":
      case "failed":
        return "bg-red-50 text-red-700";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-white px-5 py-20 text-center">
        <p className="text-sm text-neutral-500">Loading your account...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-white px-5 py-20 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 border border-black px-6 py-3 text-xs uppercase tracking-widest"
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] px-4 py-10 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="border-b border-neutral-200 pb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">
            My Account
          </p>

          <h1 className="mt-3 text-3xl font-serif text-black sm:text-4xl">
            Welcome, {customer?.name}
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            {customer?.email}
          </p>
        </div>

        <section className="py-10">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
                Your purchases
              </p>
              <h2 className="mt-2 text-2xl font-serif text-black">
                My Orders
              </h2>
            </div>

            <span className="text-sm text-neutral-500">
              {orders.length} {orders.length === 1 ? "Order" : "Orders"}
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="border border-neutral-200 bg-white px-6 py-16 text-center">
              <h3 className="font-serif text-xl text-black">
                No orders yet
              </h3>
              <p className="mt-2 text-sm text-neutral-500">
                Your orders will appear here after you make a purchase.
              </p>
              <Link
                href="/"
                className="mt-6 inline-block bg-black px-7 py-3 text-xs uppercase tracking-widest text-white"
              >
                Explore Fashionora
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <article
                  key={order._id}
                  className="border border-neutral-200 bg-white p-5 sm:p-7"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-neutral-100 pb-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs text-neutral-500">
                        Order number
                      </p>
                      <p className="mt-1 text-sm font-semibold text-black">
                        {order.orderNumber}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs capitalize ${statusClass(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs capitalize ${statusClass(order.paymentStatus)}`}
                      >
                        Payment: {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-neutral-100">
                    {order.items.map((item, index) => (
                      <div
                        key={`${item.productId}-${index}`}
                        className="flex items-center gap-4 py-5"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-20 w-20 shrink-0 bg-neutral-100 object-cover"
                          />
                        ) : (
                          <div className="h-20 w-20 shrink-0 bg-neutral-100" />
                        )}

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-medium text-black">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-xs text-neutral-500">
                            Quantity: {item.quantity}
                          </p>
                          <p className="mt-2 text-sm text-black">
                            {formatPrice(item.unitPrice, item.currency)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col justify-between gap-4 border-t border-neutral-100 pt-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs text-neutral-500">
                        Total amount
                      </p>
                      <p className="mt-1 text-lg font-semibold text-black">
                        {formatPrice(order.totalAmount, order.currency)}
                      </p>
                    </div>

                    <Link
                      href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.deliveryAddress?.email || customer?.email || "")}`}
                      className="inline-flex items-center justify-center border border-black px-6 py-3 text-xs uppercase tracking-widest text-black transition hover:bg-black hover:text-white"
                    >
                      Track Order
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
