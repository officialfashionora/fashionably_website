import { Router } from "express";
import {
    getPublicFashionoraProduct,
    getPublicFashionoraProducts,
} from "../controllers/publicFashionoraProduct.controller.js";

const router = Router();

router.get("/", getPublicFashionoraProducts);
router.get("/:slug", getPublicFashionoraProduct);

export default router;
