
import { Request, Response } from "express";
import mongoose from "mongoose";
import Commission from "../models/commission.model.js";
import Order from "../models/order.model.js";
import { AuthenticatedInfluencerRequest } from "../middleware/requireInfluencerSession.js";

// GET /api/platform-admin/commissions
export const getCommissions = async (
    req: Request,
    res: Response
) => {
    try {
        const {
            status,
            influencerId,
            page = "1",
            limit = "10",
        } = req.query;

        const filter: Record<string, any> = {};

        if (
            status &&
            ["pending", "approved", "paid", "cancelled"].includes(String(status))
        ) {
            filter.status = status;
        }

        if (influencerId) {
            if (
                typeof influencerId !== "string" ||
                !mongoose.Types.ObjectId.isValid(influencerId)
            ) {
                return res.status(400).json({
                    message: "Invalid influencer ID.",
                });
            }

            filter.influencerId = influencerId;
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));
        const skip = (currentPage - 1) * pageLimit;

        const [commissions, total] = await Promise.all([
            Commission.find(filter)
                .populate("influencerId", "name email")
                .populate("productId", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit)
                .lean(),

            Commission.countDocuments(filter),
        ]);

        return res.status(200).json({
            message: "Commissions fetched successfully.",
            commissions,
            pagination: {
                total,
                currentPage,
                totalPages: Math.ceil(total / pageLimit),
                limit: pageLimit,
            },
        });
    } catch (error) {
        console.error("Get commissions error:", error);

        return res.status(500).json({
            message: "Failed to fetch commissions.",
        });
    }
};

// PATCH /api/platform-admin/commissions/:id/status
export const updateCommissionStatus = async (
    req: Request,
    res: Response
) => {
    const id = req.params.id;
    const { status } = req.body ?? {};

    if (
        typeof id !== "string" ||
        !mongoose.Types.ObjectId.isValid(id)
    ) {
        return res.status(400).json({
            message: "Invalid commission ID.",
        });
    }

    if (
        typeof status !== "string" ||
        !["approved", "paid"].includes(status)
    ) {
        return res.status(400).json({
            message: "Status must be approved or paid.",
        });
    }

    const session = await mongoose.startSession();

    let failure: {
        statusCode: number;
        message: string;
    } | null = null;

    let updatedCommission: any = null;

    try {
        await session.withTransaction(async () => {
            failure = null;
            updatedCommission = null;

            const commission = await Commission.findById(id).session(session);

            if (!commission) {
                failure = {
                    statusCode: 404,
                    message: "Commission not found.",
                };
                return;
            }

            if (commission.status === "paid") {
                failure = {
                    statusCode: 400,
                    message: "This commission has already been paid.",
                };
                return;
            }

            if (
                status === "paid" &&
                commission.status !== "approved"
            ) {
                failure = {
                    statusCode: 400,
                    message: "Approve the commission before marking it as paid.",
                };
                return;
            }

            const order = await Order.findById(commission.orderId).session(session);

            if (!order) {
                failure = {
                    statusCode: 404,
                    message: "Related order not found.",
                };
                return;
            }

            if (
                order.paymentStatus === "refunded" ||
                order.orderStatus === "cancelled"
            ) {
                failure = {
                    statusCode: 400,
                    message: "Commissions for cancelled or refunded orders cannot be updated.",
                };
                return;
            }

            // Find the order item belonging to this commission.
            const matchingItem = order.items.find((item: any) => {
                return (
                    String(item.productId) === String(commission.productId) &&
                    String(item.influencerId) === String(commission.influencerId) &&
                    String(item.influencerAssignmentId) === String(commission.assignmentId)
                );
            });

            if (!matchingItem) {
                failure = {
                    statusCode: 404,
                    message: "Matching order item for this commission was not found.",
                };
                return;
            }

            // Update the commission document.
            commission.status = status;

            if (status === "paid") {
                commission.paidAt = new Date();
            }

            await commission.save({ session });

            // Update the matching order item.
            matchingItem.commissionStatus = status;

            // Recalculate the overall order commission status.
            const applicableStatuses = order.items
                .map((item: any) => item.commissionStatus)
                .filter((itemStatus: string) => itemStatus !== "not_applicable");

            if (applicableStatuses.length === 0) {
                order.commissionStatus = "not_applicable";
            } else if (applicableStatuses.includes("pending")) {
                order.commissionStatus = "pending";
            } else if (applicableStatuses.includes("approved")) {
                order.commissionStatus = "approved";
            } else if (applicableStatuses.every(
                (itemStatus: string) => itemStatus === "paid"
            )) {
                order.commissionStatus = "paid";
            }

            await order.save({ session });

            updatedCommission = commission.toObject();
        });

        const transactionFailure = failure as {
            statusCode: number;
            message: string;
        } | null;

        if (transactionFailure !== null) {
            return res.status(transactionFailure.statusCode).json({
                message: transactionFailure.message,
            });
        }

        return res.status(200).json({
            message: "Commission and order status updated successfully.",
            commission: updatedCommission,
        });
    } catch (error) {
        console.error("Update commission status error:", error);

        return res.status(500).json({
            message: "Failed to update commission status.",
        });
    } finally {
        await session.endSession();
    }
};

