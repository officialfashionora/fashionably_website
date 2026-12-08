import { Request, Response } from "express";
import mongoose from "mongoose";

import InfluencerProductClick from "../models/influencerProductClick.model.js";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import { AuthenticatedInfluencerRequest } from "../middleware/requireInfluencerSession.js";

export const getInfluencerPerformance = async (
    req: AuthenticatedInfluencerRequest,
    res: Response
) => {
    try {
        if (!req.influencerId) {
            return res.status(401).json({
                success: false,
                message: "Influencer authentication required.",
            });
        }

        const influencerObjectId = new mongoose.Types.ObjectId(
            req.influencerId
        );

        const [
            totalClicks,
            totalConversions,
            clickStats,
            conversionStats,
        ] = await Promise.all([
            InfluencerProductClick.countDocuments({
                influencerId: influencerObjectId,
            }),

            Order.countDocuments({
                "items.influencerId": influencerObjectId,
            }),

            InfluencerProductClick.aggregate([
                {
                    $match: {
                        influencerId: influencerObjectId,
                    },
                },
                {
                    $group: {
                        _id: "$productId",
                        clicks: { $sum: 1 },
                    },
                },
            ]),

            Order.aggregate([
                { $unwind: "$items" },
                {
                    $match: {
                        "items.influencerId": influencerObjectId,
                    },
                },
                {
                    $group: {
                        _id: "$items.productId",
                        orderIds: { $addToSet: "$_id" },
                    },
                },
                {
                    $project: {
                        conversions: { $size: "$orderIds" },
                    },
                },
            ]),
        ]);

        const productIds = [
            ...new Set([
                ...clickStats.map((item) => item._id.toString()),
                ...conversionStats.map((item) => item._id.toString()),
            ]),
        ];

        const products = productIds.length
            ? await Product.find({
                  _id: {
                      $in: productIds.map(
                          (id) => new mongoose.Types.ObjectId(id)
                      ),
                  },
              }).select("_id name slug")
            : [];

        const productMap = new Map(
            products.map((product) => [
                product._id.toString(),
                product,
            ])
        );

        const clicksMap = new Map(
            clickStats.map((item) => [
                item._id.toString(),
                item.clicks,
            ])
        );

        const conversionsMap = new Map(
            conversionStats.map((item) => [
                item._id.toString(),
                item.conversions,
            ])
        );

        const productPerformance = productIds
            .map((productId) => {
                const product = productMap.get(productId);

                if (!product) return null;

                const clicks = clicksMap.get(productId) || 0;
                const conversions =
                    conversionsMap.get(productId) || 0;

                return {
                    productId,
                    productName: product.name,
                    slug: product.slug,
                    clicks,
                    conversions,
                    conversionRate:
                        clicks > 0
                            ? Number(
                                  ((conversions / clicks) * 100).toFixed(2)
                              )
                            : 0,
                };
            })
            .filter(Boolean)
            .sort((a, b) => b!.clicks - a!.clicks);

        return res.status(200).json({
            success: true,
            message: "Influencer performance fetched successfully.",
            summary: {
                totalClicks,
                totalConversions,
                conversionRate:
                    totalClicks > 0
                        ? Number(
                              ((totalConversions / totalClicks) * 100).toFixed(2)
                          )
                        : 0,
            },
            products: productPerformance,
        });
    } catch (error) {
        console.error("Influencer performance error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch influencer performance.",
        });
    }
};