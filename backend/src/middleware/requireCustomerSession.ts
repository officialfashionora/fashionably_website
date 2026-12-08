import { NextFunction, Request, Response } from "express";
import Customer from "../models/customer.model.js";
import type { CustomerDeliveryAddress } from "../models/customer.model.js";
import Order from "../models/order.model.js";
import {
    CUSTOMER_SESSION_COOKIE,
    isCustomerSessionConfigured,
    verifyCustomerSession,
} from "../auth/customerSession.js";

export type SafeCustomerProfile = {
    _id: string;
    name: string;
    email: string;
    deliveryAddress?: CustomerDeliveryAddress;
};

export type AuthenticatedCustomerRequest = Request & {
    customer?: SafeCustomerProfile;
};

export async function requireCustomerSession(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const token = req.cookies?.[CUSTOMER_SESSION_COOKIE];
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Please sign in to continue.",
        });
    }

    if (!isCustomerSessionConfigured()) {
        return res.status(500).json({
            success: false,
            message: "Customer authentication is not configured.",
        });
    }

    const session = verifyCustomerSession(token);
    if (!session) {
        return res.status(401).json({
            success: false,
            message: "Please sign in to continue.",
        });
    }

    try {
        const customer = await Customer.findById(session.customerId)
            .select("_id name email deliveryAddress")
            .lean();

        if (!customer) {
            return res.status(401).json({
                success: false,
                message: "Please sign in to continue.",
            });
        }

        let deliveryAddress = customer.deliveryAddress;

        // If the customer profile has no saved address,
        // restore it from their most recent previous order.
        if (!deliveryAddress) {
            const previousOrder = await Order.findOne({
                "deliveryAddress.email": customer.email,
            })
                .sort({ createdAt: -1 })
                .select("deliveryAddress")
                .lean();

            if (previousOrder?.deliveryAddress) {
                const previousAddress = previousOrder.deliveryAddress;

                deliveryAddress = {
                    phone: previousAddress.phone,
                    addressLine1: previousAddress.addressLine1,
                    addressLine2: previousAddress.addressLine2 || "",
                    city: previousAddress.city,
                    district: previousAddress.district,
                    state: previousAddress.state,
                    postalCode: previousAddress.postalCode,
                    country: previousAddress.country,
                };

                // Save the restored address to the customer profile.
                await Customer.updateOne(
                    { _id: customer._id },
                    { $set: { deliveryAddress } }
                );
            }
        }

        (req as AuthenticatedCustomerRequest).customer = {
            _id: String(customer._id),
            name: customer.name,
            email: customer.email,
            ...(deliveryAddress ? { deliveryAddress } : {}),
        };

        return next();
    } catch (error) {
        console.error("Unable to verify customer session.", error);
        return res.status(500).json({
            success: false,
            message: "Unable to verify customer session.",
        });
    }
}