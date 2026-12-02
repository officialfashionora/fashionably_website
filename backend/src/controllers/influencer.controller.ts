import crypto from "node:crypto";
import { Request, Response } from "express";
import mongoose from "mongoose";
import Business from "../models/business.model.js";
import Influencer, {
    type InfluencerSetupStatus,
    type InfluencerStatus,
    type InfluencerSocialMedia,
} from "../models/influencer.model.js";
import InfluencerProductAssignment from "../models/influencerProductAssignment.model.js";
import Product from "../models/product.model.js";
import { createInfluencerSetupToken } from "../utils/influencerSecurity.js";
import { sendInfluencerSetupInvitation } from "../services/influencerInvitation.js";

type ProfileFields = {
    name: string;
    email: string;
    phone: string;
    socialMedia: InfluencerSocialMedia[];
};

export function isInfluencerEligibleProduct(product: {
    productType?: unknown;
    status?: unknown;
    influencerEligible?: unknown;
} | null) {
    return (
        product !== null &&
        product.productType === "fashionora" &&
        product.status === "published" &&
        product.influencerEligible === true
    );
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d().\-\s]+$/;
const PRODUCT_SELECT =
    "name slug brand category images price originalPrice currency sourceType partnerBusiness influencerEligible influencerCommission status";

function isHttpUrl(value: string) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:";
    } catch {
        return false;
    }
}

function escapeRegex(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isInfluencerStatus(value: string): value is InfluencerStatus {
    return value === "active" || value === "inactive";
}

function isInfluencerSetupStatus(
    value: string
): value is InfluencerSetupStatus {
    return value === "pending" || value === "completed";
}

function safeInfluencer(influencer: any) {
    return {
        _id: influencer._id,
        name: influencer.name,
        email: influencer.email,
        phone: influencer.phone,
        socialMedia: influencer.socialMedia,
        status: influencer.status,
        setupStatus: influencer.setupStatus,
        setupCompletedAt: influencer.setupCompletedAt,
        createdAt: influencer.createdAt,
        updatedAt: influencer.updatedAt,
    };
}

function validateProfileFields(
    body: unknown,
    partial: boolean
): { fields?: Partial<ProfileFields>; error?: string } {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Provide valid influencer profile details." };
    }

    const input = body as Record<string, unknown>;
    const fields: Partial<ProfileFields> = {};

    if (!partial || Object.prototype.hasOwnProperty.call(input, "name")) {
        if (
            typeof input.name !== "string" ||
            !input.name.trim() ||
            input.name.trim().length > 120
        ) {
            return { error: "Enter an influencer name (maximum 120 characters)." };
        }
        fields.name = input.name.trim();
    }

    if (!partial || Object.prototype.hasOwnProperty.call(input, "email")) {
        if (
            typeof input.email !== "string" ||
            input.email.trim().length > 254 ||
            !EMAIL_PATTERN.test(input.email.trim())
        ) {
            return { error: "Enter a valid influencer email address." };
        }
        fields.email = input.email.trim().toLowerCase();
    }

    if (!partial || Object.prototype.hasOwnProperty.call(input, "phone")) {
        const phone =
            typeof input.phone === "string" ? input.phone.trim() : "";
        const digits = phone.replace(/\D/g, "");
        if (
            phone.length > 32 ||
            digits.length < 7 ||
            !PHONE_PATTERN.test(phone)
        ) {
            return { error: "Enter a valid influencer phone number." };
        }
        fields.phone = phone;
    }

    if (!partial || Object.prototype.hasOwnProperty.call(input, "socialMedia")) {
        const entries = input.socialMedia ?? [];
        if (!Array.isArray(entries) || entries.length > 10) {
            return { error: "Provide up to 10 social media profiles." };
        }

        const socialMedia: InfluencerSocialMedia[] = [];
        for (const entry of entries) {
            if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
                return { error: "Enter valid social media profile details." };
            }
            const profile = entry as Record<string, unknown>;
            if (
                typeof profile.platform !== "string" ||
                !profile.platform.trim() ||
                profile.platform.trim().length > 40 ||
                typeof profile.url !== "string" ||
                profile.url.length > 2048 ||
                !isHttpUrl(profile.url)
            ) {
                return {
                    error: "Each social media profile needs a platform and valid HTTP(S) URL.",
                };
            }
            socialMedia.push({
                platform: profile.platform.trim(),
                url: profile.url.trim(),
            });
        }
        fields.socialMedia = socialMedia;
    }

    return { fields };
}

