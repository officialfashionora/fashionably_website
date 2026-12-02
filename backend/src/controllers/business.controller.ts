import { Request, Response } from "express";
import mongoose from "mongoose";
import Business from "../models/business.model.js";

const BUSINESS_TYPES = ["company", "brand", "shop", "boutique"];
const BUSINESS_STATUSES = ["active", "inactive"];

function createSlug(name: string) {
    return name
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function isValidUrl(value: string) {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

function validateBusiness(body: any): string | null {
    if (
        typeof body.name !== "string" ||
        !body.name.trim() ||
        body.name.trim().length > 200
    ) {
        return "Enter a valid business name.";
    }

    if (!BUSINESS_TYPES.includes(body.businessType)) {
        return "Choose a valid business type.";
    }

    if (
        !body.address ||
        typeof body.address !== "object" ||
        !body.address.country?.trim() ||
        !body.address.state?.trim() ||
        !body.address.district?.trim() ||
        !body.address.city?.trim()
    ) {
        return "Country, state, district, and city are required.";
    }

    if (
        body.website &&
        (typeof body.website !== "string" || !isValidUrl(body.website))
    ) {
        return "Enter a valid website URL.";
    }

    if (
        body.logo &&
        (typeof body.logo !== "string" || !isValidUrl(body.logo))
    ) {
        return "Enter a valid logo URL.";
    }

    if (
        body.email &&
        (typeof body.email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email))
    ) {
        return "Enter a valid email address.";
    }

    if (
        body.status !== undefined &&
        !BUSINESS_STATUSES.includes(body.status)
    ) {
        return "Choose a valid business status.";
    }

    return null;
}

// CREATE BUSINESS
export async function createBusiness(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const body = req.body;

        const validationError = validateBusiness(body);
        if (validationError) {
            res.status(400).json({
                success: false,
                message: validationError,
            });
            return;
        }

        const slug = createSlug(body.name.trim());

        if (!slug) {
            res.status(400).json({
                success: false,
                message: "Business name must contain letters or numbers.",
            });
            return;
        }

        let uniqueSlug = slug;
        let suffix = 2;

        while (await Business.exists({ slug: uniqueSlug })) {
            uniqueSlug = `${slug}-${suffix}`;
            suffix++;
        }

        const business = await Business.create({
            ...body,
            name: body.name.trim(),
            slug: uniqueSlug,
            address: {
                country: body.address.country.trim(),
                state: body.address.state.trim(),
                district: body.address.district.trim(),
                city: body.address.city.trim(),
                area: body.address.area?.trim(),
                streetAddress: body.address.streetAddress?.trim(),
                pincode: body.address.pincode?.trim(),
            },
        });

        res.status(201).json({
            success: true,
            message: "Business created successfully.",
            business,
        });
    } catch (error: any) {
        console.error("Create business error:", error);

        res.status(400).json({
            success: false,
            message: error.message || "Unable to create business.",
        });
    }
}

// GET ALL BUSINESSES
export async function getBusinesses(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const { search, businessType, status } = req.query;

        const filter: Record<string, any> = {};

        if (
            typeof businessType === "string" &&
            BUSINESS_TYPES.includes(businessType)
        ) {
            filter.businessType = businessType;
        }

        if (
            typeof status === "string" &&
            BUSINESS_STATUSES.includes(status)
        ) {
            filter.status = status;
        }

        if (typeof search === "string" && search.trim()) {
            const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { "address.city": { $regex: safeSearch, $options: "i" } },
                { "address.district": { $regex: safeSearch, $options: "i" } },
                { "address.state": { $regex: safeSearch, $options: "i" } },
            ];
        }

        const businesses = await Business.find(filter).sort({
            createdAt: -1,
        });

        res.status(200).json({
            success: true,
            count: businesses.length,
            businesses,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Unable to fetch businesses.",
        });
    }
}

// GET SINGLE BUSINESS
export async function getBusinessById(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const id = String(req.params.id);

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid business ID.",
            });
            return;
        }

        const business = await Business.findById(id);

        if (!business) {
            res.status(404).json({
                success: false,
                message: "Business not found.",
            });
            return;
        }

        res.status(200).json({
            success: true,
            business,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Unable to fetch business.",
        });
    }
}

// UPDATE BUSINESS
export async function updateBusiness(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const id = String(req.params.id);

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid business ID.",
            });
            return;
        }

        const business = await Business.findById(id);

        if (!business) {
            res.status(404).json({
                success: false,
                message: "Business not found.",
            });
            return;
        }

        const updates = req.body;

        const current = business.toObject();

        const candidate = {
            ...current,
            ...updates,
            address: {
                ...(current.address || {}),
                ...(updates.address || {}),
            },
        };

        const validationError = validateBusiness(candidate);

        if (validationError) {
            res.status(400).json({
                success: false,
                message: validationError,
            });
            return;
        }

        if (updates.name !== undefined) {
            const newSlug = createSlug(updates.name.trim());

            if (!newSlug) {
                res.status(400).json({
                    success: false,
                    message: "Business name must contain letters or numbers.",
                });
                return;
            }

            let uniqueSlug = newSlug;
            let suffix = 2;

            while (
                await Business.exists({
                    slug: uniqueSlug,
                    _id: { $ne: id },
                })
            ) {
                uniqueSlug = `${newSlug}-${suffix}`;
                suffix++;
            }

            business.name = updates.name.trim();
            business.slug = uniqueSlug;
        }

        if (updates.businessType !== undefined) {
            business.businessType = updates.businessType;
        }

        if (updates.description !== undefined) {
            business.description = updates.description;
        }

        if (updates.email !== undefined) business.email = updates.email;
        if (updates.phone !== undefined) business.phone = updates.phone;
        if (updates.website !== undefined) business.website = updates.website;
        if (updates.logo !== undefined) business.logo = updates.logo;

        if (updates.logoPublicId !== undefined) {
            business.logoPublicId = updates.logoPublicId;
        }

        if (updates.status !== undefined) {
            business.status = updates.status;
        }

        if (updates.address !== undefined) {
            business.address = candidate.address;
        }

        await business.save();

        res.status(200).json({
            success: true,
            message: "Business updated successfully.",
            business,
        });
    } catch (error: any) {
        console.error("Update business error:", error);

        res.status(400).json({
            success: false,
            message: error.message || "Unable to update business.",
        });
    }
}

// DELETE BUSINESS
export async function deleteBusiness(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const id = String(req.params.id);

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid business ID.",
            });
            return;
        }

        // Prevent deletion while products are still linked to this business.
        const Product = mongoose.model("Product");
        const linkedProducts = await Product.countDocuments({
            partnerBusiness: id,
        });

        if (linkedProducts > 0) {
            res.status(409).json({
                success: false,
                message:
                    "This business is linked to products. Deactivate it instead of deleting it.",
            });
            return;
        }

        const business = await Business.findByIdAndDelete(id);

        if (!business) {
            res.status(404).json({
                success: false,
                message: "Business not found.",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Business deleted successfully.",
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Unable to delete business.",
        });
    }
}