import { Request, Response } from "express";
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import Customer from "../models/customer.model.js";
import InfluencerProductAssignment from "../models/influencerProductAssignment.model.js";
import Influencer from "../models/influencer.model.js";
import type { AuthenticatedCustomerRequest } from "../middleware/requireCustomerSession.js";

// POST /api/public/orders
export const createPublicOrder = async (
    req: Request,
    res: Response
) => {
    try {
        const customer = (req as AuthenticatedCustomerRequest).customer;
        if (!customer) {
            return res.status(401).json({
                success: false,
                message: "Please sign in to place an order.",
            });
        }

        const {
            productId,
            quantity,
            referralCode,
            deliveryAddress,
            fullName,
            email,
        } = req.body;

        if (
            typeof fullName !== "string" ||
            !fullName.trim() ||
            fullName.trim().length > 120 ||
            typeof email !== "string" ||
            !email.trim() ||
            email.trim().length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid name and email address.",
            });
        }

        // Validate product ID
        if (
            typeof productId !== "string" ||
            !mongoose.Types.ObjectId.isValid(productId)
        ) {
            return res.status(400).json({
                message: "A valid product ID is required.",
            });
        }

        // Validate quantity
        if (
            !Number.isSafeInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                message: "Quantity must be a valid positive whole number.",
            });
        }

        // Validate referral code
        if (
            referralCode !== undefined &&
            referralCode !== null &&
            typeof referralCode !== "string"
        ) {
            return res.status(400).json({
                message: "Referral code must be a string.",
            });
        }

        // Validate delivery address
        const requiredAddressFields = [
            "phone",
            "addressLine1",
            "city",
            "district",
            "state",
            "postalCode",
            "country",
        ];
        const addressFieldMaxLengths: Record<string, number> = {
            phone: 32,
            addressLine1: 200,
            city: 100,
            district: 100,
            state: 100,
            postalCode: 20,
            country: 100,
        };

        if (
            !deliveryAddress ||
            typeof deliveryAddress !== "object" ||
            requiredAddressFields.some(
                (field) =>
                    typeof deliveryAddress[field] !== "string" ||
                    !deliveryAddress[field].trim() ||
                    deliveryAddress[field].trim().length >
                        addressFieldMaxLengths[field]
            ) ||
            (deliveryAddress.addressLine2 !== undefined &&
                (typeof deliveryAddress.addressLine2 !== "string" ||
                    deliveryAddress.addressLine2.length > 200))
        ) {
            return res.status(400).json({
                message: "Please provide all required delivery details.",
            });
        }

        const normalizedReferralCode =
            typeof referralCode === "string"
                ? referralCode.trim().toLowerCase()
                : "";

        // Find a published Fashionora product
        const product = await Product.findOne({
            _id: productId,
            productType: "fashionora",
            status: "published",
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found or unavailable for ordering.",
            });
        }

        let influencerAttribution: {
            influencerId: mongoose.Types.ObjectId;
            influencerAssignmentId: mongoose.Types.ObjectId;
            referralCode: string;
        } | null = null;

        if (normalizedReferralCode) {
            if (!product.influencerEligible) {
                return res.status(404).json({
                    message: "Product not found or unavailable for ordering.",
                });
            }

            const assignment = await InfluencerProductAssignment.findOne({
                productId: product._id,
                referralCode: normalizedReferralCode,
                active: true,
            });

            if (!assignment) {
                return res.status(400).json({
                    message: "Invalid or inactive influencer referral code.",
                });
            }

            // The influencer must still be active and approved.
            const influencer = await Influencer.findOne({
                _id: assignment.influencerId,
                status: "active",
                approvalStatus: "approved",
            });

            if (!influencer) {
                return res.status(400).json({
                    message: "This influencer referral link is no longer active.",
                });
            }

            influencerAttribution = {
                influencerId: assignment.influencerId,
                influencerAssignmentId: assignment._id,
                referralCode: assignment.referralCode,
            };
        } else if (product.sourceType !== "fashionora_owned") {
            return res.status(400).json({
                message: "Direct orders are only available for Fashionora-owned products.",
            });
        }

        // Owned products must have stock configured.
        // Stock is checked here but is NOT deducted until payment is confirmed.
        if (product.sourceType === "fashionora_owned") {
            if (
                typeof product.stockQuantity !== "number" ||
                product.stockQuantity < 0
            ) {
                return res.status(400).json({
                    message: "Product inventory has not been configured.",
                });
            }

            if (product.stockQuantity < quantity) {
                return res.status(400).json({
                    message: "Insufficient product stock.",
                });
            }
        }

        const unitPrice = product.price;
        const subtotal = unitPrice * quantity;

        const orderNumber = `FRL-${Date.now()}-${randomBytes(3)
            .toString("hex")
            .toUpperCase()}`;

        const savedAddress = {
            phone: deliveryAddress.phone.trim(),
            addressLine1: deliveryAddress.addressLine1.trim(),
            addressLine2:
                typeof deliveryAddress.addressLine2 === "string"
                    ? deliveryAddress.addressLine2.trim()
                    : "",
            city: deliveryAddress.city.trim(),
            district: deliveryAddress.district.trim(),
            state: deliveryAddress.state.trim(),
            postalCode: deliveryAddress.postalCode.trim(),
            country: deliveryAddress.country.trim(),
        };
        const customerUpdate = await Customer.updateOne(
            { _id: customer._id },
            {
                $set: {
                    name: fullName.trim(),
                    email: email.trim().toLowerCase(),
                    deliveryAddress: savedAddress,
                },
            },
            { runValidators: true }
        );
        if (customerUpdate.matchedCount !== 1) {
            return res.status(401).json({
                message: "Please sign in to place an order.",
            });
        }

        const order = await Order.create({
            orderNumber,
            customerId: customer._id,

            items: [
                {
                    productId: product._id,
                    name: product.name,
                    slug: product.slug,
                    image: product.images[0],
                    quantity,
                    unitPrice,
                    currency: product.currency || "INR",
                    subtotal,

                    inventoryDeducted: false,
                    inventoryRestored: false,

                    ...(influencerAttribution || {}),

                    commissionAmount: 0,
                    commissionStatus: "not_applicable",
                },
            ],

            deliveryAddress: {
                fullName: fullName.trim(),
                email: email.trim().toLowerCase(),
                ...savedAddress,
            },

            subtotal,
            shippingCharge: 0,
            totalAmount: subtotal,
            currency: product.currency || "INR",

            orderStatus: "pending",
            paymentStatus: "pending",

            commissionAmount: 0,
            commissionStatus: "not_applicable",
        });

        return res.status(201).json({
            message: "Order placed successfully. Payment is pending.",
            order: {
                _id: order._id,
                orderNumber: order.orderNumber,
                items: order.items,
                subtotal: order.subtotal,
                shippingCharge: order.shippingCharge,
                totalAmount: order.totalAmount,
                currency: order.currency,
                orderStatus: order.orderStatus,
                paymentStatus: order.paymentStatus,
                deliveryAddress: order.deliveryAddress,
                createdAt: order.createdAt,
            },
        });
    } catch (error) {
        console.error("Create public order error:", error);

        return res.status(500).json({
            message: "Failed to place order.",
        });
    }

};


