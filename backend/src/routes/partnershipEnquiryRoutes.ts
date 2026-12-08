
import { Router } from "express";
import { requirePlatformAdmin } from "../middleware/platformAdminSession.js";

import {
  createPartnershipEnquiry,
  getPartnershipEnquiries,
  getPartnershipEnquiryById,
  updatePartnershipEnquiry,
  deletePartnershipEnquiry,
} from "../controllers/partnershipEnquiry.controller.js";

const router = Router();

// Public submission
router.post("/", createPartnershipEnquiry);

// All routes below this point require platform admin authentication
const adminRouter = Router();

adminRouter.use(requirePlatformAdmin);

adminRouter.get("/", getPartnershipEnquiries);
adminRouter.get("/:id", getPartnershipEnquiryById);
adminRouter.patch("/:id", updatePartnershipEnquiry);
adminRouter.delete("/:id", deletePartnershipEnquiry);

router.use("/admin", adminRouter);

export default router;
