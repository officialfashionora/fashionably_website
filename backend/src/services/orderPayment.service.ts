
import mongoose from "mongoose";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import Commission from "../models/commission.model.js";

interface ConfirmOrderPaymentInput {
    orderId: string;
    paymentReference: string;
}

export const confirmOrderPayment = async ({
    orderId,
    paymentReference,
}: ConfirmOrderPaymentInput) => {
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        throw new Error("Invalid order ID.");
    }

    if (!paymentReference?.trim()) {
        throw new Error("Payment reference is required.");
    }

    const session = await mongoose.startSession();

    try {
        let confirmedOrder: any = null;

        await session.withTransaction(async () => {
            const order = await Order.findById(orderId).session(session);

            if (!order) {
                throw new Error("Order not found.");
            }

            if (order.paymentStatus === "paid") {
                const existingReference = order.paymentReference?.trim();

                if (existingReference !== paymentReference.trim()) {
                    throw new Error(
                        "This order has already been paid with a different payment reference."
                    );
                }
                confirmedOrder = order;
                return;
            }

            if (
                order.paymentStatus !== "pending" ||
                order.orderStatus === "cancelled"
            ) {
                throw new Error(
                    "This order cannot be marked as paid."
                );
            }

            // Process stock and commissions for each order item.
            for (const item of order.items) {
                const product = await Product.findById(item.productId)
                    .session(session);

                if (!product) {
                    throw new Error(
                        `Product not found: ${item.name}`
                    );
                }

                // Inventory belongs only to Fashionora-owned products.
                if (
                    product.productType === "fashionora" &&
                    product.sourceType === "fashionora_owned"
                ) {
                    if (
                        typeof product.stockQuantity !== "number" ||
                        product.stockQuantity < item.quantity
                    ) {
                        throw new Error(
                            `Insufficient stock for ${product.name}.`
                        );
                    }

                    const stockUpdate = await Product.updateOne(
                        {
                            _id: product._id,
                            stockQuantity: { $gte: item.quantity },
                        },
                        {
                            $inc: {
                                stockQuantity: -item.quantity,
                            },
                        },
                        { session }
                    );

                    if (stockUpdate.modifiedCount !== 1) {
                        throw new Error(
                            `Unable to deduct stock for ${product.name}.`
                        );
                    }

                    item.inventoryDeducted = true;
                }

                // Create commission only for attributed influencer sales.
                if (
                    item.influencerId &&
                    item.influencerAssignmentId
                ) {
                    const commissionSettings =
                        product.influencerCommission;

                    if (!commissionSettings) {
                        throw new Error(
                            `Commission settings missing for ${product.name}.`
                        );
                    }

                    const commissionAmount =
                        commissionSettings.commissionType === "percentage"
                            ? (item.subtotal *
                                commissionSettings.commissionValue) /
                            100
                            : commissionSettings.commissionValue *
                            item.quantity;

                    const roundedCommission =
                        Math.round(commissionAmount * 100) / 100;

                    await Commission.create(
                        [
                            {
                                orderId: order._id,
                                influencerId: item.influencerId,
                                productId: item.productId,
                                assignmentId: item.influencerAssignmentId,
                                referralCode: item.referralCode,
                                orderNumber: order.orderNumber,
                                orderItemQuantity: item.quantity,
                                orderItemSubtotal: item.subtotal,
                                commissionType:
                                    commissionSettings.commissionType,
                                commissionValue:
                                    commissionSettings.commissionValue,
                                commissionAmount: roundedCommission,
                                currency: item.currency,
                                status: "pending",
                            },
                        ],
                        { session }
                    );

                    item.commissionAmount = roundedCommission;
                    item.commissionStatus = "pending";
                } else {
                    item.commissionAmount = 0;
                    item.commissionStatus = "not_applicable";
                }
            }

            order.paymentStatus = "paid";
            order.paymentReference = paymentReference.trim();
            order.commissionAmount = order.items.reduce(
                (total: number, item: any) =>
                    total + (Number(item.commissionAmount) || 0),
                0
            );

            order.commissionStatus = order.items.some(
                (item: any) => item.commissionStatus === "pending"
            )
                ? "pending"
                : "not_applicable";

            await order.save({ session });

            confirmedOrder = order;
        });

        return confirmedOrder;
    } finally {
        await session.endSession();
    }
};
