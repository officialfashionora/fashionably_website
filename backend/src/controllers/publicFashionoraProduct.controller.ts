import { Request, Response } from "express";
import Product from "../models/product.model.js";

const PUBLIC_PRODUCT_SELECT =
    "name slug description brand category images price originalPrice currency sourceType stockQuantity partnerBusiness";

export async function getPublicFashionoraProducts(
    _req: Request,
    res: Response
) {
    try {
        const products = await Product.find({
            productType: "fashionora",
            sourceType: "fashionora_owned",
            status: "published",
        })
            .select(
                "name slug images price originalPrice currency stockQuantity"
            )
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            products,
        });
    } catch (error) {
        console.error("Unable to fetch public Fashionora products.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch products.",
        });
    }
}

export async function getPublicFashionoraProduct(
    req: Request,
    res: Response
) {
    const slug = typeof req.params.slug === "string" ? req.params.slug : "";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        return res.status(404).json({
            success: false,
            message: "Product not found.",
        });
    }

    try {
        const product = await Product.findOne({
            slug,
            productType: "fashionora",
            status: "published",
        })
            .select(PUBLIC_PRODUCT_SELECT)
            .populate("partnerBusiness", "name")
            .lean();

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        const partnerBusiness =
            product.partnerBusiness &&
            typeof product.partnerBusiness === "object" &&
            "name" in product.partnerBusiness
                ? { name: product.partnerBusiness.name }
                : null;

        return res.status(200).json({
            success: true,
            product: {
                _id: product._id,
                name: product.name,
                slug: product.slug,
                description: product.description,
                brand: product.brand,
                category: product.category,
                images: product.images,
                price: product.price,
                originalPrice: product.originalPrice,
                currency: product.currency,
                sourceType: product.sourceType,
                stockQuantity:
                    product.sourceType === "fashionora_owned"
                        ? product.stockQuantity
                        : undefined,
                partnerBusiness,
            },
        });
    } catch (error) {
        console.error("Unable to fetch public Fashionora product.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch product details.",
        });
    }
}
