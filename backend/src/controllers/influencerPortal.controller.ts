import { Request, Response } from "express";
import Influencer from "../models/influencer.model.js";
import InfluencerProductAssignment from "../models/influencerProductAssignment.model.js";
import {
    createInfluencerSession,
    INFLUENCER_SESSION_COOKIE,
    INFLUENCER_SESSION_DURATION_MS,
    isInfluencerSessionConfigured,
} from "../auth/influencerSession.js";
import type {
    AuthenticatedInfluencerRequest,
    SafeInfluencerProfile,
} from "../middleware/requireInfluencerSession.js";
import {
    hashInfluencerPassword,
    verifyInfluencerPassword,
} from "../utils/influencerSecurity.js";

const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INFLUENCER_PRODUCT_SELECT =
    "name slug brand category images price originalPrice currency productType sourceType partnerBusiness influencerEligible influencerCommission status";

function sessionCookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict" as const,
        maxAge: INFLUENCER_SESSION_DURATION_MS,
        path: "/",
    };
}

function clearSessionCookie(res: Response) {
    res.clearCookie(INFLUENCER_SESSION_COOKIE, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
    });
}

function safeProfile(profile: SafeInfluencerProfile) {
    return {
        _id: profile._id,
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        socialMedia: profile.socialMedia,
        status: profile.status,
        approvalStatus: profile.approvalStatus,
    };
}

function validSocialMedia(value: unknown) {
    if (!Array.isArray(value) || value.length > 10) {
        return null;
    }

    const profiles: { platform: string; url: string }[] = [];
    for (const entry of value) {
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
            return null;
        }
        const profile = entry as Record<string, unknown>;
        const platform =
            typeof profile.platform === "string" ? profile.platform.trim() : "";
        const url = typeof profile.url === "string" ? profile.url.trim() : "";
        let parsedUrl: URL | null = null;
        try {
            parsedUrl = new URL(url);
        } catch {
            parsedUrl = null;
        }
        if (
            !platform ||
            platform.length > 40 ||
            url.length > 2048 ||
            !parsedUrl ||
            (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:")
        ) {
            return null;
        }
        profiles.push({ platform, url });
    }
    return profiles;
}

export async function registerInfluencer(req: Request, res: Response) {
    const name =
        typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email =
        typeof req.body?.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";
    const password =
        typeof req.body?.password === "string" ? req.body.password : "";
    const socialMedia = validSocialMedia(req.body?.socialMedia ?? []);

    if (!name || name.length > 120 || !EMAIL_PATTERN.test(email) || email.length > 254) {
        return res.status(400).json({
            success: false,
            message: "Enter a valid name and email address.",
        });
    }
    if (
        password.length < PASSWORD_MIN_LENGTH ||
        password.length > PASSWORD_MAX_LENGTH
    ) {
        return res.status(400).json({
            success: false,
            message: "Password must be between 12 and 128 characters.",
        });
    }
    if (!socialMedia) {
        return res.status(400).json({
            success: false,
            message: "Provide up to 10 valid social media profile links.",
        });
    }

    try {
        const existing = await Influencer.exists({ email });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: "An account already uses this email address.",
            });
        }

        const passwordHash = await hashInfluencerPassword(password);
        const influencer = await Influencer.create({
            name,
            email,
            phone: "",
            socialMedia,
            passwordHash,
            status: "inactive",
            approvalStatus: "pending",
        });

        return res.status(201).json({
            success: true,
            message: "Registration submitted. You can sign in after an Admin approves your account.",
            influencer: {
                _id: influencer._id,
                name: influencer.name,
                email: influencer.email,
                socialMedia: influencer.socialMedia,
                status: influencer.status,
                approvalStatus: influencer.approvalStatus,
            },
        });
    } catch (error) {
        if (
            error &&
            typeof error === "object" &&
            "code" in error &&
            error.code === 11000
        ) {
            return res.status(409).json({
                success: false,
                message: "An account already uses this email address.",
            });
        }
        console.error("Influencer registration failed.");
        return res.status(500).json({
            success: false,
            message: "Unable to submit your registration.",
        });
    }
}

