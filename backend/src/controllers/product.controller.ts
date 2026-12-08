import { Request, Response } from "express";
import mongoose from "mongoose";
import Business from "../models/business.model.js";
import Product from "../models/product.model.js";
import { deleteUnusedProductImages } from "../utils/productImageCleanup.js";

const EXTERNAL_RETAILERS = ["Amazon", "Flipkart", "Myntra", "Other"];
const MAX_PRODUCT_IMAGES = 12;
const PRODUCT_STATUSES = ["draft", "published", "inactive"];

function isHttpUrl(value: string) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:";
    } catch {
        return false;
    }
}

function hasText(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function numberFrom(value: unknown): number {
    if (
        typeof value !== "number" &&
        !(typeof value === "string" && value.trim() !== "")
    ) {
        return Number.NaN;
    }

    return Number(value);
}

function validateFashionoraProduct(
    product: Record<string, unknown>
): string | null {
    if (product.productType !== "fashionora") {
        return null;
    }

    if (
        !hasText(product.name) ||
        !hasText(product.category) ||
        !hasText(product.description)
    ) {
        return "Product name, category, and description are required.";
    }

    if (
        product.name.trim().length > 200 ||
        product.category.trim().length > 100 ||
        product.description.trim().length > 5000 ||
        (product.brand !== undefined &&
            product.brand !== null &&
            (typeof product.brand !== "string" ||
                product.brand.length > 120))
    ) {
        return "One or more product fields exceed the allowed length.";
    }

    if (
        product.sourceType !== "fashionora_owned" &&
        product.sourceType !== "partner_brand"
    ) {
        return "Choose whether this product is Fashionora-owned or from a partner business.";
    }

    if (
        product.status !== undefined &&
        !PRODUCT_STATUSES.includes(String(product.status))
    ) {
        return "Choose Draft, Published, or Inactive as the product status.";
    }

    if (
        !Array.isArray(product.images) ||
        product.images.length === 0 ||
        product.images.length > MAX_PRODUCT_IMAGES ||
        product.images.some(
            (image) =>
                typeof image !== "string" ||
                image.length > 2048 ||
                !isHttpUrl(image)
        )
    ) {
        return `Provide between 1 and ${MAX_PRODUCT_IMAGES} valid product image URLs.`;
    }

    if (product.imagePublicIds !== undefined) {
        if (
            !Array.isArray(product.imagePublicIds) ||
            (product.imagePublicIds.length > 0 &&
                product.imagePublicIds.length !== product.images.length) ||
            product.imagePublicIds.some(
                (publicId) =>
                    typeof publicId !== "string" ||
                    (publicId.trim().length > 0 && publicId.length > 255)
            )
        ) {
            return "Product image IDs must be valid and correspond to the uploaded images.";
        }
    }

    const price = numberFrom(product.price);
    const originalPrice =
        product.originalPrice === undefined ||
        product.originalPrice === null ||
        (typeof product.originalPrice === "string" &&
            product.originalPrice.trim() === "")
            ? undefined
            : numberFrom(product.originalPrice);

    if (
        !Number.isFinite(price) ||
        price < 0 ||
        (originalPrice !== undefined &&
            (!Number.isFinite(originalPrice) || originalPrice < 0))
    ) {
        return "Enter valid non-negative product prices.";
    }

    if (originalPrice !== undefined && originalPrice < price) {
        return "Original price should not be lower than selling price.";
    }

    if (product.sourceType === "fashionora_owned") {
        const stockQuantity = numberFrom(product.stockQuantity);

        if (
            !Number.isInteger(stockQuantity) ||
            stockQuantity < 0
        ) {
            return "Stock quantity is required and must be a non-negative whole number for Fashionora-owned products.";
        }
    } else if (
        product.stockQuantity !== undefined &&
        product.stockQuantity !== null
    ) {
        const stockQuantity = numberFrom(product.stockQuantity);

        if (
            !Number.isInteger(stockQuantity) ||
            stockQuantity < 0
        ) {
            return "Stock quantity must be a non-negative whole number.";
        }
    }

    if (
        product.influencerEligible !== undefined &&
        typeof product.influencerEligible !== "boolean"
    ) {
        return "Influencer promotion eligibility must be enabled or disabled.";
    }

    if (product.influencerEligible === true) {
        const commission =
            typeof product.influencerCommission === "object" &&
            product.influencerCommission !== null
                ? (product.influencerCommission as Record<string, unknown>)
                : null;
        const commissionValue = numberFrom(commission?.commissionValue);

        if (
            !commission ||
            (commission.commissionType !== "percentage" &&
                commission.commissionType !== "fixed") ||
            !Number.isFinite(commissionValue) ||
            commissionValue <= 0
        ) {
            return "Provide a commission type and a commission value greater than zero.";
        }

        if (
            commission.commissionType === "percentage" &&
            commissionValue > 100
        ) {
            return "Percentage commission cannot exceed 100%.";
        }
    }

    if (product.sourceType === "partner_brand") {
        if (!mongoose.isValidObjectId(product.partnerBusiness)) {
            return "Select an existing partner business for this product.";
        }
    } else if (
        product.partnerBusiness !== undefined &&
        product.partnerBusiness !== null &&
        product.partnerBusiness !== ""
    ) {
        return "Fashionora-owned products cannot be linked to a partner business.";
    }

    return null;
}

async function validatePartnerBusiness(
    product: Record<string, unknown>
): Promise<string | null> {
    if (
        product.productType !== "fashionora" ||
        product.sourceType !== "partner_brand"
    ) {
        return null;
    }

    if (!mongoose.isValidObjectId(product.partnerBusiness)) {
        return "Select an existing partner business for this product.";
    }

    const businessExists = await Business.exists({
        _id: product.partnerBusiness,
    });

    return businessExists
        ? null
        : "The selected partner business does not exist.";
}

function validateExternalAffiliateForPublishing(
    product: Record<string, unknown>
): string | null {
    const requiredFields = ["name", "brand", "category", "description"];
    if (requiredFields.some((field) => !hasText(product[field]))) {
      return "Product name, brand, category, and description are required before publishing.";
    }

    if (
      !Array.isArray(product.images) ||
      product.images.length === 0 ||
      product.images.length > MAX_PRODUCT_IMAGES ||
      product.images.some(
        (image) =>
          typeof image !== "string" ||
          image.length > 2048 ||
          !isHttpUrl(image)
      )
    ) {
      return `Provide between 1 and ${MAX_PRODUCT_IMAGES} valid product image URLs before publishing.`;
    }

    const price = Number(product.price);
    const originalPrice =
      product.originalPrice === undefined || product.originalPrice === null
        ? undefined
        : Number(product.originalPrice);

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      (originalPrice !== undefined &&
        (!Number.isFinite(originalPrice) || originalPrice < 0))
    ) {
      return "Enter valid non-negative product prices before publishing.";
    }

    if (originalPrice !== undefined && originalPrice < price) {
      return "Original price should not be lower than selling price.";
    }

    if (!hasText(product.retailer) || product.retailer.length > 120) {
      return "Select a retailer before publishing.";
    }

    if (
      !hasText(product.affiliateUrl) ||
      product.affiliateUrl.length > 2048 ||
      !isHttpUrl(product.affiliateUrl.trim())
    ) {
      return "A valid affiliate URL is required before publishing.";
    }

    return null;
}

