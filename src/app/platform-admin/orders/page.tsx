"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Order = {
    _id: string;
    orderNumber: string;
    items: {
        name: string;
        quantity: number;
        unitPrice: number;
        subtotal: number;
    }[];
    deliveryAddress: {
        fullName: string;
        email: string;
        phone: string;
        city: string;
        state: string;
    };
    subtotal: number;
    shippingCharge: number;
    totalAmount: number;
    currency: string;
    orderStatus:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
    paymentStatus: "pending" | "paid" | "failed" | "refunded";
    createdAt: string;
};

type Pagination = {
    totalOrders: number;
    currentPage: number;
    totalPages: number;
    limit: number;
};

const orderStatuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
] as const;

const paymentStatuses = [
    "pending",
    "paid",
    "failed",
    "refunded",
] as const;

function statusStyle(status: string) {
    switch (status) {
        case "paid":
        case "delivered":
            return "bg-green-50 text-green-700";
        case "failed":
        case "cancelled":
            return "bg-red-50 text-red-700";
        case "shipped":
        case "processing":
        case "confirmed":
            return "bg-blue-50 text-blue-700";
        default:
            return "bg-amber-50 text-amber-700";
    }
}

function formatAmount(amount: number, currency = "INR") {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(amount);
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [pagination, setPagination] = useState<Pagination>({
        totalOrders: 0,
        currentPage: 1,
        totalPages: 0,
        limit: 10,
    });

    const [search, setSearch] = useState("");
    const [orderStatus, setOrderStatus] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                page: String(pagination.currentPage),
                limit: String(pagination.limit),
            });

            if (search.trim()) params.set("search", search.trim());
            if (orderStatus) params.set("orderStatus", orderStatus);
            if (paymentStatus) params.set("paymentStatus", paymentStatus);

            const response = await fetch(
                `/api/platform-admin/orders?${params.toString()}`,
                { cache: "no-store" }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch orders.");
            }

            setOrders(data.orders || []);
            if (data.pagination) {
                setPagination((previous) => ({
                    ...previous,
                    ...data.pagination,
                }));
            }
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to fetch orders."
            );
        } finally {
            setLoading(false);
        }
    }, [
        pagination.currentPage,
        pagination.limit,
        search,
        orderStatus,
        paymentStatus,
    ]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchOrders();
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchOrders]);

    function changeFilter(
        type: "order" | "payment",
        value: string
    ) {
        setPagination((previous) => ({
            ...previous,
            currentPage: 1,
        }));

        if (type === "order") setOrderStatus(value);
        else setPaymentStatus(value);
    }

    return (
        <div className="min-h-screen bg-white px-4 py-8 text-black sm:px-6 lg:px-10">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8">
                    <div className="mb-3 text-xs uppercase tracking-[0.2em] text-gray-400">
                        Platform Admin / Orders
                    </div>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight">
                                Order Management
                            </h1>
                            <p className="mt-2 text-sm text-gray-500">
                                View customer orders and manage their fulfilment status.
                            </p>
                        </div>

                        <button
                            onClick={() => fetchOrders()}
                            disabled={loading}
                            className="border border-gray-200 px-5 py-2.5 text-sm transition hover:bg-gray-50 disabled:opacity-50"
                        >
                            {loading ? "Refreshing..." : "Refresh orders"}
                        </button>
                    </div>
                </div>

                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="border border-gray-200 p-5">
                        <p className="text-xs uppercase tracking-wider text-gray-400">
                            Total orders
                        </p>
                        <p className="mt-3 text-3xl font-semibold">
                            {pagination.totalOrders}
                        </p>
                    </div>

                    <div className="border border-gray-200 p-5">
                        <p className="text-xs uppercase tracking-wider text-gray-400">
                            Current page
                        </p>
                        <p className="mt-3 text-3xl font-semibold">
                            {pagination.currentPage}
                        </p>
                    </div>

                    <div className="border border-gray-200 p-5">
                        <p className="text-xs uppercase tracking-wider text-gray-400">
                            Total pages
                        </p>
                        <p className="mt-3 text-3xl font-semibold">
                            {pagination.totalPages}
                        </p>
                    </div>
                </div>

                <div className="mb-6 flex flex-col gap-3 lg:flex-row">
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPagination((previous) => ({
                                ...previous,
                                currentPage: 1,
                            }));
                        }}
                        placeholder="Search order number, customer name or email..."
                        className="min-w-0 flex-1 border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
                    />

                    <select
                        value={orderStatus}
                        onChange={(event) => changeFilter("order", event.target.value)}
                        className="border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
                    >
                        <option value="">All order statuses</option>
                        {orderStatuses.map((status) => (
                            <option key={status} value={status}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </option>
                        ))}
                    </select>

                    <select
                        value={paymentStatus}
                        onChange={(event) => changeFilter("payment", event.target.value)}
                        className="border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
                    >
                        <option value="">All payment statuses</option>
                        {paymentStatuses.map((status) => (
                            <option key={status} value={status}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>

                {notice && (
                    <div className="mb-4 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {notice}
                    </div>
                )}

                {error && (
                    <div className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div className="overflow-x-auto border border-gray-200">
                    <table className="w-full min-w-[1050px] text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                            <tr>
                                <th className="px-5 py-4">Order</th>
                                <th className="px-5 py-4">Customer</th>
                                <th className="px-5 py-4">Date</th>
                                <th className="px-5 py-4">Amount</th>
                                <th className="px-5 py-4">Payment</th>
                                <th className="px-5 py-4">Order status</th>
                                <th className="px-5 py-4">Details</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center text-gray-500">
                                        Loading orders...
                                    </td>
                                </tr>
                            ) : orders.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center">
                                        <p className="font-medium">No orders found</p>
                                        <p className="mt-2 text-sm text-gray-500">
                                            Orders will appear here when customers place them.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                    <tr key={order._id} className="hover:bg-gray-50/70">
                                        <td className="px-5 py-5 font-medium">
                                            {order.orderNumber}
                                        </td>

                                        <td className="px-5 py-5">
                                            <p className="font-medium">
                                                {order.deliveryAddress?.fullName || "—"}
                                            </p>
                                            <p className="mt-1 text-xs text-gray-500">
                                                {order.deliveryAddress?.email || "—"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-5 text-gray-600">
                                            {new Date(order.createdAt).toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="px-5 py-5 font-medium">
                                            {formatAmount(order.totalAmount, order.currency)}
                                        </td>

                                        <td className="px-5 py-5">
                                            <span
                                                className={`inline-block px-2.5 py-1 text-xs capitalize ${statusStyle(order.paymentStatus)}`}
                                            >
                                                {order.paymentStatus}
                                            </span>
                                        </td>

                                        <td className="px-5 py-5">
                                            <span
                                                className={`inline-block px-2.5 py-1 text-xs capitalize ${statusStyle(order.orderStatus)}`}
                                            >
                                                {order.orderStatus}
                                            </span>
                                        </td>

                                        <td className="px-5 py-5">
                                            <Link
                                                href={`/platform-admin/orders/${order._id}`}
                                                className="text-xs font-medium underline underline-offset-4 hover:text-gray-500"
                                            >
                                                View order
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-5 flex items-center justify-between">
                    <p className="text-xs text-gray-500">
                        Page {pagination.currentPage} of {pagination.totalPages}
                    </p>

                    <div className="flex gap-2">
                        <button
                            onClick={() =>
                                setPagination((previous) => ({
                                    ...previous,
                                    currentPage: Math.max(1, previous.currentPage - 1),
                                }))
                            }
                            disabled={loading || pagination.currentPage <= 1}
                            className="border border-gray-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            onClick={() =>
                                setPagination((previous) => ({
                                    ...previous,
                                    currentPage: Math.min(
                                        previous.totalPages,
                                        previous.currentPage + 1
                                    ),
                                }))
                            }
                            disabled={
                                loading ||
                                pagination.totalPages === 0 ||
                                pagination.currentPage >= pagination.totalPages
                            }
                            className="border border-gray-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}