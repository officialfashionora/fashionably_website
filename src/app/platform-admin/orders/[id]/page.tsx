"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type OrderItem = {
    productId: string;
    name: string;
    slug: string;
    image?: string;
    quantity: number;
    unitPrice: number;
    currency: string;
    subtotal: number;
    influencerId?: string;
    influencerAssignmentId?: string;
    referralCode?: string;
    commissionAmount?: number;
    commissionStatus?: string;
};

type DeliveryAddress = {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    district: string;
    state: string;
    postalCode: string;
    country: string;
};

type Order = {
    _id: string;
    orderNumber: string;
    items: OrderItem[];
    deliveryAddress: DeliveryAddress;
    subtotal: number;
    shippingCharge: number;
    totalAmount: number;
    currency: string;
    orderStatus: string;
    paymentStatus: string;
    paymentGateway?: string;
    paymentReference?: string;
    commissionAmount?: number;
    commissionStatus?: string;
    createdAt: string;
    updatedAt: string;
    refundStatus?: string;
    refundAmount?: number;
    refundReason?: string;
    refundedAt?: string;
    cancellationReason?: string;
};

type Commission = {
    _id: string;
    orderId: string;
    influencerId?: {
        name?: string;
        email?: string;
    };
    productId?: {
        name?: string;
    };
    referralCode?: string;
    commissionType: string;
    commissionValue: number;
    commissionAmount: number;
    currency: string;
    status: string;
};

function formatAmount(amount: number, currency = "INR") {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(amount);
}

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        paid: "bg-green-50 text-green-700",
        delivered: "bg-green-50 text-green-700",
        failed: "bg-red-50 text-red-700",
        cancelled: "bg-red-50 text-red-700",
        shipped: "bg-blue-50 text-blue-700",
        processing: "bg-blue-50 text-blue-700",
        confirmed: "bg-blue-50 text-blue-700",
        refunded: "bg-purple-50 text-purple-700",
        pending: "bg-amber-50 text-amber-700",
        approved: "bg-blue-50 text-blue-700",
    };

    return (
        <span
            className={`inline-block px-3 py-1 text-xs capitalize ${styles[status] || "bg-gray-100 text-gray-700"
                }`}
        >
            {status}
        </span>
    );
}

function DetailRow({
    label,
    value,
}: {
    label: string;
    value?: string | number;
}) {
    return (
        <div className="flex min-w-0 items-start justify-between gap-4 border-b border-gray-100 py-3 text-sm">
            <span className="shrink-0 text-gray-500">{label}</span>
            <span className="min-w-0 max-w-[65%] break-words text-right font-medium text-black">
                {value || "—"}
            </span>
        </div>
    );
}

