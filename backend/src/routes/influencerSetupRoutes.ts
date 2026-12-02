import { Router } from "express";
import { completeInfluencerPasswordSetup } from "../controllers/influencerSetup.controller.js";

const router = Router();

router.post("/setup", completeInfluencerPasswordSetup);

export default router;
