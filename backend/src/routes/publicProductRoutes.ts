
import { Router } from "express";
import Product from "../models/product.model";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const filter: Record<string, unknown> = {
      productType: "external_affiliate",
      status: "published",
    };

    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const search = req.query.search
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { retailer: { $regex: search, $options: "i" } },
      ];
    }

    if (typeof req.query.category === "string" && req.query.category.trim()) {
      const category = req.query.category
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.category = { $regex: `^${category}$`, $options: "i" };
    }

    const products = await Product.find(filter)
      .select(
        "name brand category images price originalPrice currency retailer affiliateUrl"
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Public products fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products",
    });
  }
});

export default router;
