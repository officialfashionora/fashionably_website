
"use client";

import { useEffect, useState } from "react";

export type UploadedImage = {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
};

type ImageUploaderProps = {
  folder: "products" | "articles" | "web-stories" | "brands" | "banners";
  onUpload: (images: UploadedImage[]) => void;
  multiple?: boolean;
  maxFiles?: number;
  onLoadingChange?: (loading: boolean) => void;
};

export default function ImageUploader({
  folder,
  onUpload,
  multiple = true,
  maxFiles = 10,
  onLoadingChange,
}: ImageUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files || []);

    setError("");
    setSuccess("");

    if (selectedFiles.length > maxFiles) {
      setError(`You can upload a maximum of ${maxFiles} images at a time.`);
      event.target.value = "";
      return;
    }

    setFiles(selectedFiles);
  }

  function removeImage(index: number) {
    setFiles((current) => current.filter((_, i) => i !== index));
  }

  async function handleUpload() {
    if (files.length === 0) {
      setError("Please select at least one image.");
      return;
    }

    setLoading(true);
    onLoadingChange?.(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("folder", folder);

      files.forEach((file) => {
        formData.append("images", file);
      });

      const response = await fetch(
        "/api/platform-admin/images",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Image upload failed.");
      }

      onUpload(data.images);
      setFiles([]);
      setSuccess("Images uploaded successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload images."
      );
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  }

  return (
    <div className="w-full space-y-4">
      <div>
        <label className="mb-2 block text-sm font-medium">
          Upload Images
        </label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          multiple={multiple}
          onChange={handleFileChange}
          disabled={loading}
          className="block w-full rounded-lg border border-gray-300 p-3 text-sm"
        />

        <p className="mt-2 text-xs text-gray-500">
          JPG, PNG, WEBP, AVIF or GIF. Maximum 10 MB per image.
        </p>
      </div>

      {previews.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {previews.map((preview, index) => (
            <div key={preview} className="relative">
              <img
                src={preview}
                alt={`Selected image ${index + 1}`}
                className="h-32 w-full rounded-lg border object-cover"
              />

              <button
                type="button"
                onClick={() => removeImage(index)}
                disabled={loading}
                className="absolute right-2 top-2 rounded-full bg-black px-2 py-1 text-xs text-white"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {success && (
        <p className="text-sm text-green-600">{success}</p>
      )}

      <button
        type="button"
        onClick={handleUpload}
        disabled={loading || files.length === 0}
        className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload Images"}
      </button>
    </div>
  );
}