function createProductSlug(name: string) {
    return name
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

async function createUniqueProductSlug(name: string): Promise<string | null> {
    const baseSlug = createProductSlug(name);
    if (!baseSlug) {
        return null;
    }

    let slug = baseSlug;
    let suffix = 2;
    while (await Product.exists({ slug })) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
    }

    return slug;
}

export async function getExternalAffiliateProducts(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const { search, status } = req.query;
        const filter: Record<string, unknown> = {
            productType: "external_affiliate",
        };

        if (
            status === "draft" ||
            status === "published" ||
            status === "inactive"
        ) {
            filter.status = status;
        }

        if (typeof search === "string" && search.trim()) {
            const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { brand: { $regex: safeSearch, $options: "i" } },
                { category: { $regex: safeSearch, $options: "i" } },
                { retailer: { $regex: safeSearch, $options: "i" } },
            ];
        }

        const products = await Product.find(filter).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: products.length, products });
    } catch (error) {
        console.error("Fetch external affiliate products error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch external affiliate products.",
        });
    }
}

export async function createExternalAffiliateProduct(
    req: Request,
    res: Response
): Promise<void> {
    const body = req.body as Record<string, unknown> | null;
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const brand = typeof body?.brand === "string" ? body.brand.trim() : "";
    const category = typeof body?.category === "string" ? body.category.trim() : "";
    const description =
        typeof body?.description === "string" ? body.description.trim() : "";
    const retailer =
        typeof body?.retailer === "string" ? body.retailer.trim() : "";
    const affiliateUrl =
        typeof body?.affiliateUrl === "string" ? body.affiliateUrl.trim() : "";
    const productUrl =
        typeof body?.productUrl === "string" ? body.productUrl.trim() : "";
    const images = Array.isArray(body?.images)
        ? body.images
            .filter((image): image is string => typeof image === "string")
            .map((image) => image.trim())
            .filter(Boolean)
        : [];
    const price =
        typeof body?.price === "number" ||
            (typeof body?.price === "string" && body.price.trim() !== "")
            ? Number(body.price)
            : Number.NaN;
    const originalPrice =
        body?.originalPrice === undefined ||
            body?.originalPrice === null ||
            (typeof body.originalPrice === "string" &&
                body.originalPrice.trim() === "")
            ? undefined
            : Number(body.originalPrice);
    const status = body?.status;

    if (!name || !brand || !category || !description) {
        res.status(400).json({
            success: false,
            message: "Product name, brand, category, and description are required.",
        });
        return;
    }

    if (
        name.length > 200 ||
        brand.length > 120 ||
        category.length > 100 ||
        description.length > 5000
    ) {
        res.status(400).json({
            success: false,
            message: "One or more product fields exceed the allowed length.",
        });
        return;
    }

    if (
        images.length === 0 ||
        images.length > MAX_PRODUCT_IMAGES ||
        images.some((image) => image.length > 2048 || !isHttpUrl(image))
    ) {
        res.status(400).json({
            success: false,
            message: `Provide between 1 and ${MAX_PRODUCT_IMAGES} valid product image URLs.`,
        });
        return;
    }

    if (
        !Number.isFinite(price) ||
        price < 0 ||
        (originalPrice !== undefined &&
            (!Number.isFinite(originalPrice) || originalPrice < 0))
    ) {
        res.status(400).json({
            success: false,
            message: "Enter valid non-negative product prices.",
        });
        return;
    }

    if (
        !EXTERNAL_RETAILERS.includes(retailer) ||
        (affiliateUrl &&
            (affiliateUrl.length > 2048 || !isHttpUrl(affiliateUrl))) ||
        (productUrl &&
            (productUrl.length > 2048 || !isHttpUrl(productUrl))) ||
        (status === "published" && !affiliateUrl)
    ) {
        res.status(400).json({
            success: false,
            message:
                "Select a retailer and provide a valid affiliate URL before publishing. Product URLs must also be valid if provided.",
        });
        return;
    }

    if (status !== "draft" && status !== "published") {
        res.status(400).json({
            success: false,
            message: "Choose whether to save the product as a draft or publish it.",
        });
        return;
    }

    const baseSlug = createProductSlug(name);
    if (!baseSlug) {
        res.status(400).json({
            success: false,
            message: "Product name must contain letters or numbers.",
        });
        return;
    }

    try {
        let slug = baseSlug;
        let suffix = 2;
        while (await Product.exists({ slug })) {
            slug = `${baseSlug}-${suffix}`;
            suffix += 1;
        }

        const product = await Product.create({
            name,
            slug,
            brand,
            category,
            description,
            images,
            price,
            ...(originalPrice !== undefined ? { originalPrice } : {}),
            currency: "INR",
            retailer,
            ...(affiliateUrl ? { affiliateUrl } : {}),
            ...(productUrl ? { productUrl } : {}),
            productType: "external_affiliate",
            status,
            influencerEligible: false,
            featured: false,
        });

        res.status(201).json({
            success: true,
            message: "Product created successfully.",
            product,
        });
    } catch (error) {
        console.error("Create external affiliate product error:", error);
        if (
            error &&
            typeof error === "object" &&
            "code" in error &&
            error.code === 11000
        ) {
            res.status(409).json({
                success: false,
                message: "A product with this name already exists. Please try a more specific name.",
            });
            return;
        }

        res.status(400).json({
            success: false,
            message: "Unable to create product.",
        });
    }
}

