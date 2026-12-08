
import mongoose, { Schema, Document } from "mongoose";

export interface IPartnershipEnquiry extends Document {
  name: string;
  email: string;
  enquiryType: "general" | "brand-partnership" | "feedback";
  brandName?: string;
  website?: string;
  message: string;
  status: "new" | "in-progress" | "approved" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

const partnershipEnquirySchema = new Schema<IPartnershipEnquiry>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    enquiryType: {
      type: String,
      enum: ["general", "brand-partnership", "feedback"],
      required: true,
    },
    brandName: {
      type: String,
      trim: true,
      maxlength: 150,
    },
    website: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: ["new", "in-progress", "approved", "rejected"],
      default: "new",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IPartnershipEnquiry>(
  "PartnershipEnquiry",
  partnershipEnquirySchema
);
