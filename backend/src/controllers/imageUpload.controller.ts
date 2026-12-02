
import { Request, Response } from "express";
import { Readable } from "node:stream";
import cloudinary from "../config/cloudinary.js";

const allowedFolders: Record<string, string> = {
  products: "fashionora/products",
  articles: "fashionora/articles",
  "web-stories": "fashionora/web-stories",
  brands: "fashionora/brands",
  banners: "fashionora/banners",
};

export async function uploadImages(req: Request, res: Response) {
  try {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image.",
      });
    }

    const folderName =
      typeof req.body.folder === "string" ? req.body.folder : "";

    const cloudinaryFolder = allowedFolders[folderName];

    if (!cloudinaryFolder) {
      return res.status(400).json({
        success: false,
        message: "Invalid image folder.",
      });
    }

    const uploadedImages = await Promise.all(
      files.map(
        (file) =>
          new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              {
                folder: cloudinaryFolder,
                resource_type: "image",
              },
              (error, result) => {
                if (error) {
                  reject(error);
                } else if (result) {
                  resolve({
                    url: result.secure_url,
                    publicId: result.public_id,
                    width: result.width,
                    height: result.height,
                    format: result.format,
                    bytes: result.bytes,
                  });
                } else {
                  reject(new Error("Image upload failed."));
                }
              }
            );

            Readable.from(file.buffer).pipe(stream);
          })
      )
    );

    return res.status(201).json({
      success: true,
      message: "Images uploaded successfully.",
      images: uploadedImages,
    });
  } catch (error) {
    console.error("Cloudinary image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to upload images.",
    });
  }
}