// GET /api/public/orders/track?orderNumber=...&email=...
// Public customer order tracking
export const trackPublicOrder = async (
    req: Request,
    res: Response
) => {
    try {
        const { orderNumber, email } = req.query;

        if (
            typeof orderNumber !== "string" ||
            typeof email !== "string" ||
            !orderNumber.trim() ||
            !email.trim() ||
            orderNumber.length > 80 ||
            email.length > 254
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid order number and email.",
            });
        }

        const order = await Order.findOne({
            orderNumber: orderNumber.trim(),
            "deliveryAddress.email": email.trim(),
        })
            .collation({ locale: "en", strength: 2 })
            .select(
                "-_id orderNumber items.name items.slug items.image items.quantity items.unitPrice items.subtotal subtotal shippingCharge totalAmount currency orderStatus paymentStatus createdAt"
            )
            .lean();

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "No order found with those details. Please check your order number and email.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order details fetched successfully.",
            order,
        });
    } catch (error) {
        console.error("Track order error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to track your order. Please try again.",
        });
    }
};
export const getMyOrders = async (
  req: Request,
  res: Response
) => {
  try {
    const customer = (req as AuthenticatedCustomerRequest).customer;

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Please sign in to view your orders.",
      });
    }

    const orders = await Order.find({
      customerId: customer._id,
    })
      .select(
        "orderNumber items subtotal shippingCharge totalAmount currency orderStatus paymentStatus createdAt deliveryAddress.email"
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Get customer orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};