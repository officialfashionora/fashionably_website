import mongoose, { Document, Schema } from "mongoose";

export type InfluencerStatus = "active" | "inactive";
export type InfluencerApprovalStatus = "pending" | "approved";

export type InfluencerSocialMedia = {
    platform: string;
    url: string;
};

export interface IInfluencer extends Document {
    name: string;
    email: string;
    phone: string;
    socialMedia: InfluencerSocialMedia[];
    status: InfluencerStatus;
    approvalStatus: InfluencerApprovalStatus;
    passwordHash?: string;
}

const socialMediaSchema = new Schema<InfluencerSocialMedia>(
    {
        platform: { type: String, required: true, trim: true, maxlength: 40 },
        url: { type: String, required: true, trim: true, maxlength: 2048 },
    },
    { _id: false }
);

const influencerSchema = new Schema<IInfluencer>(
    {
        name: { type: String, required: true, trim: true, maxlength: 120 },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
        },
        phone: { type: String, default: "", trim: true, maxlength: 32 },
        socialMedia: { type: [socialMediaSchema], default: [] },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "inactive",
            required: true,
        },
        approvalStatus: {
            type: String,
            enum: ["pending", "approved"],
            default: "approved",
            required: true,
        },
        passwordHash: { type: String, select: false },
    },
    { timestamps: true }
);

influencerSchema.index({ status: 1, approvalStatus: 1, createdAt: -1 });

const Influencer =
    mongoose.models.Influencer ||
    mongoose.model<IInfluencer>("Influencer", influencerSchema);

export default Influencer;
