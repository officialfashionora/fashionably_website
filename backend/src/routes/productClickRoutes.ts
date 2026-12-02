
import { Router } from "express";
import { trackProductClick } from "../controllers/productClick.controller";

const router = Router();

router.post("/:productId", trackProductClick);

export default router;