function inviteFailureMessage(status: "unconfigured" | "failed" | "activation_failed") {
    if (status === "unconfigured") {
        return "Influencer profile saved, but invitation email was not sent because Resend is not configured.";
    }
    if (status === "activation_failed") {
        return "The email provider accepted the invitation, but its setup token could not be activated. Please send a replacement invitation.";
    }
    return "Influencer profile saved, but the invitation email could not be delivered. Check the email configuration and retry.";
}

async function issueSetupInvitation(
    influencerId: mongoose.Types.ObjectId,
    currentEmail: string,
    recipientEmail: string,
    profileUpdates: Partial<ProfileFields> = {}
): Promise<"sent" | "unconfigured" | "failed" | "activation_failed"> {
    const setupToken = createInfluencerSetupToken();
    const delivery = await sendInfluencerSetupInvitation(
        recipientEmail,
        typeof profileUpdates.name === "string"
            ? profileUpdates.name
            : (await Influencer.findById(influencerId).select("name"))?.name ||
                  "Influencer",
        setupToken.token
    );

    if (delivery.status !== "sent") return delivery.status;

    try {
        const influencer = await Influencer.findOneAndUpdate(
            {
                _id: influencerId,
                email: currentEmail,
                setupStatus: "pending" satisfies InfluencerSetupStatus,
            },
            {
                $set: {
                    ...profileUpdates,
                    email: recipientEmail,
                    setupTokenHash: setupToken.tokenHash,
                    setupTokenExpiresAt: setupToken.expiresAt,
                },
            },
            { new: true, runValidators: true }
        );
        return influencer ? "sent" : "activation_failed";
    } catch {
        console.error("Delivered influencer invitation could not be activated.");
        return "activation_failed";
    }
}

export async function getInfluencers(req: Request, res: Response) {
    try {
        const { search, status, setupStatus } = req.query;
        const filter: Record<string, unknown> = {};

        if (typeof status === "string") {
            if (!isInfluencerStatus(status)) {
                res.status(400).json({
                    success: false,
                    message: "Choose Active or Inactive as the account status.",
                });
                return;
            }
            filter.status = status;
        }

        if (typeof setupStatus === "string") {
            if (!isInfluencerSetupStatus(setupStatus)) {
                res.status(400).json({
                    success: false,
                    message: "Choose Pending or Completed as the setup status.",
                });
                return;
            }
            filter.setupStatus = setupStatus;
        }

        if (typeof search === "string" && search.trim()) {
            const safeSearch = escapeRegex(search.trim());
            filter.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } },
                { phone: { $regex: safeSearch, $options: "i" } },
            ];
        }

        const influencers = await Influencer.find(filter)
            .sort({ createdAt: -1 })
            .lean();
        res.status(200).json({
            success: true,
            count: influencers.length,
            influencers: influencers.map(safeInfluencer),
        });
    } catch (error) {
        console.error("Unable to fetch influencer profiles.", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch influencer profiles.",
        });
    }
}

