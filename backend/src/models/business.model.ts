
import mongoose, { Schema, Document } from "mongoose";

export type BusinessType =
    | "company"
    | "brand"
    | "shop"
    | "boutique";

export interface IBusiness extends Document {
    name: string;
    slug: string;
    businessType: BusinessType;
    description?: string;

    email?: string;
    phone?: string;
    website?: string;

    address: {
        country: string;
        state: string;
        district: string;
        city: string;
        area?: string;
        streetAddress?: string;
        pincode?: string;
    };

    logo?: string;
    logoPublicId?: string;

    status: "active" | "inactive";
}

const businessSchema = new Schema<IBusiness>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        businessType: {
            type: String,
            enum: ["company", "brand", "shop", "boutique"],
            required: true,
        },

        description: {
            type: String,
            trim: true,
            maxlength: 3000,
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
        },

        phone: {
            type: String,
            trim: true,
        },

        website: {
            type: String,
            trim: true,
        },

        address: {
            country: {
                type: String,
                required: true,
                trim: true,
                default: "India",
            },
            state: {
                type: String,
                required: true,
                trim: true,
            },
            district: {
                type: String,
                required: true,
                trim: true,
            },
            city: {
                type: String,
                required: true,
                trim: true,
            },
            area: {
                type: String,
                trim: true,
            },
            streetAddress: {
                type: String,
                trim: true,
            },
            pincode: {
                type: String,
                trim: true,
            },
        },

        logo: {
            type: String,
            trim: true,
        },

        logoPublicId: {
            type: String,
            trim: true,
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },
    },
    { timestamps: true }
);

const Business =
    mongoose.models.Business ||
    mongoose.model<IBusiness>("Business", businessSchema);

export default Business;
