import { Request, Response } from "express";
import Customer from "../models/customer.model.js";
import {
    createCustomerSession,
    CUSTOMER_SESSION_COOKIE,
    CUSTOMER_SESSION_DURATION_MS,
    isCustomerSessionConfigured,
} from "../auth/customerSession.js";
import {
    AuthenticatedCustomerRequest,
    SafeCustomerProfile,
} from "../middleware/requireCustomerSession.js";
import {
    hashPassword,
    verifyPassword,
} from "../utils/passwordSecurity.js";

const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sessionCookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict" as const,
        maxAge: CUSTOMER_SESSION_DURATION_MS,
        path: "/",
    };
}

function clearSessionCookie(res: Response) {
    res.clearCookie(CUSTOMER_SESSION_COOKIE, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
    });
}

function customerResponse(customer: SafeCustomerProfile) {
    return {
        _id: customer._id,
        name: customer.name,
        email: customer.email,
        ...(customer.deliveryAddress
            ? { deliveryAddress: customer.deliveryAddress }
            : {}),
    };
}

function sessionNotConfigured(res: Response) {
    return res.status(500).json({
        success: false,
        message: "Customer authentication is not configured.",
    });
}

export async function registerCustomer(req: Request, res: Response) {
    const name =
        typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email =
        typeof req.body?.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";
    const password =
        typeof req.body?.password === "string" ? req.body.password : "";

    if (
        !name ||
        name.length > 120 ||
        !EMAIL_PATTERN.test(email) ||
        email.length > 254
    ) {
        return res.status(400).json({
            success: false,
            message: "Enter a valid name and email address.",
        });
    }
    if (
        password.length < PASSWORD_MIN_LENGTH ||
        password.length > PASSWORD_MAX_LENGTH
    ) {
        return res.status(400).json({
            success: false,
            message: "Password must be between 12 and 128 characters.",
        });
    }
    if (!isCustomerSessionConfigured()) {
        return sessionNotConfigured(res);
    }

    try {
        const existing = await Customer.exists({ email });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: "An account already uses this email address.",
            });
        }

        const passwordHash = await hashPassword(password);
        const customer = await Customer.create({
            name,
            email,
            passwordHash,
        });
        const expiresAt = Date.now() + CUSTOMER_SESSION_DURATION_MS;
        const session = createCustomerSession(
            String(customer._id),
            expiresAt
        );

        res.cookie(
            CUSTOMER_SESSION_COOKIE,
            session,
            sessionCookieOptions()
        );

        return res.status(201).json({
            success: true,
            customer: {
                _id: customer._id,
                name: customer.name,
                email: customer.email,
            },
        });
    } catch (error) {
        if (
            error &&
            typeof error === "object" &&
            "code" in error &&
            error.code === 11000
        ) {
            return res.status(409).json({
                success: false,
                message: "An account already uses this email address.",
            });
        }
        console.error("Customer registration failed.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create your account.",
        });
    }
}

export async function loginCustomer(req: Request, res: Response) {
    if (!isCustomerSessionConfigured()) {
        return sessionNotConfigured(res);
    }

    const email =
        typeof req.body?.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";
    const password =
        typeof req.body?.password === "string" ? req.body.password : "";

    if (!email || email.length > 254 || !password || password.length > PASSWORD_MAX_LENGTH) {
        return res.status(401).json({
            success: false,
            message: "Unable to sign in. Check your email and password.",
        });
    }

    try {
        const customer = await Customer.findOne({ email }).select(
            "+passwordHash"
        );
        if (!customer?.passwordHash) {
            return res.status(401).json({
                success: false,
                message: "Unable to sign in. Check your email and password.",
            });
        }

        const passwordMatches = await verifyPassword(
            password,
            customer.passwordHash
        );
        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Unable to sign in. Check your email and password.",
            });
        }

        const expiresAt = Date.now() + CUSTOMER_SESSION_DURATION_MS;
        const session = createCustomerSession(
            String(customer._id),
            expiresAt
        );
        res.cookie(
            CUSTOMER_SESSION_COOKIE,
            session,
            sessionCookieOptions()
        );

        return res.status(200).json({
            success: true,
            customer: {
                _id: customer._id,
                name: customer.name,
                email: customer.email,
            },
        });
    } catch (error) {
        console.error("Customer sign-in failed.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to sign in.",
        });
    }
}

export function logoutCustomer(_req: Request, res: Response) {
    clearSessionCookie(res);
    return res.status(200).json({
        success: true,
        message: "Signed out.",
    });
}

export function getCurrentCustomer(req: Request, res: Response) {
    const customer = (req as AuthenticatedCustomerRequest).customer;
    if (!customer) {
        return res.status(401).json({
            success: false,
            message: "Please sign in to continue.",
        });
    }

    return res.status(200).json({
        success: true,
        customer: customerResponse(customer),
    });
}
