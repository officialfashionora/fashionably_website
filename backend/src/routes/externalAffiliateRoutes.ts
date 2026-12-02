import { Router } from "express";
import {
    createExternalAffiliateProduct,
    getExternalAffiliateProducts,
} from "../controllers/product.controller.js";
import { requirePlatformAdmin } from "../middleware/platformAdminSession.js";

const router = Router();

router.use(requirePlatformAdmin);
router.get("/", getExternalAffiliateProducts);
router.post("/", createExternalAffiliateProduct);

export default router;
