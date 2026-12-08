
import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
    name: string;
    slug: string;
    description: string;
    productType: "external_affiliate" | "fashionora";

    sourceType?: "fashionora_owned" | "partner_brand";
    partnerBusiness?: mongoose.Types.ObjectId;

    brand?: string;
    category: string;
    images: string[];
    imagePublicIds?: string[];

    price: number;
    originalPrice?: number;
    costPrice?: number;
    currency: string;

    retailer?: string;
    affiliateUrl?: string;
    productUrl?: string;

    stockQuantity?: number;

    influencerEligible: boolean;
    influencerCommission?: {
        commissionType: "percentage" | "fixed";
        commissionValue: number;
    };

    featured: boolean;
    status: "draft" | "published" | "inactive";
}

const productSchema = new Schema<IProduct>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
        },

        productType: {
            type: String,
            enum: ["external_affiliate", "fashionora"],
            required: true,
        },

        sourceType: {
            type: String,
            enum: ["fashionora_owned", "partner_brand"],
            required: function (this: IProduct): boolean {
                return this.productType === "fashionora";
            },
        },

        // Connects a partner product to its Business record.
        partnerBusiness: {
            type: Schema.Types.ObjectId,
            ref: "Business",
            required: function (this: IProduct): boolean {
                return (
                    this.productType === "fashionora" &&
                    this.sourceType === "partner_brand"
                );
            },
        },

        brand: {
            type: String,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            trim: true,
        },

        images: {
            type: [String],
            required: true,
            validate: {
                validator: (images: string[]) => images.length > 0,
                message: "At least one product image is required.",
            },
        },

        // Cloudinary public IDs corresponding to uploaded product images.
        imagePublicIds: {
            type: [String],
            default: [],
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        originalPrice: {
            type: Number,
            min: 0,
        },

        costPrice: {
            type: Number,
            min: 0,
        },

        currency: {
            type: String,
            default: "INR",
        },

        retailer: {
            type: String,
            trim: true,
            required: function (this: IProduct): boolean {
                return this.productType === "external_affiliate";
            },
        },

        affiliateUrl: {
            type: String,
            trim: true,
            required: function (this: IProduct): boolean {
                return (
                    this.productType === "external_affiliate" &&
                    this.status === "published"
                );
            },
        },

        productUrl: {
            type: String,
            trim: true,
        },

        stockQuantity: {
            type: Number,
            min: 0,
        },

        influencerEligible: {
            type: Boolean,
            default: false,
        },

        influencerCommission: {
            commissionType: {
                type: String,
                enum: ["percentage", "fixed"],
            },
            commissionValue: {
                type: Number,
                min: 0,
            },
        },

        featured: {
            type: Boolean,
            default: false,
        },

        status: {
            type: String,
            enum: ["draft", "published", "inactive"],
            default: "draft",
        },
    },
    { timestamps: true }
);

productSchema.pre("validate", function validateInfluencerCommission() {
    if (this.productType !== "fashionora" || !this.influencerEligible) {
        return;
    }

    const commission = this.influencerCommission;
    if (
        !commission ||
        (commission.commissionType !== "percentage" &&
            commission.commissionType !== "fixed")
    ) {
        this.invalidate(
            "influencerCommission",
            "A valid influencer commission type is required."
        );
        return;
    }

    if (
        !Number.isFinite(commission.commissionValue) ||
        commission.commissionValue <= 0
    ) {
        this.invalidate(
            "influencerCommission.commissionValue",
            "Commission value must be greater than zero."
        );
    } else if (
        commission.commissionType === "percentage" &&
        commission.commissionValue > 100
    ) {
        this.invalidate(
            "influencerCommission.commissionValue",
            "Percentage commission cannot exceed 100%."
        );
    }
});

const Product =
    mongoose.models.Product ||
    mongoose.model<IProduct>("Product", productSchema);

export default Product;