// GET /api/influencer/commissions
export const getMyInfluencerCommissions = async (
    req: Request,
    res: Response
) => {
    try {
        const influencerId = (req as AuthenticatedInfluencerRequest)
            .influencerId;

        if (!influencerId || !mongoose.Types.ObjectId.isValid(influencerId)) {
            return res.status(401).json({
                success: false,
                message: "Please sign in to continue.",
            });
        }

        const {
            status,
            page = "1",
            limit = "10",
        } = req.query;

        const allowedStatuses = [
            "pending",
            "approved",
            "paid",
            "cancelled",
        ];

        if (
            status &&
            (typeof status !== "string" ||
                !allowedStatuses.includes(status))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid commission status.",
            });
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));
        const skip = (currentPage - 1) * pageLimit;

        // Always filter using the authenticated influencer ID.
        const filter: Record<string, any> = {
            influencerId: new mongoose.Types.ObjectId(influencerId),
        };

        if (typeof status === "string") {
            filter.status = status;
        }

        const [commissions, total, summaryRows] = await Promise.all([
            Commission.find(filter)
                .select(
                    "orderNumber productId orderItemQuantity orderItemSubtotal commissionType commissionValue commissionAmount currency status createdAt paidAt"
                )
                .populate("productId", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit)
                .lean(),

            Commission.countDocuments(filter),

            Commission.aggregate([
                {
                    $match: {
                        influencerId: new mongoose.Types.ObjectId(
                            influencerId
                        ),
                    },
                },
                {
                    $group: {
                        _id: {
                            currency: "$currency",
                            status: "$status",
                        },
                        amount: { $sum: "$commissionAmount" },
                        count: { $sum: 1 },
                    },
                },
            ]),
        ]);

        // Keep separate totals for each currency.
        const summary: Record<
            string,
            {
                currency: string;
                total: number;
                pending: number;
                approved: number;
                paid: number;
                cancelled: number;
                count: number;
            }
        > = {};

        for (const row of summaryRows) {
            const currency = row._id.currency || "INR";

            if (!summary[currency]) {
                summary[currency] = {
                    currency,
                    total: 0,
                    pending: 0,
                    approved: 0,
                    paid: 0,
                    cancelled: 0,
                    count: 0,
                };
            }

            const item = summary[currency];

            item.count += row.count;
            item[row._id.status as
                "pending" | "approved" | "paid" | "cancelled"] += row.amount;

            if (row._id.status !== "cancelled") {
                item.total += row.amount;
            }
        }

        return res.status(200).json({
            success: true,
            message: "Your commissions fetched successfully.",
            summary: Object.values(summary),
            commissions,
            pagination: {
                total,
                currentPage,
                totalPages: Math.ceil(total / pageLimit),
                limit: pageLimit,
            },
        });
    } catch (error) {
        console.error("Get influencer commissions error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your commissions.",
        });
    }
};