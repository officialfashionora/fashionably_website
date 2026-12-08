
import mongoose, { Document, Schema } from "mongoose";

export interface ICommission extends Document {
    orderId: mongoose.Types.ObjectId;
    influencerId: mongoose.Types.ObjectId;
    productId: mongoose.Types.ObjectId;
    assignmentId: mongoose.Types.ObjectId;
    referralCode: string;
    orderNumber: string;
    orderItemQuantity: number;
    orderItemSubtotal: number;
    commissionType: "percentage" | "fixed";
    commissionValue: number;
    commissionAmount: number;
    currency: string;
    status: "pending" | "approved" | "paid" | "cancelled";
    paidAt?: Date;
    cancelledAt?: Date;
    cancellationReason?: string;
    recoveryStatus: "not_required" | "pending" | "recovered" | "waived";
    recoveryAmount: number;
    recoveredAt?: Date;
}

const commissionSchema = new Schema<ICommission>(
    {
        orderId: {
            type: Schema.Types.ObjectId,
            ref: "Order",
            required: true,
        },
        influencerId: {
            type: Schema.Types.ObjectId,
            ref: "Influencer",
            required: true,
        },
        productId: {
            type: Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        assignmentId: {
            type: Schema.Types.ObjectId,
            ref: "InfluencerProductAssignment",
            required: true,
        },
        referralCode: {
            type: String,
            required: true,
        },
        orderNumber: {
            type: String,
            required: true,
        },
        orderItemQuantity: {
            type: Number,
            required: true,
            min: 1,
        },
        orderItemSubtotal: {
            type: Number,
            required: true,
            min: 0,
        },
        commissionType: {
            type: String,
            enum: ["percentage", "fixed"],
            required: true,
        },
        commissionValue: {
            type: Number,
            required: true,
            min: 0,
        },
        commissionAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            required: true,
            default: "INR",
        },
        status: {
            type: String,
            enum: ["pending", "approved", "paid", "cancelled"],
            default: "pending",
            required: true,
        },
        paidAt: {
            type: Date,
        },
        cancelledAt: {
            type: Date,
        },
        cancellationReason: {
            type: String,
            trim: true,
        },
        recoveryStatus: {
            type: String,
            enum: ["not_required", "pending", "recovered", "waived"],
            default: "not_required",
            required: true,
        },
        recoveryAmount: {
            type: Number,
            min: 0,
            default: 0,
            required: true,
        },
        recoveredAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

commissionSchema.index(
    { orderId: 1, productId: 1, influencerId: 1 },
    { unique: true }
);

commissionSchema.index({ influencerId: 1, status: 1, createdAt: -1 });
commissionSchema.index({ orderId: 1 });

const Commission =
    mongoose.models.Commission ||
    mongoose.model<ICommission>("Commission", commissionSchema);

export default Commission;