// CREATE PRODUCT
export async function createProduct(req: Request, res: Response): Promise<void> {
    try {
        const body = req.body as Record<string, unknown>;
        let productData: Record<string, unknown> = body;

        if (body.productType === "fashionora") {
            const validationError = validateFashionoraProduct(body);
            if (validationError) {
                res.status(400).json({
                    success: false,
                    message: validationError,
                });
                return;
            }

            const businessError = await validatePartnerBusiness(body);
            if (businessError) {
                res.status(400).json({
                    success: false,
                    message: businessError,
                });
                return;
            }

            const slug = await createUniqueProductSlug(
                String(body.name).trim()
            );
            if (!slug) {
                res.status(400).json({
                    success: false,
                    message: "Product name must contain letters or numbers.",
                });
                return;
            }

            productData = {
                ...body,
                slug,
                status: body.status ?? "draft",
                influencerEligible: body.influencerEligible ?? false,
            };
        }

        if (
            body.productType === "external_affiliate" &&
            body.status === "published"
        ) {
            const validationError =
                validateExternalAffiliateForPublishing(body);
            if (validationError) {
                res.status(400).json({
                    success: false,
                    message: validationError,
                });
                return;
            }
        }

        const product = await Product.create(productData);

        res.status(201).json({
            success: true,
            message:
                product.status === "published"
                    ? "Product published successfully."
                    : product.status === "draft"
                        ? "Product saved as draft."
                        : "Product created successfully.",
            product,
        });
    } catch (error: any) {
        if (error.code === 11000) {
            res.status(409).json({
                success: false,
                message: "A product with this slug already exists.",
            });
            return;
        }

        res.status(400).json({
            success: false,
            message: error.message || "Unable to create product",
        });
    }
}

