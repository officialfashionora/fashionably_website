import { Request, Response } from "express";
import Influencer from "../models/influencer.model.js";
import {
    hashInfluencerPassword,
    hashInfluencerSetupToken,
} from "../utils/influencerSecurity.js";

export async function completeInfluencerPasswordSetup(
    req: Request,
    res: Response
) {
    const token = req.body?.token;
    const password = req.body?.password;

    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
        res.status(400).json({
            success: false,
            message: "The setup link is invalid or expired.",
        });
        return;
    }
    if (
        typeof password !== "string" ||
        password.length < 12 ||
        password.length > 128
    ) {
        res.status(400).json({
            success: false,
            message: "Password must be between 12 and 128 characters.",
        });
        return;
    }

    try {
        const now = new Date();
        const tokenHash = hashInfluencerSetupToken(token);
        const influencer = await Influencer.findOne({
            setupStatus: "pending",
            setupTokenHash: tokenHash,
            setupTokenExpiresAt: { $gt: now },
        }).select("+setupTokenHash +setupTokenExpiresAt");

        if (!influencer) {
            res.status(400).json({
                success: false,
                message: "The setup link is invalid or expired.",
            });
            return;
        }

        const passwordHash = await hashInfluencerPassword(password);
        const completed = await Influencer.findOneAndUpdate(
            {
                _id: influencer._id,
                setupStatus: "pending",
                setupTokenHash: tokenHash,
                setupTokenExpiresAt: { $gt: now },
            },
            {
                $set: {
                    passwordHash,
                    setupStatus: "completed",
                    setupCompletedAt: now,
                },
                $unset: {
                    setupTokenHash: "",
                    setupTokenExpiresAt: "",
                },
            },
            { new: true, runValidators: true }
        );

        if (!completed) {
            res.status(400).json({
                success: false,
                message: "The setup link is invalid, expired, or already used.",
            });
            return;
        }

        res.status(200).json({
            success: true,
            setupStatus: "completed",
            status: completed.status,
            message:
                completed.status === "active"
                    ? "Password setup is complete. You can now sign in."
                    : "Password setup is complete. An Admin must activate your account before you can sign in.",
        });
    } catch {
        console.error("Influencer password setup failed.");
        res.status(500).json({
            success: false,
            message: "Unable to complete password setup.",
        });
    }
}
