import mongoose, { Document, Schema } from "mongoose";

export interface IOrderItem {
    productId: mongoose.Types.ObjectId;
    name: string;
    slug: string;
    image: string;
    quantity: number;
    unitPrice: number;
    currency: string;
    subtotal: number;
    inventoryDeducted: boolean;
    inventoryRestored: boolean;

    influencerId?: mongoose.Types.ObjectId;
    influencerAssignmentId?: mongoose.Types.ObjectId;
    referralCode?: string;
    commissionAmount: number;
    commissionStatus: "not_applicable" | "pending" | "approved" | "paid" | "cancelled";
}

export interface IOrderAddress {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    district: string;
    state: string;
    postalCode: string;
    country: string;
}

export interface IOrder extends Document {
    customerId?: mongoose.Types.ObjectId;
    orderNumber: string;
    items: IOrderItem[];
    deliveryAddress: IOrderAddress;

    subtotal: number;
    shippingCharge: number;
    totalAmount: number;
    currency: string;

    orderStatus:
        | "pending"
        | "confirmed"
        | "processing"
        | "shipped"
        | "delivered"
        | "cancelled";

    paymentStatus:
        | "pending"
        | "paid"
        | "failed"
        | "refunded";

    paymentGateway?: string;
    paymentGatewayOrderId?: string;
    paymentGatewayPaymentId?: string;
    paymentReference?: string;
    paymentSignature?: string;

    // Refund tracking
    refundStatus: "not_requested" | "pending" | "processed";
    refundAmount: number;
    refundReference?: string;
    refundReason?: string;
    refundedAt?: Date;

    // Cancellation tracking
    cancelledAt?: Date;
    cancellationReason?: string;

    commissionAmount: number;
    commissionStatus: "not_applicable" | "pending" | "approved" | "paid" | "cancelled";
}

const orderItemSchema = new Schema<IOrderItem>(
    {
        productId: {
            type: Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        name: { type: String, required: true },
        slug: { type: String, required: true },
        image: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true, min: 0 },
        currency: { type: String, required: true, default: "INR" },
        subtotal: { type: Number, required: true, min: 0 },

        inventoryDeducted: {
            type: Boolean,
            default: false,
        },
        inventoryRestored: {
            type: Boolean,
            default: false,
        },

        influencerId: {
            type: Schema.Types.ObjectId,
            ref: "Influencer",
        },
        influencerAssignmentId: {
            type: Schema.Types.ObjectId,
            ref: "InfluencerProductAssignment",
        },
        referralCode: { type: String, trim: true },

        commissionAmount: {
            type: Number,
            min: 0,
            default: 0,
        },
        commissionStatus: {
            type: String,
            enum: ["not_applicable", "pending", "approved", "paid", "cancelled"],
            default: "not_applicable",
        },
    },
    { _id: false }
);

const deliveryAddressSchema = new Schema<IOrderAddress>(
    {
        fullName: { type: String, required: true, trim: true },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        phone: { type: String, required: true, trim: true },
        addressLine1: { type: String, required: true, trim: true },
        addressLine2: { type: String, trim: true },
        city: { type: String, required: true, trim: true },
        district: { type: String, required: true, trim: true },
        state: { type: String, required: true, trim: true },
        postalCode: { type: String, required: true, trim: true },
        country: { type: String, required: true, default: "India" },
    },
    { _id: false }
);

const orderSchema = new Schema<IOrder>(
    {
        customerId: {
            type: Schema.Types.ObjectId,
            ref: "Customer",
            index: true,
        },

        orderNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items: IOrderItem[]) => items.length > 0,
                message: "An order must contain at least one product.",
            },
        },

        deliveryAddress: {
            type: deliveryAddressSchema,
            required: true,
        },

        subtotal: { type: Number, required: true, min: 0 },
        shippingCharge: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },
        totalAmount: { type: Number, required: true, min: 0 },
        currency: { type: String, required: true, default: "INR" },

        orderStatus: {
            type: String,
            enum: [
                "pending",
                "confirmed",
                "processing",
                "shipped",
                "delivered",
                "cancelled",
            ],
            default: "pending",
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed", "refunded"],
            default: "pending",
        },

        paymentGateway: {
            type: String,
            trim: true,
        },
        paymentGatewayOrderId: { type: String },
        paymentGatewayPaymentId: { type: String },
        paymentReference: { type: String },
        paymentSignature: {
            type: String,
            select: false,
        },

        // Refund tracking
        refundStatus: {
            type: String,
            enum: ["not_requested", "pending", "processed"],
            default: "not_requested",
            required: true,
        },
        refundAmount: {
            type: Number,
            min: 0,
            default: 0,
            required: true,
        },
        refundReference: {
            type: String,
            trim: true,
        },
        refundReason: {
            type: String,
            trim: true,
        },
        refundedAt: {
            type: Date,
        },

        // Cancellation tracking
        cancelledAt: {
            type: Date,
        },
        cancellationReason: {
            type: String,
            trim: true,
        },

        commissionAmount: {
            type: Number,
            min: 0,
            default: 0,
        },

        commissionStatus: {
            type: String,
            enum: ["not_applicable", "pending", "approved", "paid", "cancelled"],
            default: "not_applicable",
        },
    },
    { timestamps: true }
);

orderSchema.index({ paymentStatus: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });
orderSchema.index({ "items.influencerId": 1, createdAt: -1 });
orderSchema.index({ refundStatus: 1, createdAt: -1 });

const Order =
    mongoose.models.Order ||
    mongoose.model<IOrder>("Order", orderSchema);

export default Order;