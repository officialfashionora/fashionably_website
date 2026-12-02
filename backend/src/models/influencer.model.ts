import mongoose, { Document, Schema } from "mongoose";

export type InfluencerStatus = "active" | "inactive";
export type InfluencerSetupStatus = "pending" | "completed";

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
    setupStatus: InfluencerSetupStatus;
    passwordHash?: string;
    setupTokenHash?: string;
    setupTokenExpiresAt?: Date;
    setupCompletedAt?: Date;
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
        phone: { type: String, required: true, trim: true, maxlength: 32 },
        socialMedia: { type: [socialMediaSchema], default: [] },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "inactive",
            required: true,
        },
        setupStatus: {
            type: String,
            enum: ["pending", "completed"],
            default: "pending",
            required: true,
        },
        passwordHash: { type: String, select: false },
        setupTokenHash: { type: String, select: false },
        setupTokenExpiresAt: { type: Date, select: false },
        setupCompletedAt: { type: Date },
    },
    { timestamps: true }
);

influencerSchema.index({ status: 1, setupStatus: 1, createdAt: -1 });
influencerSchema.index(
    { setupTokenHash: 1 },
    { unique: true, sparse: true }
);

const Influencer =
    mongoose.models.Influencer ||
    mongoose.model<IInfluencer>("Influencer", influencerSchema);

export default Influencer;