// GET ALL PRODUCTS
export async function getProducts(req: Request, res: Response): Promise<void> {
    try {
        const { search, productType, status, category, sourceType, brand } =
            req.query;

        const filter: Record<string, unknown> = {};

        if (typeof productType === "string" && productType.trim()) {
            filter.productType = productType;
        }
        if (typeof status === "string" && status.trim()) {
            filter.status = status;
        }
        if (typeof category === "string" && category.trim()) {
            filter.category = category.trim();
        }
        if (typeof sourceType === "string" && sourceType.trim()) {
            filter.sourceType = sourceType;
        }
        if (typeof brand === "string" && brand.trim()) {
            const safeBrand = brand
                .trim()
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.brand = { $regex: `^${safeBrand}$`, $options: "i" };
        }

        if (typeof search === "string" && search.trim()) {
            const safeSearch = search
                .trim()
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { brand: { $regex: safeSearch, $options: "i" } },
                { category: { $regex: safeSearch, $options: "i" } },
            ];
        }

        const products = await Product.find(filter).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: products.length,
            products,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Unable to fetch products",
        });
    }
}

// GET SINGLE PRODUCT
export async function getProductById(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const id = String(req.params.id);

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid product ID",
            });
            return;
        }

        const product = await Product.findById(id);

        if (!product) {
            res.status(404).json({
                success: false,
                message: "Product not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            product,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Unable to fetch product",
        });
    }
}

