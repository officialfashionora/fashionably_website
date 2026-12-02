import { Router } from "express";
import Business from "../models/business.model.js";

const router = Router();
const BUSINESS_TYPES = ["company", "brand", "shop", "boutique"];

router.get("/", async (req, res) => {
  try {
    const filter: Record<string, unknown> = { status: "active" };

    if (typeof req.query.city === "string" && req.query.city.trim()) {
      const city = req.query.city.trim();
      if (city.length > 100) {
        return res.status(400).json({
          success: false,
          message: "City name is too long.",
        });
      }
      filter["address.city"] = {
        $regex: `^${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      };
    }

    if (typeof req.query.businessType === "string") {
      if (!BUSINESS_TYPES.includes(req.query.businessType)) {
        return res.status(400).json({
          success: false,
          message: "Choose a valid business type.",
        });
      }
      filter.businessType = req.query.businessType;
    }

    const businesses = await Business.find(filter)
      .select("name slug businessType description website logo address")
      .sort({ "address.city": 1, name: 1 })
      .lean();

    return res.status(200).json({ success: true, businesses });
  } catch (error) {
    console.error("Public businesses fetch error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch associated businesses.",
    });
  }
});

export default router;
