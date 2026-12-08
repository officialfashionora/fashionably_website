import { Router } from "express";
import {
    getCurrentCustomer,
    loginCustomer,
    logoutCustomer,
    registerCustomer,
} from "../controllers/customerAuth.controller.js";
import { requireCustomerSession } from "../middleware/requireCustomerSession.js";

const router = Router();

router.post("/register", registerCustomer);
router.post("/login", loginCustomer);
router.post("/logout", logoutCustomer);
router.get("/me", requireCustomerSession, getCurrentCustomer);

export default router;
