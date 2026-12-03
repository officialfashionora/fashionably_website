import { Router } from "express";
import {
    changeInfluencerPassword,
    getCurrentInfluencer,
    getInfluencerProducts,
    loginInfluencer,
    logoutInfluencer,
    registerInfluencer,
    updateInfluencerProfile,
} from "../controllers/influencerPortal.controller.js";
import { requireInfluencerSession } from "../middleware/requireInfluencerSession.js";

const router = Router();

router.post("/auth/login", loginInfluencer);
router.post("/auth/register", registerInfluencer);
router.post("/auth/logout", logoutInfluencer);
router.get("/auth/me", requireInfluencerSession, getCurrentInfluencer);
router.get("/products", requireInfluencerSession, getInfluencerProducts);
router.put("/profile", requireInfluencerSession, updateInfluencerProfile);
router.put("/password", requireInfluencerSession, changeInfluencerPassword);

export default router;
