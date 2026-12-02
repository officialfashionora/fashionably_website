import mongoose, { Document, Schema } from "mongoose";

export interface IInfluencerProductAssignment extends Document {
    influencerId: mongoose.Types.ObjectId;
    productId: mongoose.Types.ObjectId;
    referralCode: string;
    active: boolean;
}

const assignmentSchema = new Schema<IInfluencerProductAssignment>(
    {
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
        referralCode: {
            type: String,
            required: true,
            unique: true,
        },
        active: { type: Boolean, default: true, required: true },
    },
    { timestamps: true }
);

assignmentSchema.index({ influencerId: 1, productId: 1 }, { unique: true });
assignmentSchema.index({ influencerId: 1, active: 1 });

const InfluencerProductAssignment =
    mongoose.models.InfluencerProductAssignment ||
    mongoose.model<IInfluencerProductAssignment>(
        "InfluencerProductAssignment",
        assignmentSchema
    );

export default InfluencerProductAssignment;
