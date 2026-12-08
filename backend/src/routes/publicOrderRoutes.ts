import { Router } from "express";
import { createPublicOrder, getMyOrders, trackPublicOrder } from "../controllers/publicOrder.controller.js";
import { trackInfluencerProductClick } from "../controllers/influencerClick.controller.js";
import { requireCustomerSession } from "../middleware/requireCustomerSession.js";

const router = Router();

router.get("/track", trackPublicOrder);
router.post("/track-click", trackInfluencerProductClick);
router.get("/my-orders", requireCustomerSession, getMyOrders);
router.post("/", requireCustomerSession, createPublicOrder);

export default router;