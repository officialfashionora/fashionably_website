import { Router } from "express";
import { requirePlatformAdmin } from "../middleware/platformAdminSession.js";

import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
} from "../controllers/product.controller.js";

const router = Router();

// All product routes require Platform Admin authentication
router.use(requirePlatformAdmin);

router.post("/", createProduct);
router.get("/", getProducts);
router.get("/:id", getProductById);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;