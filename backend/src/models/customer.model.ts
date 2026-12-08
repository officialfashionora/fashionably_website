import mongoose, { Document, Schema } from "mongoose";

export interface CustomerDeliveryAddress {
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    district: string;
    state: string;
    postalCode: string;
    country: string;
}

export interface ICustomer extends Document {
    name: string;
    email: string;
    passwordHash: string;
    deliveryAddress?: CustomerDeliveryAddress;
}

const customerDeliveryAddressSchema = new Schema<CustomerDeliveryAddress>(
    {
        phone: { type: String, required: true, trim: true, maxlength: 32 },
        addressLine1: { type: String, required: true, trim: true, maxlength: 200 },
        addressLine2: { type: String, trim: true, maxlength: 200 },
        city: { type: String, required: true, trim: true, maxlength: 100 },
        district: { type: String, required: true, trim: true, maxlength: 100 },
        state: { type: String, required: true, trim: true, maxlength: 100 },
        postalCode: { type: String, required: true, trim: true, maxlength: 20 },
        country: { type: String, required: true, trim: true, maxlength: 100 },
    },
    { _id: false }
);

const customerSchema = new Schema<ICustomer>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
        },
        passwordHash: {
            type: String,
            required: true,
            select: false,
        },
        deliveryAddress: {
            type: customerDeliveryAddressSchema,
        },
    },
    { timestamps: true }
);

const Customer =
    mongoose.models.Customer ||
    mongoose.model<ICustomer>("Customer", customerSchema);

export default Customer;
