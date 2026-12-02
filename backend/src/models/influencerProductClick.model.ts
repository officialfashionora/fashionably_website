import mongoose, { Document, Schema } from "mongoose";

export interface IInfluencerProductClick extends Document {
    assignmentId: mongoose.Types.ObjectId;
    influencerId: mongoose.Types.ObjectId;
    productId: mongoose.Types.ObjectId;
}

const clickSchema = new Schema<IInfluencerProductClick>(
    {
        assignmentId: {
            type: Schema.Types.ObjectId,
            ref: "InfluencerProductAssignment",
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
    },
    { timestamps: true }
);

clickSchema.index({ assignmentId: 1, createdAt: -1 });
clickSchema.index({ influencerId: 1, createdAt: -1 });

const InfluencerProductClick =
    mongoose.models.InfluencerProductClick ||
    mongoose.model<IInfluencerProductClick>(
        "InfluencerProductClick",
        clickSchema
    );

export default InfluencerProductClick;
