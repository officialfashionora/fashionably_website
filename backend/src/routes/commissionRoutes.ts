
import { Router } from "express";
import { requirePlatformAdmin } from "../middleware/platformAdminSession.js";
import {
    getCommissions,
    updateCommissionStatus,
} from "../controllers/commission.controller.js";

const router = Router();

router.use(requirePlatformAdmin);

router.get("/", getCommissions);
router.patch("/:id/status", updateCommissionStatus);

export default router;