export async function createInfluencer(req: Request, res: Response) {
    const validation = validateProfileFields(req.body, false);
    if (validation.error || !validation.fields) {
        res.status(400).json({
            success: false,
            message: validation.error || "Enter valid influencer details.",
        });
        return;
    }

    try {
        const profile = validation.fields as ProfileFields;
        const existing = await Influencer.exists({ email: profile.email });
        if (existing) {
            res.status(409).json({
                success: false,
                message: "An influencer account already uses this email.",
            });
            return;
        }

        const influencer = await Influencer.create({
            ...profile,
            status: "inactive",
            setupStatus: "pending",
        });

        const invitationStatus = await issueSetupInvitation(
            influencer._id,
            influencer.email,
            influencer.email,
            { name: influencer.name }
        );
        const invitationSent = invitationStatus === "sent";

        res.status(201).json({
            success: true,
            influencer: safeInfluencer(influencer),
            invitation: {
                sent: invitationSent,
                status: invitationStatus,
            },
            message: invitationSent
                ? "Influencer created and invitation email sent."
                : inviteFailureMessage(invitationStatus),
        });
    } catch (error) {
        if (
            error &&
            typeof error === "object" &&
            "code" in error &&
            error.code === 11000
        ) {
            res.status(409).json({
                success: false,
                message: "An influencer account already uses this email.",
            });
            return;
        }

        console.error("Unable to create influencer profile.", error);
        res.status(500).json({
            success: false,
            message: "Unable to create influencer profile.",
        });
    }
}

export async function getInfluencerById(req: Request, res: Response) {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ success: false, message: "Invalid influencer ID." });
        return;
    }

    try {
        const influencer = await Influencer.findById(id).lean();
        if (!influencer) {
            res.status(404).json({
                success: false,
                message: "Influencer not found.",
            });
            return;
        }

        res.status(200).json({
            success: true,
            influencer: safeInfluencer(influencer),
        });
    } catch (error) {
        console.error("Unable to fetch influencer profile.", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch influencer profile.",
        });
    }
}

export async function updateInfluencer(req: Request, res: Response) {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ success: false, message: "Invalid influencer ID." });
        return;
    }

    const validation = validateProfileFields(req.body, true);
    if (validation.error || !validation.fields || !Object.keys(validation.fields).length) {
        res.status(400).json({
            success: false,
            message: validation.error || "Provide profile fields to update.",
        });
        return;
    }

    try {
        const influencer = await Influencer.findById(id);
        if (!influencer) {
            res.status(404).json({
                success: false,
                message: "Influencer not found.",
            });
            return;
        }

        const fields = validation.fields;
        if (fields.email && fields.email !== influencer.email) {
            const duplicate = await Influencer.exists({
                email: fields.email,
                _id: { $ne: influencer._id },
            });
            if (duplicate) {
                res.status(409).json({
                    success: false,
                    message: "An influencer account already uses this email.",
                });
                return;
            }

            if (influencer.setupStatus === "pending") {
                const email = fields.email;
                const invitationStatus = await issueSetupInvitation(
                    influencer._id,
                    influencer.email,
                    email,
                    fields
                );
                if (invitationStatus !== "sent") {
                    res.status(
                        invitationStatus === "unconfigured" ||
                            invitationStatus === "failed"
                            ? 503
                            : 500
                    ).json({
                        success: false,
                        invitation: {
                            sent: false,
                            status: invitationStatus,
                        },
                        message: inviteFailureMessage(invitationStatus),
                    });
                    return;
                }

                const updated = await Influencer.findById(id).lean();
                if (!updated) {
                    res.status(404).json({
                        success: false,
                        message: "Influencer not found.",
                    });
                    return;
                }
                res.status(200).json({
                    success: true,
                    influencer: safeInfluencer(updated),
                    invitation: { sent: true, status: "sent" },
                    message: "Influencer profile updated and replacement invitation sent.",
                });
                return;
            }
        }

        const updated = await Influencer.findByIdAndUpdate(
            id,
            { $set: fields },
            { new: true, runValidators: true }
        ).lean();
        if (!updated) {
            res.status(404).json({
                success: false,
                message: "Influencer not found.",
            });
            return;
        }

        res.status(200).json({
            success: true,
            influencer: safeInfluencer(updated),
            message: "Influencer profile updated.",
        });
    } catch (error) {
        console.error("Unable to update influencer profile.", error);
        res.status(500).json({
            success: false,
            message: "Unable to update influencer profile.",
        });
    }
}

