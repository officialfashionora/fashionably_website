
import { Request, Response } from "express";
import mongoose from "mongoose";
import Order from "../models/order.model.js";
import { AuthenticatedInfluencerRequest } from "../middleware/requireInfluencerSession.js";

export const getInfluencerConversions = async (
    req: Request,
    res: Response
) => {
    try {
        const influencerReq = req as AuthenticatedInfluencerRequest;
        const influencerId = influencerReq.influencerId;

        if (!influencerId) {
            return res.status(401).json({
                success: false,
                message: "Please sign in to continue.",
            });
        }

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number(req.query.limit) || 10)
        );
        const skip = (page - 1) * limit;

        const influencerObjectId = new mongoose.Types.ObjectId(
            influencerId
        );

        const result = await Order.aggregate([
            {
                $match: {
                    "items.influencerId": influencerObjectId,
                },
            },
            {
                $project: {
                    orderNumber: 1,
                    createdAt: 1,
                    orderStatus: 1,
                    paymentStatus: 1,
                    currency: 1,
                    items: {
                        $filter: {
                            input: "$items",
                            as: "item",
                            cond: {
                                $eq: [
                                    "$$item.influencerId",
                                    influencerObjectId,
                                ],
                            },
                        },
                    },
                },
            },
            {
                $addFields: {
                    conversionAmount: {
                        $sum: "$items.subtotal",
                    },
                },
            },
            {
                $facet: {
                    summary: [
                        {
                            $group: {
                                _id: null,
                                totalConversions: { $sum: 1 },
                                paidOrders: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$paymentStatus", "paid"] },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                                pendingOrders: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$paymentStatus", "pending"] },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                                confirmedOrders: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $in: [
                                                    "$orderStatus",
                                                    [
                                                        "confirmed",
                                                        "processing",
                                                        "shipped",
                                                        "delivered",
                                                    ],
                                                ],
                                            },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                totalConversions: 1,
                                paidOrders: 1,
                                pendingOrders: 1,
                                confirmedOrders: 1,
                            },
                        },
                    ],
                    conversions: [
                        { $sort: { createdAt: -1 } },
                        { $skip: skip },
                        { $limit: limit },
                        {
                            $project: {
                                orderNumber: 1,
                                createdAt: 1,
                                orderStatus: 1,
                                paymentStatus: 1,
                                currency: 1,
                                conversionAmount: 1,
                                items: {
                                    name: 1,
                                    slug: 1,
                                    quantity: 1,
                                    subtotal: 1,
                                    referralCode: 1,
                                },
                            },
                        },
                    ],
                    totalRecords: [
                        { $count: "count" },
                    ],
                },
            },
        ]);

        const data = result[0];

        const summary = data?.summary?.[0] || {
            totalConversions: 0,
            paidOrders: 0,
            pendingOrders: 0,
            confirmedOrders: 0,
        };

        const total = data?.totalRecords?.[0]?.count || 0;

        return res.status(200).json({
            success: true,
            message: "Your referral conversions fetched successfully.",
            summary,
            conversions: data?.conversions || [],
            pagination: {
                total,
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                limit,
            },
        });
    } catch (error) {
        console.error("Influencer conversions error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch referral conversions.",
        });
    }
};