export default function OrderDetailsPage() {
    const params = useParams<{ id: string }>();
    const orderId = params.id;

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(false);
    const [notice, setNotice] = useState("");
    const [commissions, setCommissions] = useState<Commission[]>([]);
    const [commissionUpdating, setCommissionUpdating] = useState<string | null>(null);

    const fetchOrder = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `/api/platform-admin/orders/${encodeURIComponent(orderId)}`,
                { cache: "no-store" }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch order details.");
            }

            setOrder(data.order || data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to fetch order details."
            );
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    const fetchCommissions = useCallback(async () => {
        console.log("FETCH COMMISSIONS CALLED", orderId);
        try {
            const response = await fetch(
                "/api/platform-admin/commissions?page=1&limit=100",
                { cache: "no-store" }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch commissions.");
            }

            const allCommissions: Commission[] = data.commissions || [];

            setCommissions(
                allCommissions.filter(
                    (commission) => String(commission.orderId) === String(orderId)
                )
            );
        } catch (err) {
            console.error("Commission fetch error:", err);
        }
    }, [orderId]);

    async function handleCommissionUpdate(
        commissionId: string,
        status: "approved" | "paid"
    ) {
        try {
            setCommissionUpdating(commissionId);
            setNotice("");
            setError("");

            const response = await fetch(
                `/api/platform-admin/commissions/${encodeURIComponent(commissionId)}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update commission.");
            }

            setNotice(
                status === "approved"
                    ? "Commission approved successfully."
                    : "Payout recorded successfully."
            );

            await fetchCommissions();
            await fetchOrder();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update commission."
            );
        } finally {
            setCommissionUpdating(null);
        }
    }

    useEffect(() => {
        if (orderId) {
            fetchOrder();
            fetchCommissions();
        }
    }, [orderId, fetchOrder, fetchCommissions]);

    async function handleStatusUpdate(newStatus: string) {
        if (!order) return;

        try {
            setUpdating(true);
            setNotice("");
            setError("");

            const response = await fetch(
                `/api/platform-admin/orders/${encodeURIComponent(orderId)}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status: newStatus }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update order status.");
            }

            setNotice("Order status updated successfully.");
            await fetchOrder();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update order status."
            );
        } finally {
            setUpdating(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-white p-10 text-center text-sm text-gray-500">
                Loading order details...
            </div>
        );
    }

    if (error && !order) {
        return (
            <div className="min-h-screen bg-white px-6 py-10">
                <Link
                    href="/platform-admin/orders"
                    className="text-sm underline underline-offset-4"
                >
                    ← Back to orders
                </Link>

                <div className="mt-8 border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                    {error}
                </div>
            </div>
        );
    }

    if (!order) return null;

    const address = order.deliveryAddress;

    return (
        <div className="min-h-screen bg-white px-4 py-8 text-black sm:px-6 lg:px-10">
            <div className="mx-auto max-w-6xl">
                <Link
                    href="/platform-admin/orders"
                    className="text-sm text-gray-500 transition hover:text-black"
                >
                    ← Back to orders
                </Link>

                <div className="mt-6 flex flex-col justify-between gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-gray-400">
                            Platform Admin / Orders / Details
                        </p>

                        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
                            Order Details
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Order #{order.orderNumber}
                        </p>
                    </div>

                    <div className="text-sm text-gray-500">
                        Placed on{" "}
                        {new Date(order.createdAt).toLocaleString("en-IN")}
                    </div>
                </div>

                {notice && (
                    <div className="mt-6 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {notice}
                    </div>
                )}

                {error && (
                    <div className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div className="mt-8 grid grid-cols-1 items-start gap-5 lg:grid-cols-5">
                    <div className="space-y-5 lg:col-span-3">
                        <section className="border border-gray-200 p-5 sm:p-6">
                            <h2 className="text-lg font-semibold">Ordered products</h2>

                            <div className="mt-5 divide-y divide-gray-100">
                                {order.items?.map((item, index) => (
                                    <div
                                        key={`${item.productId}-${index}`}
                                        className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                                    >
                                        <div className="flex items-center gap-4">
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="h-16 w-16 border border-gray-100 object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-16 w-16 items-center justify-center bg-gray-100 text-xs text-gray-400">
                                                    No image
                                                </div>
                                            )}

                                            <div>
                                                <p className="font-medium">{item.name}</p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Quantity: {item.quantity}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Unit price:{" "}
                                                    {formatAmount(item.unitPrice, item.currency)}
                                                </p>
                                                {item.referralCode && (
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Referral code: {item.referralCode}
                                                    </p>
                                                )}

                                                {item.commissionAmount !== undefined && (
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Commission: {formatAmount(item.commissionAmount, item.currency)}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <p className="font-semibold">
                                            {formatAmount(item.subtotal, item.currency)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="border border-gray-200 p-5 sm:p-6">
                            <h2 className="text-lg font-semibold">Delivery address</h2>

                            <div className="mt-4">
                                <p className="font-medium">{address.fullName}</p>
                                <p className="mt-2 text-sm text-gray-600">
                                    {address.addressLine1}
                                </p>

                                {address.addressLine2 && (
                                    <p className="text-sm text-gray-600">
                                        {address.addressLine2}
                                    </p>
                                )}

                                <p className="text-sm text-gray-600">
                                    {[
                                        address.city,
                                        address.district,
                                        address.state,
                                        address.postalCode,
                                    ]
                                        .filter(Boolean)
                                        .join(", ")}
                                </p>

                                <p className="text-sm text-gray-600">
                                    {address.country}
                                </p>

                                <div className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-600">
                                    <p>Email: {address.email}</p>
                                    <p className="mt-1">Phone: {address.phone}</p>
                                </div>
                            </div>
                        </section>
                    </div>

                    <div className="space-y-5 lg:col-span-2">
                        <section className="border border-gray-200 p-5">
                            <h2 className="text-lg font-semibold">Order status</h2>

                            <div className="mt-4">
                                <p className="mb-2 text-xs text-gray-500">Current status</p>
                                <StatusBadge status={order.orderStatus} />
                            </div>

                            <div className="mt-5">
                                {order.orderStatus === "cancelled" ||
                                order.orderStatus === "delivered" ? (
                                    <div>
                                        <p className="mb-2 text-xs text-gray-500">
                                            Final order status
                                        </p>
                                        <StatusBadge status={order.orderStatus} />
                                        <p className="mt-2 text-xs text-gray-400">
                                            This order has reached its final status and cannot be changed.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <label className="mb-2 block text-xs text-gray-500">
                                            Update order status
                                        </label>

                                        <select
                                            value=""
                                            disabled={updating}
                                            onChange={(event) => {
                                                if (event.target.value) {
                                                    handleStatusUpdate(event.target.value);
                                                }
                                            }}
                                            className="w-full border border-gray-200 bg-white px-3 py-3 text-sm capitalize outline-none focus:border-black disabled:opacity-50"
                                        >
                                            <option value="">
                                                Select next status
                                            </option>

                                            {order.paymentStatus !== "paid" &&
                                                order.orderStatus === "pending" && (
                                                    <option value="cancelled">
                                                        Cancelled
                                                    </option>
                                                )}

                                            {order.paymentStatus === "paid" &&
                                                order.orderStatus === "pending" && (
                                                    <option value="confirmed">
                                                        Confirmed
                                                    </option>
                                                )}

                                            {order.paymentStatus === "paid" &&
                                                order.orderStatus === "confirmed" && (
                                                    <option value="processing">
                                                        Processing
                                                    </option>
                                                )}

                                            {order.paymentStatus === "paid" &&
                                                order.orderStatus === "processing" && (
                                                    <option value="shipped">
                                                        Shipped
                                                    </option>
                                                )}

                                            {order.paymentStatus === "paid" &&
                                                order.orderStatus === "shipped" && (
                                                    <option value="delivered">
                                                        Delivered
                                                    </option>
                                                )}
                                        </select>

                                        <p className="mt-2 text-xs text-gray-400">
                                            {updating
                                                ? "Updating order..."
                                                : "Only valid next statuses are available."}
                                        </p>
                                    </>
                                )}
                            </div>
                        </section>

                        <section className="border border-gray-200 p-5">
                            <h2 className="text-lg font-semibold">Payment details</h2>

                            <div className="mt-3">
                                <DetailRow
                                    label="Payment status"
                                    value={order.paymentStatus}
                                />
                                <DetailRow
                                    label="Payment gateway"
                                    value={order.paymentGateway}
                                />
                                <DetailRow
                                    label="Payment reference"
                                    value={order.paymentReference}
                                />
                            </div>
                        </section>
                        {order.refundStatus && order.refundStatus !== "not_requested" && (
                            <section className="border border-gray-200 p-5">
                                <h2 className="text-lg font-semibold">Refund details</h2>

                                <div className="mt-3">
                                    <DetailRow
                                        label="Refund status"
                                        value={order.refundStatus}
                                    />
                                    <DetailRow
                                        label="Refund amount"
                                        value={formatAmount(order.refundAmount || 0, order.currency)}
                                    />
                                    <DetailRow
                                        label="Refund reason"
                                        value={order.refundReason}
                                    />
                                    <DetailRow
                                        label="Refunded on"
                                        value={
                                            order.refundedAt
                                                ? new Date(order.refundedAt).toLocaleString("en-IN")
                                                : undefined
                                        }
                                    />
                                </div>
                            </section>
                        )}
                        <section className="border border-gray-200 p-5">
                            <h2 className="text-lg font-semibold">Order summary</h2>

                            <div className="mt-3">
                                <DetailRow
                                    label="Subtotal"
                                    value={formatAmount(order.subtotal, order.currency)}
                                />
                                <DetailRow
                                    label="Shipping"
                                    value={formatAmount(
                                        order.shippingCharge,
                                        order.currency
                                    )}
                                />

                                <div className="flex justify-between gap-4 pt-4">
                                    <span className="font-semibold">Total</span>
                                    <span className="text-lg font-semibold">
                                        {formatAmount(order.totalAmount, order.currency)}
                                    </span>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                <section className="mt-5 border border-gray-200 bg-white p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-2 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Influencer commission
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Referral and commission details for this order
                            </p>
                        </div>

                        <span className="text-xs text-gray-400">
                            {commissions.length} record{commissions.length !== 1 ? "s" : ""}
                        </span>
                    </div>

                    {commissions.length === 0 ? (
                        <p className="py-5 text-sm text-gray-500">
                            No commission records found for this order.
                        </p>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {commissions.map((commission) => (
                                <div key={commission._id} className="py-5">
                                    <div className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                                        <DetailRow
                                            label="Influencer"
                                            value={commission.influencerId?.name}
                                        />

                                        <DetailRow
                                            label="Email"
                                            value={commission.influencerId?.email}
                                        />

                                        <DetailRow
                                            label="Product"
                                            value={commission.productId?.name}
                                        />

                                        <DetailRow
                                            label="Commission rate"
                                            value={`${commission.commissionValue}${commission.commissionType === "percentage" ? "%" : " INR (fixed)"}`}
                                        />

                                        <DetailRow
                                            label="Commission amount"
                                            value={formatAmount(
                                                commission.commissionAmount,
                                                commission.currency
                                            )}
                                        />

                                        <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-3">
                                            <span className="text-sm text-gray-500">
                                                Commission status
                                            </span>
                                            <StatusBadge status={commission.status} />
                                        </div>
                                    </div>

                                    {commission.referralCode && (
                                        <div className="mt-3 border-b border-gray-100 py-3">
                                            <p className="text-sm text-gray-500">
                                                Referral code
                                            </p>
                                            <p className="mt-2 break-all text-sm font-medium text-black">
                                                {commission.referralCode}
                                            </p>
                                        </div>
                                    )}

                                    <div className="mt-5">
                                        {commission.status === "pending" && (
                                            <button
                                                type="button"
                                                disabled={commissionUpdating === commission._id}
                                                onClick={() =>
                                                    handleCommissionUpdate(
                                                        commission._id,
                                                        "approved"
                                                    )
                                                }
                                                className="w-full bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-50 sm:w-auto"
                                            >
                                                {commissionUpdating === commission._id
                                                    ? "Updating..."
                                                    : "Approve Commission"}
                                            </button>
                                        )}

                                        {commission.status === "approved" && (
                                            <button
                                                type="button"
                                                disabled={commissionUpdating === commission._id}
                                                onClick={() =>
                                                    handleCommissionUpdate(
                                                        commission._id,
                                                        "paid"
                                                    )
                                                }
                                                className="w-full bg-green-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-green-800 disabled:opacity-50 sm:w-auto"
                                            >
                                                {commissionUpdating === commission._id
                                                    ? "Updating..."
                                                    : "Record Payout"}
                                            </button>
                                        )}

                                        {commission.status === "paid" && (
                                            <p className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 sm:inline-block">
                                                Commission payout completed.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}