export async function updateInfluencerStatus(req: Request, res: Response) {
    const id = String(req.params.id);
    const status = req.body?.status;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ success: false, message: "Invalid influencer ID." });
        return;
    }
    if (status !== "active" && status !== "inactive") {
        res.status(400).json({
            success: false,
            message: "Choose Active or Inactive as the account status.",
        });
        return;
    }

    try {
        const influencer = await Influencer.findById(id);
        if (!influencer) {
            res.status(404).json({
                success: false,
                message: "Influencer not found.",
            });
            return;
        }
        if (status === "active" && influencer.setupStatus !== "completed") {
            res.status(409).json({
                success: false,
                message: "Complete password setup before activating this influencer.",
            });
            return;
        }

        influencer.status = status;
        await influencer.save();
        res.status(200).json({
            success: true,
            influencer: safeInfluencer(influencer),
            message:
                status === "active"
                    ? "Influencer activated."
                    : "Influencer deactivated.",
        });
    } catch (error) {
        console.error("Unable to update influencer status.", error);
        res.status(500).json({
            success: false,
            message: "Unable to update influencer status.",
        });
    }
}

export async function resendInfluencerInvitation(req: Request, res: Response) {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ success: false, message: "Invalid influencer ID." });
        return;
    }

    try {
        const influencer = await Influencer.findById(id);
        if (!influencer) {
            res.status(404).json({
                success: false,
                message: "Influencer not found.",
            });
            return;
        }
        if (influencer.setupStatus !== "pending") {
            res.status(409).json({
                success: false,
                message: "Password setup is already complete; an invitation cannot be resent.",
            });
            return;
        }

        const invitationStatus = await issueSetupInvitation(
            influencer._id,
            influencer.email,
            influencer.email,
            { name: influencer.name }
        );
        if (invitationStatus !== "sent") {
            res.status(
                invitationStatus === "unconfigured" ||
                    invitationStatus === "failed"
                    ? 503
                    : 500
            ).json({
                success: false,
                invitation: {
                    sent: false,
                    status: invitationStatus,
                },
                message: inviteFailureMessage(invitationStatus),
            });
            return;
        }

        res.status(200).json({
            success: true,
            invitation: { sent: true, status: "sent" },
            message: "Replacement invitation email sent.",
        });
    } catch (error) {
        console.error("Unable to resend influencer invitation.", error);
        res.status(500).json({
            success: false,
            message: "Unable to resend influencer invitation.",
        });
    }
}

export async function getEligibleInfluencerProducts(
    _req: Request,
    res: Response
) {
    try {
        const products = await Product.find({
            productType: "fashionora",
            status: "published",
            influencerEligible: true,
        })
            .select(PRODUCT_SELECT)
            .populate("partnerBusiness", "name businessType status")
            .sort({ name: 1 })
            .lean();

        res.status(200).json({ success: true, products });
    } catch (error) {
        console.error("Unable to fetch eligible influencer products.", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch eligible influencer products.",
        });
    }
}

export async function getInfluencerAssignments(req: Request, res: Response) {
    const influencerId = String(req.params.id);
    if (!mongoose.isValidObjectId(influencerId)) {
        res.status(400).json({ success: false, message: "Invalid influencer ID." });
        return;
    }

    try {
        const influencerExists = await Influencer.exists({ _id: influencerId });
        if (!influencerExists) {
            res.status(404).json({
                success: false,
                message: "Influencer not found.",
            });
            return;
        }

        const assignments = await InfluencerProductAssignment.find({
            influencerId,
        })
            .populate({
                path: "productId",
                select: PRODUCT_SELECT,
                populate: {
                    path: "partnerBusiness",
                    select: "name businessType status",
                },
            })
            .sort({ createdAt: -1 })
            .lean();
        res.status(200).json({ success: true, assignments });
    } catch (error) {
        console.error("Unable to fetch influencer assignments.", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch influencer assignments.",
        });
    }
}

