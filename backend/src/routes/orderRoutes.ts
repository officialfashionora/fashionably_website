import { Router } from "express";
import { requirePlatformAdmin } from "../middleware/platformAdminSession.js";

import {
    getOrders,
    getOrderById,
    updateOrderStatus,
    requestOrderRefund,
    testConfirmOrderPayment,
} from "../controllers/order.controller.js";

const router = Router();
console.log("ORDER ROUTES FILE LOADED");

router.use(requirePlatformAdmin);
router.post("/:id/test-payment", testConfirmOrderPayment);
router.patch("/:id/refund-request", requestOrderRefund);
router.get("/", getOrders);
router.get("/:id", getOrderById);
router.patch("/:id/status", updateOrderStatus);

export default router;
