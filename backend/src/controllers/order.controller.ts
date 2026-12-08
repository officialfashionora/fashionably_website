import { Request, Response } from "express";
import mongoose from "mongoose";
import Order from "../models/order.model.js";
import { confirmOrderPayment } from "../services/orderPayment.service.js";

// GET /api/platform-admin/orders
// Fetch all orders with optional filters and pagination
export const getOrders = async (req: Request, res: Response) => {
    try {
        const {
            orderStatus,
            paymentStatus,
            search,
            page = "1",
            limit = "10",
        } = req.query;

        const filter: Record<string, any> = {};

        if (orderStatus) {
            filter.orderStatus = orderStatus;
        }

        if (paymentStatus) {
            filter.paymentStatus = paymentStatus;
        }

        if (search && typeof search === "string") {
            filter.$or = [
                { orderNumber: { $regex: search, $options: "i" } },
                {
                    "deliveryAddress.email": {
                        $regex: search,
                        $options: "i",
                    },
                },
                {
                    "deliveryAddress.fullName": {
                        $regex: search,
                        $options: "i",
                    },
                },
            ];
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(
            100,
            Math.max(1, Number(limit) || 10)
        );

        const skip = (currentPage - 1) * pageLimit;

        const [orders, totalOrders] = await Promise.all([
            Order.find(filter)
                .select("-paymentSignature")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit)
                .lean(),

            Order.countDocuments(filter),
        ]);

        return res.status(200).json({
            message: "Orders fetched successfully.",
            orders,
            pagination: {
                totalOrders,
                currentPage,
                totalPages: Math.ceil(totalOrders / pageLimit),
                limit: pageLimit,
            },
        });
    } catch (error) {
        console.error("Get orders error:", error);
        return res.status(500).json({
            message: "Failed to fetch orders.",
        });
    }
};

// GET /api/platform-admin/orders/:id
// Fetch one order by ID
export const getOrderById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;

        if (typeof id !== "string") {
            return res.status(400).json({
                message: "Invalid order ID.",
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid order ID.",
            });
        }

        const order = await Order.findById(id)
            .select("-paymentSignature")
            .lean();

        if (!order) {
            return res.status(404).json({
                message: "Order not found.",
            });
        }

        return res.status(200).json({
            message: "Order fetched successfully.",
            order,
        });
    } catch (error) {
        console.error("Get order by ID error:", error);
        return res.status(500).json({
            message: "Failed to fetch order.",
        });
    }
};



// PATCH /api/platform-admin/orders/:id/status
export const updateOrderStatus = async (
    req: Request,
    res: Response
) => {
    try {
        const id = req.params.id;

        // Match the frontend request: { status: "confirmed" }
        const { status: orderStatus } = req.body ?? {};

        if (
            typeof id !== "string" ||
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return res.status(400).json({
                message: "Invalid order ID.",
            });
        }

        const allowedStatuses = [
            "pending",
            "confirmed",
            "processing",
            "shipped",
            "delivered",
            "cancelled",
        ];

        if (
            typeof orderStatus !== "string" ||
            !allowedStatuses.includes(orderStatus)
        ) {
            return res.status(400).json({
                message: "Invalid order status.",
            });
        }

        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found.",
            });
        }

        // Cancelled and delivered orders are final.
        if (
            order.orderStatus === "cancelled" ||
            order.orderStatus === "delivered"
        ) {
            return res.status(400).json({
                message: `A ${order.orderStatus} order cannot be updated.`,
            });
        }

        // Unpaid orders can only be cancelled.
        if (orderStatus === "cancelled") {
            if (order.paymentStatus === "paid") {
                return res.status(400).json({
                    message:
                        "Paid orders require verified refund confirmation before cancellation.",
                });
            }

            if (order.orderStatus !== "pending") {
                return res.status(400).json({
                    message:
                        "Only pending unpaid orders can be cancelled.",
                });
            }

            const hasDeductedInventory = order.items.some(
                (item: any) => item.inventoryDeducted === true
            );

            if (hasDeductedInventory) {
                return res.status(400).json({
                    message:
                        "Inventory was already deducted. Review this order before cancellation.",
                });
            }

            order.orderStatus = "cancelled";
            order.cancelledAt = new Date();

            await order.save();

            return res.status(200).json({
                message: "Unpaid order cancelled successfully.",
                order,
            });
        }

        // Block fulfilment when a refund is pending.
        if (order.refundStatus === "pending") {
            return res.status(400).json({
                message:
                    "This order has a pending refund request and cannot proceed through fulfilment.",
            });
        }

        // Only paid orders can proceed through fulfilment.
        if (order.paymentStatus !== "paid") {
            return res.status(400).json({
                message:
                    "Only paid orders can be confirmed or processed.",
            });
        }

        // Enforce the correct order-status sequence.
        const allowedTransitions: Record<string, string[]> = {
            pending: ["confirmed"],
            confirmed: ["processing"],
            processing: ["shipped"],
            shipped: ["delivered"],
        };

        const nextStatuses = allowedTransitions[order.orderStatus] || [];

        if (!nextStatuses.includes(orderStatus)) {
            return res.status(400).json({
                message:
                    `Cannot change order status from ${order.orderStatus} to ${orderStatus}.`,
            });
        }

        order.orderStatus = orderStatus as typeof order.orderStatus;

        await order.save();

        return res.status(200).json({
            message: "Order status updated successfully.",
            order,
        });
    } catch (error) {
        console.error("Update order status error:", error);

        return res.status(500).json({
            message: "Failed to update order status.",
        });
    }
};

