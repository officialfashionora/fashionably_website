
import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";

import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSession,
} from "../auth/platformAdminSession.js";

import {
  EDITOR_SESSION_COOKIE,
  verifyEditorSession,
} from "../auth/editorSession.js";

import uploadImages from "../middleware/uploadImages.js";

import {
  uploadImages as uploadImagesToCloudinary,
} from "../controllers/imageUpload.controller.js";
import { deleteUnusedArticleImages } from "../utils/articleImageCleanup.js";
import { deleteUnusedProductImages } from "../utils/productImageCleanup.js";

const router = Router();

// Centralized upload permissions
const uploadPermissions: Record<string, string[]> = {
  editor: ["articles", "web-stories"],

  platformAdmin: [
    "products",
    "articles",
    "web-stories",
    "brands",
    "banners",
  ],
};

// Identify the logged-in user
function requireImageUploadAccess(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const adminToken = req.cookies?.[ADMIN_SESSION_COOKIE];
  const editorToken = req.cookies?.[EDITOR_SESSION_COOKIE];

  if (verifyAdminSession(adminToken)) {
    res.locals.uploadRole = "platformAdmin";
    return next();
  }

  if (verifyEditorSession(editorToken)) {
    res.locals.uploadRole = "editor";
    return next();
  }

  return res.status(401).json({
    success: false,
    message: "Unauthorized. Please log in.",
  });
}

// Upload endpoint
router.post(
  "/",
  requireImageUploadAccess,

  // Receive and validate image files
  (req: Request, res: Response, next: NextFunction) => {
    uploadImages.array("images", 10)(req, res, (error) => {
      if (error instanceof multer.MulterError) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message || "Invalid image upload.",
        });
      }

      next();
    });
  },

  // Check folder permissions
  (req: Request, res: Response, next: NextFunction) => {
    const role = res.locals.uploadRole as string;
    const folder = req.body.folder;

    const allowedFolders = uploadPermissions[role] || [];

    if (!allowedFolders.includes(folder)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to upload images to this folder.",
      });
    }

    next();
  },

  // Upload images to Cloudinary
  uploadImagesToCloudinary
);
// Clean up images uploaded during an editing session.
// Images still referenced by saved articles or Web Stories are preserved.
router.delete(
  "/",
  requireImageUploadAccess,
  async (req: Request, res: Response) => {
    try {
      const publicIds: unknown = req.body?.publicIds;

      if (
        !Array.isArray(publicIds) ||
        !publicIds.every(
          (id): id is string =>
            typeof id === "string" && id.trim().length > 0
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid image public IDs.",
        });
      }

      const role = res.locals.uploadRole as string;
      const allowedFolders = uploadPermissions[role] || [];

      const validIds = publicIds.filter((id: string) =>
        allowedFolders.some(
          (folder) => id.startsWith(`fashionora/${folder}/`)
        )
      );

      const productIds = validIds.filter((id: string) =>
        id.startsWith("fashionora/products/")
      );
      const articleIds = validIds.filter(
        (id: string) => !id.startsWith("fashionora/products/")
      );
      const [productCleanup, articleCleanup] = await Promise.all([
        deleteUnusedProductImages(productIds),
        deleteUnusedArticleImages(articleIds),
      ]);
      const cleanup = {
        deletedPublicIds: [
          ...productCleanup.deletedPublicIds,
          ...articleCleanup.deletedPublicIds,
        ],
        stillInUsePublicIds: [
          ...productCleanup.stillInUsePublicIds,
          ...articleCleanup.stillInUsePublicIds,
        ],
        skippedPublicIds: [
          ...productCleanup.skippedPublicIds,
          ...articleCleanup.skippedPublicIds,
        ],
        failedPublicIds: [
          ...productCleanup.failedPublicIds,
          ...articleCleanup.failedPublicIds,
        ],
      };

      if (cleanup.failedPublicIds.length > 0) {
        return res.status(502).json({
          success: false,
          message: "Some unused images could not be deleted from Cloudinary.",
          cleanup,
        });
      }

      return res.status(200).json({
        success: true,
        message: "Unused images cleanup completed.",
        cleanup,
      });
    } catch (error) {
      console.error("Image cleanup error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to clean up unused images.",
      });
    }
  }
);

export default router;
