
import { Request, Response } from "express";
import mongoose from "mongoose";
import Product from "../models/product.model";
import ProductClick from "../models/productClick.model";

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

// Record an affiliate product click
export const trackProductClick = async (
  req: Request,
  res: Response
) => {
  try {
    const productId = req.params.productId;

if (typeof productId !== "string") {
  return res.status(400).json({
    success: false,
    message: "Invalid product ID",
  });
}

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      productType: "external_affiliate",
      status: "published",
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Published affiliate product not found",
      });
    }

    if (!product.affiliateUrl || !isHttpUrl(product.affiliateUrl)) {
      return res.status(400).json({
        success: false,
        message: "A valid affiliate URL is not available",
      });
    }

    await ProductClick.create({
      productId: product._id,
      retailer: product.retailer || "",
    });

    return res.status(200).json({
      success: true,
      redirectUrl: product.affiliateUrl,
    });
  } catch (error) {
    console.error("Track product click error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to track product click",
    });
  }
};
