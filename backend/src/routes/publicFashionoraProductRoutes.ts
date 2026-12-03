import { Router } from "express";
import { getPublicFashionoraProduct } from "../controllers/publicFashionoraProduct.controller.js";

const router = Router();

router.get("/:slug", getPublicFashionoraProduct);

export default router;
