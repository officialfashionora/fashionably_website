import { Request, Response } from "express";
import Product from "../models/product.model.js";

const PUBLIC_PRODUCT_SELECT =
    "name slug description brand category images price originalPrice currency partnerBusiness";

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
