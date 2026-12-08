
import mongoose from "mongoose";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import Commission from "../models/commission.model.js";

interface ConfirmOrderRefundInput {
    orderId: string;
    refundReference: string;
    refundReason: string;
}

export const confirmOrderRefund = async ({
    orderId,
    refundReference,
    refundReason,
}: ConfirmOrderRefundInput) => {
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        throw new Error("Invalid order ID.");
    }

    if (!refundReference?.trim()) {
        throw new Error("Refund reference is required.");
    }

    if (!refundReason?.trim()) {
        throw new Error("Refund reason is required.");
    }

    const session = await mongoose.startSession();

    try {
        let confirmedOrder: any = null;

        await session.withTransaction(async () => {
            const order = await Order.findById(orderId).session(session);

            if (!order) {
                throw new Error("Order not found.");
            }

            const reference = refundReference.trim();

            // Idempotency: allow the same refund notification again.
            if (order.refundStatus === "processed") {
                if (order.refundReference !== reference) {
                    throw new Error(
                        "This order has already been refunded with a different reference."
                    );
                }

                confirmedOrder = order;
                return;
            }

            // A refund can only be confirmed for a paid order.
            if (order.paymentStatus !== "paid") {
                throw new Error("Only paid orders can be refunded.");
            }

            // Refunds are limited to orders that have not been shipped.
            if (
                ["shipped", "delivered", "cancelled"].includes(order.orderStatus)
            ) {
                throw new Error(
                    "This order is not eligible for a pre-shipping refund."
                );
            }

            // The refund must first be initiated and marked pending.
            if (order.refundStatus !== "pending") {
                throw new Error(
                    "A refund request must be pending before confirmation."
                );
            }

            // Prevent the same provider refund reference being used twice.
            const existingReference = await Order.findOne({
                refundReference: reference,
                _id: { $ne: order._id },
            }).session(session);

            if (existingReference) {
                throw new Error(
                    "This refund reference is already associated with another order."
                );
            }

            // Restore Fashionora-owned inventory only when it was deducted.
            for (const item of order.items) {
                if (!item.inventoryDeducted || item.inventoryRestored) {
                    continue;
                }

                const product = await Product.findById(item.productId).session(
                    session
                );

                if (!product) {
                    throw new Error(
                        `Product not found while restoring inventory: ${item.name}.`
                    );
                }

                if (
                    product.productType !== "fashionora" ||
                    product.sourceType !== "fashionora_owned"
                ) {
                    throw new Error(
                        `Unexpected inventory deduction for non-owned product: ${item.name}.`
                    );
                }

                const stockUpdate = await Product.updateOne(
                    { _id: product._id },
                    { $inc: { stockQuantity: item.quantity } },
                    { session }
                );

                if (stockUpdate.modifiedCount !== 1) {
                    throw new Error(
                        `Unable to restore inventory for ${item.name}.`
                    );
                }

                item.inventoryRestored = true;
            }

            // Update influencer commissions.
            const commissions = await Commission.find({
                orderId: order._id,
            }).session(session);

            const now = new Date();

            for (const commission of commissions) {
                if (
                    commission.status === "pending" ||
                    commission.status === "approved"
                ) {
                    commission.status = "cancelled";
                    commission.cancelledAt = now;
                    commission.cancellationReason = refundReason.trim();
                    commission.recoveryStatus = "not_required";
                    commission.recoveryAmount = 0;

                    await commission.save({ session });
                } else if (commission.status === "paid") {
                    // Preserve the paid commission for financial audit.
                    // Recovery is tracked separately.
                    if (commission.recoveryStatus === "not_required") {
                        commission.recoveryStatus = "pending";
                        commission.recoveryAmount =
                            commission.commissionAmount;
                    }

                    await commission.save({ session });
                }

                const matchingItem = order.items.find((item: any) => {
                    return (
                        String(item.productId) ===
                        String(commission.productId) &&
                        String(item.influencerId) ===
                        String(commission.influencerId) &&
                        String(item.influencerAssignmentId) ===
                        String(commission.assignmentId)
                    );
                });

                if (
                    matchingItem &&
                    (matchingItem.commissionStatus === "pending" ||
                        matchingItem.commissionStatus === "approved")
                ) {
                    matchingItem.commissionStatus = "cancelled";
                }
            }

            // Recalculate order-level commission status.
            const commissionStatuses: string[] = order.items
                .map((item: any) => item.commissionStatus as string)
                .filter((status: string) => status !== "not_applicable");

            if (commissionStatuses.length === 0) {
                order.commissionStatus = "not_applicable";
            } else if (commissionStatuses.includes("pending")) {
                order.commissionStatus = "pending";
            } else if (commissionStatuses.includes("approved")) {
                order.commissionStatus = "approved";
            } else if (commissionStatuses.includes("paid")) {
                order.commissionStatus = "paid";
            } else {
                order.commissionStatus = "cancelled";
            }

            // Complete the refund and cancellation.
            order.paymentStatus = "refunded";
            order.orderStatus = "cancelled";

            order.refundStatus = "processed";
            order.refundAmount = order.totalAmount;
            order.refundReference = reference;
            order.refundReason = refundReason.trim();
            order.refundedAt = now;

            order.cancelledAt = now;
            order.cancellationReason = refundReason.trim();

            await order.save({ session });

            confirmedOrder = order;
        });

        return confirmedOrder;
    } finally {
        await session.endSession();
    }
};