// PATCH /api/platform-admin/orders/:id/refund-request
export const requestOrderRefund = async (
    req: Request,
    res: Response
) => {
    try {
        const id = req.params.id;
        const { refundReason } = req.body ?? {};

        if (
            typeof id !== "string" ||
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return res.status(400).json({
                message: "Invalid order ID.",
            });
        }

        if (
            typeof refundReason !== "string" ||
            !refundReason.trim()
        ) {
            return res.status(400).json({
                message: "Refund reason is required.",
            });
        }

        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found.",
            });
        }

        if (order.paymentStatus !== "paid") {
            return res.status(400).json({
                message: "Only paid orders can be refunded.",
            });
        }

        if (
            ["shipped", "delivered", "cancelled"].includes(
                order.orderStatus
            )
        ) {
            return res.status(400).json({
                message:
                    "Refund requests are only allowed before shipping.",
            });
        }

        if (order.refundStatus === "pending") {
            return res.status(409).json({
                message: "A refund request is already pending.",
            });
        }

        if (order.refundStatus === "processed") {
            return res.status(409).json({
                message: "This order has already been refunded.",
            });
        }

        order.refundStatus = "pending";
        order.refundReason = refundReason.trim();

        await order.save();

        return res.status(200).json({
            message:
                "Refund request recorded. Awaiting verified refund confirmation.",
            order,
        });
    } catch (error) {
        console.error("Request order refund error:", error);

        return res.status(500).json({
            message: "Failed to create refund request.",
        });
    }
};

// DEVELOPMENT ONLY: Simulate verified payment for commission testing.
export const testConfirmOrderPayment = async (
    req: Request,
    res: Response
) => {
    if (
        process.env.NODE_ENV === "production" ||
        process.env.ENABLE_TEST_PAYMENT_ENDPOINT !== "true"
    ) {
        return res.status(404).json({
            message: "Endpoint not available.",
        });
    }

    try {
        const id = req.params.id;
        const { paymentReference } = req.body ?? {};

        if (
            typeof id !== "string" ||
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return res.status(400).json({
                message: "Invalid order ID.",
            });
        }

        if (
            typeof paymentReference !== "string" ||
            !paymentReference.trim()
        ) {
            return res.status(400).json({
                message: "Payment reference is required.",
            });
        }

        const order = await confirmOrderPayment({
            orderId: id,
            paymentReference: paymentReference.trim(),
        });

        return res.status(200).json({
            success: true,
            message: "Development payment simulation completed.",
            order,
        });
    } catch (error) {
        console.error("Test payment confirmation error:", error);

        return res.status(400).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Unable to simulate payment.",
        });
    }
};