// UPDATE PRODUCT
export async function updateProduct(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const id = String(req.params.id);

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid product ID",
            });
            return;
        }

        const existingProduct = await Product.findById(id);

        if (!existingProduct) {
            res.status(404).json({
                success: false,
                message: "Product not found",
            });
            return;
        }

        const updates = req.body as Record<string, unknown>;
        const candidate = {
            ...existingProduct.toObject(),
            ...updates,
        } as Record<string, unknown>;

        if (
            candidate.productType === "external_affiliate" &&
            candidate.status === "published"
        ) {
            const validationError =
                validateExternalAffiliateForPublishing(candidate);
            if (validationError) {
                res.status(400).json({
                    success: false,
                    message: validationError,
                });
                return;
            }
        }

        if (candidate.productType === "fashionora") {
            const validationError =
                validateFashionoraProduct(candidate);
            if (validationError) {
                res.status(400).json({
                    success: false,
                    message: validationError,
                });
                return;
            }

            const businessError = await validatePartnerBusiness(candidate);
            if (businessError) {
                res.status(400).json({
                    success: false,
                    message: businessError,
                });
                return;
            }
        }

        const product = await Product.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!product) {
            res.status(404).json({
                success: false,
                message: "Product not found",
            });
            return;
        }

        const oldImageIds: string[] = Array.isArray(
            existingProduct.imagePublicIds
        )
            ? existingProduct.imagePublicIds.filter(
                  (publicId: unknown): publicId is string =>
                      typeof publicId === "string" && publicId.length > 0
              )
            : [];
        const currentImageIds = new Set<string>(
            Array.isArray(product.imagePublicIds)
                ? product.imagePublicIds.filter(
                      (publicId: unknown): publicId is string =>
                          typeof publicId === "string" && publicId.length > 0
                  )
                : []
        );
        const removedImageIds = oldImageIds.filter(
            (publicId) => !currentImageIds.has(publicId)
        );
        const imageCleanup =
            removedImageIds.length > 0
                ? await deleteUnusedProductImages(removedImageIds)
                : {
                      deletedPublicIds: [],
                      stillInUsePublicIds: [],
                      skippedPublicIds: [],
                      failedPublicIds: [],
                  };

        const message =
            product.status === "published"
                ? existingProduct.status === "inactive"
                    ? "Product reactivated successfully."
                    : "Product published successfully."
                : product.status === "inactive"
                    ? existingProduct.status === "published"
                        ? "Product deactivated successfully."
                        : "Product updated successfully."
                    : existingProduct.status === "published"
                        ? "Product unpublished successfully."
                        : "Product saved as draft.";
        const cleanupMessage =
            imageCleanup.failedPublicIds.length > 0
                ? `${message} Some replaced images could not be removed from Cloudinary.`
                : message;

        res.status(200).json({
            success: true,
            message: cleanupMessage,
            product,
            imageCleanup,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message || "Unable to update product",
        });
    }
}

// DELETE PRODUCT
export async function deleteProduct(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const id = String(req.params.id);

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid product ID",
            });
            return;
        }

        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            res.status(404).json({
                success: false,
                message: "Product not found",
            });
            return;
        }

        const imageCleanup = await deleteUnusedProductImages(
            product.imagePublicIds ?? []
        );

        res.status(200).json({
            success: true,
            message:
                imageCleanup.failedPublicIds.length > 0
                    ? "Product deleted, but some associated images could not be removed from Cloudinary."
                    : "Product deleted successfully.",
            imageCleanup,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Unable to delete product",
        });
    }
}