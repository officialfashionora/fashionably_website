import { Request, Response, NextFunction } from "express";
import Influencer from "../models/influencer.model.js";
import {
    INFLUENCER_SESSION_COOKIE,
    isInfluencerSessionConfigured,
    verifyInfluencerSession,
} from "../auth/influencerSession.js";

export type SafeInfluencerProfile = {
    _id: unknown;
    name: string;
    email: string;
    phone: string;
    socialMedia: { platform: string; url: string }[];
    status: string;
    approvalStatus: string;
};

export type AuthenticatedInfluencerRequest = Request & {
    influencerId?: string;
    influencerProfile?: SafeInfluencerProfile;
};

export async function requireInfluencerSession(
    req: Request,
    res: Response,
    next: NextFunction
) {
    if (!isInfluencerSessionConfigured()) {
        return res.status(500).json({
            success: false,
            message: "Influencer authentication is not configured.",
        });
    }

    const session = verifyInfluencerSession(
        req.cookies?.[INFLUENCER_SESSION_COOKIE]
    );
    if (!session) {
        return res.status(401).json({
            success: false,
            message: "Please sign in to continue.",
        });
    }

    try {
        const influencer = await Influencer.findById(session.influencerId)
            .select("_id name email phone socialMedia status approvalStatus")
            .lean();

        if (!influencer) {
            return res.status(401).json({
                success: false,
                message: "Please sign in to continue.",
            });
        }
        if (
            influencer.status !== "active" ||
            influencer.approvalStatus === "pending"
        ) {
            return res.status(403).json({
                success: false,
                message: "This influencer account is not active.",
            });
        }

        const authenticatedRequest = req as AuthenticatedInfluencerRequest;
        authenticatedRequest.influencerId = String(influencer._id);
        authenticatedRequest.influencerProfile = {
            ...influencer,
            approvalStatus: influencer.approvalStatus || "approved",
        };
        return next();
    } catch (error) {
        console.error("Unable to verify influencer session.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to verify influencer session.",
        });
    }
}
