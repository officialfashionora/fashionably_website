
import { Request, Response } from "express";
import InfluencerProductClick from "../models/influencerProductClick.model.js";
import InfluencerProductAssignment from "../models/influencerProductAssignment.model.js";
import Product from "../models/product.model.js";

export const trackInfluencerProductClick = async (
    req: Request,
    res: Response
) => {
    try {
        const { slug, referralCode } = req.body;

        if (
            typeof slug !== "string" ||
            typeof referralCode !== "string" ||
            !slug.trim() ||
            !referralCode.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Product slug and referral code are required.",
            });
        }

        const product = await Product.findOne({
            slug: slug.trim(),
            status: "published",
            influencerEligible: true,
            productType: "fashionora",
        }).select("_id");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found or not eligible for influencer referrals.",
            });
        }

        const assignment = await InfluencerProductAssignment.findOne({
            referralCode: referralCode.trim(),
            productId: product._id,
            active: true,
        }).select("_id influencerId productId");

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Invalid or inactive referral link.",
            });
        }

        await InfluencerProductClick.create({
            assignmentId: assignment._id,
            influencerId: assignment.influencerId,
            productId: assignment.productId,
        });

        return res.status(201).json({
            success: true,
            message: "Referral click recorded successfully.",
        });
    } catch (error) {
        console.error("Influencer click tracking error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to record referral click.",
        });
    }
};