export async function assignInfluencerProduct(req: Request, res: Response) {
    const influencerId = String(req.params.id);
    const productId = req.body?.productId;
    if (
        !mongoose.isValidObjectId(influencerId) ||
        !mongoose.isValidObjectId(productId)
    ) {
        res.status(400).json({
            success: false,
            message: "Provide valid influencer and product IDs.",
        });
        return;
    }

    try {
        const influencerExists = await Influencer.exists({ _id: influencerId });
        if (!influencerExists) {
            res.status(404).json({
                success: false,
                message: "Influencer not found.",
            });
            return;
        }

        const product = await Product.findById(productId).select(
            "_id productType status influencerEligible sourceType partnerBusiness"
        );
        if (!product || !isInfluencerEligibleProduct(product)) {
            res.status(400).json({
                success: false,
                message:
                    "Only published Fashionora products marked eligible for influencer promotion can be assigned.",
            });
            return;
        }

        if (
            product.sourceType !== "fashionora_owned" &&
            product.sourceType !== "partner_brand"
        ) {
            res.status(400).json({
                success: false,
                message: "The Fashionora product source is invalid.",
            });
            return;
        }

        if (
            product.sourceType === "partner_brand" &&
            (!product.partnerBusiness ||
                !(await Business.exists({ _id: product.partnerBusiness })))
        ) {
            res.status(400).json({
                success: false,
                message: "The partner product is not linked to an existing business.",
            });
            return;
        }

        const existing = await InfluencerProductAssignment.findOne({
            influencerId,
            productId,
        });
        if (existing?.active) {
            res.status(200).json({
                success: true,
                assignment: existing,
                message: "Product is already assigned to this influencer.",
            });
            return;
        }

        const referralCode = crypto.randomBytes(24).toString("hex");
        if (existing) {
            existing.active = true;
            existing.referralCode = referralCode;
            await existing.save();
            res.status(200).json({
                success: true,
                assignment: existing,
                message: "Product assigned to influencer.",
            });
            return;
        }

        const assignment = await InfluencerProductAssignment.create({
            influencerId,
            productId,
            referralCode,
            active: true,
        });
        res.status(201).json({
            success: true,
            assignment,
            message: "Product assigned to influencer.",
        });
    } catch (error) {
        if (
            error &&
            typeof error === "object" &&
            "code" in error &&
            error.code === 11000
        ) {
            const assignment = await InfluencerProductAssignment.findOne({
                influencerId,
                productId,
            });
            if (assignment) {
                res.status(200).json({
                    success: true,
                    assignment,
                    message: "Product is already assigned to this influencer.",
                });
                return;
            }
        }

        console.error("Unable to assign influencer product.", error);
        res.status(500).json({
            success: false,
            message: "Unable to assign product to influencer.",
        });
    }
}

export async function unassignInfluencerProduct(req: Request, res: Response) {
    const influencerId = String(req.params.id);
    const productId = String(req.params.productId);
    if (
        !mongoose.isValidObjectId(influencerId) ||
        !mongoose.isValidObjectId(productId)
    ) {
        res.status(400).json({
            success: false,
            message: "Provide valid influencer and product IDs.",
        });
        return;
    }

    try {
        const assignment = await InfluencerProductAssignment.findOneAndUpdate(
            { influencerId, productId, active: true },
            { $set: { active: false } },
            { new: true }
        );
        if (!assignment) {
            res.status(404).json({
                success: false,
                message: "Active influencer product assignment not found.",
            });
            return;
        }

        res.status(200).json({
            success: true,
            assignment,
            message: "Product unassigned from influencer.",
        });
    } catch (error) {
        console.error("Unable to unassign influencer product.", error);
        res.status(500).json({
            success: false,
            message: "Unable to unassign product from influencer.",
        });
    }
}
