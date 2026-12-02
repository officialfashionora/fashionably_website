import cloudinary from "../config/cloudinary.js";
import Product from "../models/product.model.js";

export type ProductImageCleanupResult = {
  deletedPublicIds: string[];
  stillInUsePublicIds: string[];
  skippedPublicIds: string[];
  failedPublicIds: string[];
};

/**
 * Delete product-folder assets only after confirming that no saved product
 * references their Cloudinary public IDs.
 */
export async function deleteUnusedProductImages(
  publicIds: Iterable<string>
): Promise<ProductImageCleanupResult> {
  const result: ProductImageCleanupResult = {
    deletedPublicIds: [],
    stillInUsePublicIds: [],
    skippedPublicIds: [],
    failedPublicIds: [],
  };

  for (const publicId of new Set(publicIds)) {
    if (!publicId.startsWith("fashionora/products/")) {
      result.skippedPublicIds.push(publicId);
      continue;
    }

    try {
      const stillInUse = await Product.exists({
        imagePublicIds: publicId,
      });

      if (stillInUse) {
        result.stillInUsePublicIds.push(publicId);
        continue;
      }

      const deletion = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
      });

      if (deletion.result === "ok" || deletion.result === "not found") {
        result.deletedPublicIds.push(publicId);
        console.log(`Deleted unused Cloudinary product image: ${publicId}`);
      } else {
        result.failedPublicIds.push(publicId);
        console.error(
          `Cloudinary did not delete unused product image ${publicId}:`,
          deletion.result
        );
      }
    } catch (error) {
      result.failedPublicIds.push(publicId);
      console.error(
        `Failed to delete Cloudinary product image ${publicId}:`,
        error
      );
    }
  }

  return result;
}
