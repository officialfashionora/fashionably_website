
import mongoose, { Document, Schema } from "mongoose";

export interface IProductClick extends Document {
  productId: mongoose.Types.ObjectId;
  retailer: string;
}

const productClickSchema = new Schema<IProductClick>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    retailer: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

productClickSchema.index({ productId: 1, createdAt: -1 });

const ProductClick =
  mongoose.models.ProductClick ||
  mongoose.model<IProductClick>("ProductClick", productClickSchema);

export default ProductClick;