export async function loginInfluencer(req: Request, res: Response) {
    if (!isInfluencerSessionConfigured()) {
        return res.status(500).json({
            success: false,
            message: "Influencer authentication is not configured.",
        });
    }

    const email =
        typeof req.body?.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";
    const password =
        typeof req.body?.password === "string" ? req.body.password : "";

    if (!email || email.length > 254 || !password || password.length > PASSWORD_MAX_LENGTH) {
        return res.status(401).json({
            success: false,
            message: "Unable to sign in. Check your credentials or contact the Admin.",
        });
    }

    try {
        const influencer = await Influencer.findOne({ email }).select(
            "+passwordHash"
        );
        if (
            !influencer ||
            influencer.status !== "active" ||
            influencer.approvalStatus === "pending" ||
            !influencer.passwordHash
        ) {
            return res.status(401).json({
                success: false,
                message: "Unable to sign in. Check your credentials or contact the Admin.",
            });
        }

        const passwordMatches = await verifyInfluencerPassword(
            password,
            influencer.passwordHash
        );
        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Unable to sign in. Check your credentials or contact the Admin.",
            });
        }

        const expiresAt = Date.now() + INFLUENCER_SESSION_DURATION_MS;
        const session = createInfluencerSession(
            String(influencer._id),
            expiresAt
        );
        res.cookie(
            INFLUENCER_SESSION_COOKIE,
            session,
            sessionCookieOptions()
        );

        return res.status(200).json({
            success: true,
            influencer: {
                _id: influencer._id,
                name: influencer.name,
                email: influencer.email,
                status: influencer.status,
                approvalStatus: influencer.approvalStatus || "approved",
            },
        });
    } catch (error) {
        console.error("Influencer sign-in failed.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to sign in.",
        });
    }
}

export function logoutInfluencer(_req: Request, res: Response) {
    clearSessionCookie(res);
    return res.status(200).json({ success: true, message: "Signed out." });
}

export function getCurrentInfluencer(
    req: Request,
    res: Response
) {
    const profile = (req as AuthenticatedInfluencerRequest).influencerProfile;
    if (!profile) {
        return res.status(401).json({
            success: false,
            message: "Please sign in to continue.",
        });
    }
    return res.status(200).json({
        success: true,
        influencer: safeProfile(profile),
    });
}

function validateProfileUpdate(body: unknown) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Provide valid profile details." };
    }

    const input = body as Record<string, unknown>;
    const fields: {
        name?: string;
        phone?: string;
        socialMedia?: { platform: string; url: string }[];
    } = {};
    const allowedKeys = new Set(["name", "phone", "socialMedia"]);
    if (Object.keys(input).some((key) => !allowedKeys.has(key))) {
        return { error: "Only name, phone, and social media can be updated." };
    }
    if (Object.keys(input).length === 0) {
        return { error: "Provide at least one profile field to update." };
    }

    if (Object.prototype.hasOwnProperty.call(input, "name")) {
        if (
            typeof input.name !== "string" ||
            !input.name.trim() ||
            input.name.trim().length > 120
        ) {
            return { error: "Enter a name (maximum 120 characters)." };
        }
        fields.name = input.name.trim();
    }

    if (Object.prototype.hasOwnProperty.call(input, "phone")) {
        const phone = typeof input.phone === "string" ? input.phone.trim() : "";
        const digits = phone.replace(/\D/g, "");
        if (
            phone.length > 32 ||
            (phone.length > 0 &&
                (digits.length < 7 || !/^[+\d().\-\s]+$/.test(phone)))
        ) {
            return { error: "Enter a valid phone number or leave it blank." };
        }
        fields.phone = phone;
    }

    if (Object.prototype.hasOwnProperty.call(input, "socialMedia")) {
        if (!Array.isArray(input.socialMedia) || input.socialMedia.length > 10) {
            return { error: "Provide up to 10 social media profiles." };
        }
        const socialMedia: { platform: string; url: string }[] = [];
        for (const entry of input.socialMedia) {
            if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
                return { error: "Provide valid social media profiles." };
            }
            const profile = entry as Record<string, unknown>;
            const platform =
                typeof profile.platform === "string"
                    ? profile.platform.trim()
                    : "";
            const url = typeof profile.url === "string" ? profile.url.trim() : "";
            let parsedUrl: URL | null = null;
            try {
                parsedUrl = new URL(url);
            } catch {
                parsedUrl = null;
            }
            if (
                !platform ||
                platform.length > 40 ||
                url.length > 2048 ||
                !parsedUrl ||
                (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:")
            ) {
                return { error: "Enter valid social media platform names and URLs." };
            }
            socialMedia.push({ platform, url });
        }
        fields.socialMedia = socialMedia;
    }

    return { fields };
}

