import { Router } from "express";
import { requirePlatformAdmin } from "../middleware/platformAdminSession.js";
import {
    assignInfluencerProduct,
    createInfluencer,
    getEligibleInfluencerProducts,
    getInfluencerAssignments,
    getInfluencerById,
    getInfluencers,
    resendInfluencerInvitation,
    unassignInfluencerProduct,
    updateInfluencer,
    updateInfluencerStatus,
} from "../controllers/influencer.controller.js";

const router = Router();

router.use(requirePlatformAdmin);

router.get("/eligible-products", getEligibleInfluencerProducts);
router.get("/", getInfluencers);
router.post("/", createInfluencer);
router.get("/:id/products", getInfluencerAssignments);
router.post("/:id/products", assignInfluencerProduct);
router.delete("/:id/products/:productId", unassignInfluencerProduct);
router.post("/:id/invitation", resendInfluencerInvitation);
router.patch("/:id/status", updateInfluencerStatus);
router.get("/:id", getInfluencerById);
router.put("/:id", updateInfluencer);

export default router;
