
import Article from "../models/article.model.js";
import cloudinary from "../config/cloudinary.js";

type ArticleImageData = {
  hero?: {
    publicId?: string;
  };
  blocks?: {
    publicId?: string;
    images?: {
      publicId?: string;
    }[];
  }[];
  storySlides?: {
    publicId?: string;
  }[];
};

export type ArticleImageCleanupResult = {
  deletedPublicIds: string[];
  stillInUsePublicIds: string[];
  skippedPublicIds: string[];
  failedPublicIds: string[];
};

/**
 * Collect all Cloudinary public IDs used by an article
 * and its Web Story slides.
 */
export function collectArticleImageIds(
  article: ArticleImageData | null | undefined
): Set<string> {
  const publicIds = new Set<string>();

  if (!article) return publicIds;

  if (article.hero?.publicId) {
    publicIds.add(article.hero.publicId);
  }

  for (const block of article.blocks ?? []) {
    if (block.publicId) {
      publicIds.add(block.publicId);
    }

    for (const image of block.images ?? []) {
      if (image.publicId) {
        publicIds.add(image.publicId);
      }
    }
  }

  for (const slide of article.storySlides ?? []) {
    if (slide.publicId) {
      publicIds.add(slide.publicId);
    }
  }

  return publicIds;
}

/**
 * Delete Cloudinary images only when no Article or Web Story
 * still references their public IDs.
 */
export async function deleteUnusedArticleImages(
  publicIds: Iterable<string>
): Promise<ArticleImageCleanupResult> {
  const uniqueIds = new Set(publicIds);
  const result: ArticleImageCleanupResult = {
    deletedPublicIds: [],
    stillInUsePublicIds: [],
    skippedPublicIds: [],
    failedPublicIds: [],
  };

  for (const publicId of uniqueIds) {
    // Only allow deletion from Fashionora article folders.
    const isAllowedFolder =
      publicId.startsWith("fashionora/articles/") ||
      publicId.startsWith("fashionora/web-stories/");

    if (!isAllowedFolder) {
      console.warn(
        `Skipping Cloudinary deletion for unsupported public ID: ${publicId}`
      );
      result.skippedPublicIds.push(publicId);
      continue;
    }

    try {
      const stillInUse = await Article.exists({
        $or: [
          { "hero.publicId": publicId },
          { "blocks.publicId": publicId },
          { "blocks.images.publicId": publicId },
          { "storySlides.publicId": publicId },
        ],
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
        console.log(`Deleted unused Cloudinary image: ${publicId}`);
      } else {
        result.failedPublicIds.push(publicId);
        console.error(
          `Cloudinary did not delete unused image ${publicId}:`,
          deletion.result
        );
      }
    } catch (error) {
      result.failedPublicIds.push(publicId);
      console.error(`Failed to delete Cloudinary image ${publicId}:`, error);
    }
  }

  return result;
}