export async function updateInfluencerProfile(req: Request, res: Response) {
    const influencerId = (req as AuthenticatedInfluencerRequest).influencerId;
    if (!influencerId) {
        return res.status(401).json({
            success: false,
            message: "Please sign in to continue.",
        });
    }

    const validation = validateProfileUpdate(req.body);
    if (!validation.fields) {
        return res.status(400).json({
            success: false,
            message: validation.error,
        });
    }

    try {
        const influencer = await Influencer.findByIdAndUpdate(
            influencerId,
            { $set: validation.fields },
            { new: true, runValidators: true }
        ).select("_id name email phone socialMedia status approvalStatus");
        if (!influencer) {
            return res.status(401).json({
                success: false,
                message: "Please sign in to continue.",
            });
        }
        return res.status(200).json({
            success: true,
            influencer: safeProfile(influencer),
        });
    } catch (error) {
        console.error("Unable to update influencer profile.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update your profile.",
        });
    }
}

export async function changeInfluencerPassword(req: Request, res: Response) {
    const influencerId = (req as AuthenticatedInfluencerRequest).influencerId;
    const currentPassword =
        typeof req.body?.currentPassword === "string"
            ? req.body.currentPassword
            : "";
    const newPassword =
        typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (!influencerId) {
        return res.status(401).json({
            success: false,
            message: "Please sign in to continue.",
        });
    }
    if (
        currentPassword.length === 0 ||
        newPassword.length < PASSWORD_MIN_LENGTH ||
        newPassword.length > PASSWORD_MAX_LENGTH
    ) {
        return res.status(400).json({
            success: false,
            message: "Enter your current password and a new password between 12 and 128 characters.",
        });
    }

    try {
        const influencer = await Influencer.findById(influencerId).select(
            "+passwordHash"
        );
        if (!influencer?.passwordHash) {
            return res.status(401).json({
                success: false,
                message: "Please sign in to continue.",
            });
        }
        if (
            !(await verifyInfluencerPassword(
                currentPassword,
                influencer.passwordHash
            ))
        ) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect.",
            });
        }

        influencer.passwordHash = await hashInfluencerPassword(newPassword);
        await influencer.save();
        return res.status(200).json({
            success: true,
            message: "Password updated successfully.",
        });
    } catch (error) {
        console.error("Unable to change influencer password.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to change your password.",
        });
    }
}

export async function getInfluencerProducts(req: Request, res: Response) {
    const influencerId = (req as AuthenticatedInfluencerRequest).influencerId;
    if (!influencerId) {
        return res.status(401).json({
            success: false,
            message: "Please sign in to continue.",
        });
    }

    try {
        const assignments = await InfluencerProductAssignment.find({
            influencerId,
        })
            .populate({
                path: "productId",
                select: INFLUENCER_PRODUCT_SELECT,
                populate: {
                    path: "partnerBusiness",
                    select: "name",
                },
            })
            .sort({ createdAt: -1 })
            .lean();

        const products = assignments.flatMap((assignment) => {
            const product = assignment.productId as unknown as
                | {
                    _id: unknown;
                    name: string;
                    slug: string;
                    brand?: string;
                    category: string;
                    images: string[];
                    price: number;
                    originalPrice?: number;
                    currency: string;
                    productType: "fashionora" | "external_affiliate";
                    sourceType: "fashionora_owned" | "partner_brand";
                    partnerBusiness?: { name: string } | null;
                    influencerEligible: boolean;
                    influencerCommission?: {
                        commissionType: "percentage" | "fixed";
                        commissionValue: number;
                    };
                    status: string;
                }
                | null;
            if (!product) {
                return [];
            }
            if (
                product.productType !== "fashionora" ||
                (product.sourceType !== "fashionora_owned" &&
                    product.sourceType !== "partner_brand")
            ) {
                return [];
            }
            const eligible =
                product.status === "published" &&
                product.influencerEligible === true;
            return [{
                _id: assignment._id,
                active: assignment.active,
                referralCode:
                    assignment.active && eligible
                        ? assignment.referralCode
                        : null,
                productAvailable: eligible,
                createdAt: assignment.createdAt,
                product: {
                    _id: product._id,
                    name: product.name,
                    slug: product.slug,
                    brand: product.brand,
                    category: product.category,
                    images: product.images,
                    price: product.price,
                    originalPrice: product.originalPrice,
                    currency: product.currency,
                    sourceType: product.sourceType,
                    partnerBusiness: product.partnerBusiness
                        ? { name: product.partnerBusiness.name }
                        : null,
                    commission: product.influencerCommission ?? null,
                },
            }];
        });

        return res.status(200).json({ success: true, products });
    } catch (error) {
        console.error("Unable to fetch influencer products.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch your assigned products.",
        });
    }
}
