"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ImageUploader, {
  type UploadedImage,
} from "@/components/ui/ImageUploader";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import { categories as siteCategories } from "@/data/categories";

type ProductStatus = "draft" | "published" | "inactive";
type ProductSource = "fashionora_owned" | "partner_brand";
type CommissionType = "percentage" | "fixed";

type ProductImage = {
  url: string;
  publicId: string;
};

type Business = {
  _id: string;
  name: string;
  businessType: "company" | "brand" | "shop" | "boutique";
  status: "active" | "inactive";
  address?: {
    city?: string;
  };
};

type Product = {
  _id: string;
  productType: "external_affiliate" | "fashionora";
  sourceType?: ProductSource;
  partnerBusiness?: string;
  name: string;
  description: string;
  brand?: string;
  category: string;
  images: string[];
  imagePublicIds?: string[];
  price: number;
  originalPrice?: number;
  currency?: string;
  stockQuantity?: number;
  status: ProductStatus;
  influencerEligible: boolean;
  influencerCommission?: {
    commissionType: CommissionType;
    commissionValue: number;
  } | null;
};

type ProductForm = {
  name: string;
  description: string;
  brand: string;
  category: string;
  sourceType: ProductSource;
  partnerBusiness: string;
  images: ProductImage[];
  price: string;
  originalPrice: string;
  currency: string;
  stockQuantity: string;
  status: ProductStatus;
  influencerEligible: boolean;
  commissionType: CommissionType;
  commissionValue: string;
};

type ApiResponse = {
  success?: boolean;
  message?: string;
  product?: Product;
  businesses?: Business[];
  imageCleanup?: {
    failedPublicIds?: string[];
  };
};

type LeaveIntent =
  | { kind: "cancel" }
  | { kind: "route"; destination: string }
  | { kind: "back" };

type CleanupResult = {
  failedPublicIds: string[];
  message?: string;
};

const cleanupNoticeKey = "fashionoraProductCleanupNotice";

const emptyForm: ProductForm = {
  name: "",
  description: "",
  brand: "",
  category: "",
  sourceType: "fashionora_owned",
  partnerBusiness: "",
  images: [],
  price: "",
  originalPrice: "",
  currency: "INR",
  stockQuantity: "",
  status: "draft",
  influencerEligible: false,
  commissionType: "percentage",
  commissionValue: "",
};

const inputClass =
  "mt-2 w-full border border-gray-300 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-black";

export default function FashionoraProductForm({
  productId,
}: {
  productId?: string;
}) {
  const router = useRouter();
  const editing = Boolean(productId);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [originalForm, setOriginalForm] = useState<ProductForm>(emptyForm);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [pendingUploadIds, setPendingUploadIds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cleanupRetryIds, setCleanupRetryIds] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState("");
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [leaveIntent, setLeaveIntent] = useState<LeaveIntent | null>(null);
  const [saveCommitted, setSaveCommitted] = useState(false);
  const temporaryUploadIds = useRef<string[]>([]);
  const pendingDiscardIntent = useRef<LeaveIntent | null>(null);
  const savingRef = useRef(false);
  const uploadingRef = useRef(false);
  const saveCommittedRef = useRef(false);
  const cleanupPendingRef = useRef(false);
  const historyGuardActive = useRef(false);
  const allowNextPop = useRef(false);
  const allowNavigation = useRef(false);

  const hasUnsavedChanges =
    JSON.stringify(form) !== JSON.stringify(originalForm) ||
    pendingUploadIds.length > 0 ||
    cleanupRetryIds.length > 0 ||
    uploadingImages;

  useEffect(() => {
    let active = true;

    async function fetchFormData() {
      try {
        const businessResponse = await fetch("/api/platform-admin/businesses", {
          cache: "no-store",
        });
        const businessData: ApiResponse = await businessResponse.json();

        if (!active) return;
        setError("");
        if (!businessResponse.ok || businessData.success === false) {
          throw new Error(businessData.message || "Unable to load businesses.");
        }
        setBusinesses(businessData.businesses || []);

        if (!productId) return;

        const productResponse = await fetch(
          `/api/platform-admin/products/${productId}`,
          { cache: "no-store" }
        );
        const productData: ApiResponse = await productResponse.json();

        if (!active) return;
        if (!productResponse.ok || !productData.product) {
          throw new Error(productData.message || "Unable to load product.");
        }

        const product = productData.product;
        if (product.productType !== "fashionora") {
          throw new Error("This product is not a Fashionora-owned or partner product.");
        }

        const loadedForm: ProductForm = {
          name: product.name,
          description: product.description,
          brand: product.brand || "",
          category: product.category,
          sourceType: product.sourceType || "fashionora_owned",
          partnerBusiness: product.partnerBusiness || "",
          images: (product.images || []).map((url, index) => ({
            url,
            publicId: product.imagePublicIds?.[index] || "",
          })),
          price: String(product.price),
          originalPrice:
            product.originalPrice === undefined
              ? ""
              : String(product.originalPrice),
          currency: product.currency || "INR",
          stockQuantity:
            product.stockQuantity === undefined
              ? ""
              : String(product.stockQuantity),
          status: product.status,
          influencerEligible: product.influencerEligible || false,
          commissionType:
            product.influencerCommission?.commissionType || "percentage",
          commissionValue:
            product.influencerCommission?.commissionValue == null
              ? ""
              : String(product.influencerCommission.commissionValue),
        };
        setForm(loadedForm);
        setOriginalForm(loadedForm);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load product data."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchFormData();
    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const currentUrl = window.location.href;
    const guardState = { fashionoraProductFormGuard: true };
    window.history.pushState(guardState, "", currentUrl);
    historyGuardActive.current = true;

    const handlePopState = () => {
      if (allowNextPop.current) {
        allowNextPop.current = false;
        return;
      }

      if (!historyGuardActive.current) return;

      window.history.pushState(guardState, "", currentUrl);
      if (savingRef.current || uploadingRef.current) {
        setNotice(
          savingRef.current
            ? "Please wait for the product save to finish before leaving."
            : "Please wait for the image upload to finish before leaving."
        );
        return;
      }

      if (saveCommittedRef.current && cleanupPendingRef.current) {
        setNotice("Image cleanup is still pending. Retry cleanup before leaving.");
        return;
      }

      setLeaveIntent({ kind: "back" });
      setConfirmDiscard(true);
    };

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", handleBeforeUnload);

      if (historyGuardActive.current && !allowNavigation.current) {
        historyGuardActive.current = false;
        window.history.back();
        allowNextPop.current = false;
      }
    };
  }, [hasUnsavedChanges]);

  function markFormChanged() {
    if (!saveCommittedRef.current || cleanupPendingRef.current) return;
    saveCommittedRef.current = false;
    setSaveCommitted(false);
  }

  function updateField<K extends keyof ProductForm>(
    field: K,
    value: ProductForm[K]
  ) {
    markFormChanged();
    setForm((current) => ({ ...current, [field]: value }));
  }

  function addUploadedImages(uploadedImages: UploadedImage[]) {
    markFormChanged();
    setUploadError("");
    const uploadedPublicIds = uploadedImages
      .map((image) => image.publicId)
      .filter((publicId) => publicId.startsWith("fashionora/products/"));
    temporaryUploadIds.current = [
      ...new Set([...temporaryUploadIds.current, ...uploadedPublicIds]),
    ];
    setPendingUploadIds(temporaryUploadIds.current);
    setForm((current) => ({
      ...current,
      images: [
        ...current.images,
        ...uploadedImages.map((image) => ({
          url: image.url,
          publicId: image.publicId,
        })),
      ],
    }));
  }

  async function cleanupUploadedImages(
    publicIds: string[]
  ): Promise<CleanupResult> {
    const uniqueIds = [...new Set(publicIds)];
    if (uniqueIds.length === 0) return { failedPublicIds: [] };

    try {
      const response = await fetch("/api/platform-admin/images", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicIds: uniqueIds }),
      });
      const data: {
        success?: boolean;
        message?: string;
        cleanup?: { failedPublicIds?: string[] };
      } = await response.json();

      const failedPublicIds = data.cleanup?.failedPublicIds || [];
      if (!response.ok || !data.success) {
        return {
          failedPublicIds:
            failedPublicIds.length > 0 ? failedPublicIds : uniqueIds,
          message: data.message || "Unable to clean up uploaded images.",
        };
      }

      return { failedPublicIds };
    } catch (err) {
      return {
        failedPublicIds: uniqueIds,
        message:
          err instanceof Error
            ? err.message
            : "Unable to clean up uploaded images.",
      };
    }
  }

  function storeCleanupNotice(message: string, publicIds: string[]): boolean {
    try {
      window.sessionStorage.setItem(
        cleanupNoticeKey,
        JSON.stringify({ message, publicIds: [...new Set(publicIds)] })
      );
      return true;
    } catch {
      return false;
    }
  }

  function resetFormToOriginal() {
    const resetValue: ProductForm = {
      ...(editing ? originalForm : emptyForm),
      images: editing ? [...originalForm.images] : [],
    };
    setForm(resetValue);
    setOriginalForm(resetValue);
    temporaryUploadIds.current = [];
    saveCommittedRef.current = false;
    cleanupPendingRef.current = false;
    setCleanupRetryIds([]);
    setPendingUploadIds([]);
    setError("");
    setNotice("");
  }

  function finishDiscard(intent: LeaveIntent) {
    resetFormToOriginal();
    setConfirmDiscard(false);
    setLeaveIntent(null);
    allowNavigation.current = true;

    if (intent.kind === "back") {
      historyGuardActive.current = false;
      allowNextPop.current = true;
      if (window.history.length > 2) {
        window.history.go(-2);
      } else {
        router.push("/platform-admin/products/fashionora");
      }
      return;
    }

    const destination =
      intent.kind === "route"
        ? intent.destination
        : "/platform-admin/products/fashionora";
    router.push(destination);
  }

  async function discardChanges() {
    if (!leaveIntent || discarding) return;

    const intent = leaveIntent;
    setDiscarding(true);
    const cleanup = await cleanupUploadedImages(temporaryUploadIds.current);
    if (cleanup.failedPublicIds.length > 0) {
      pendingDiscardIntent.current = intent;
      cleanupPendingRef.current = true;
      setCleanupRetryIds(cleanup.failedPublicIds);
      setNotice(
        `Your changes are still on this page because temporary image cleanup failed. ${cleanup.message || "Retry cleanup, then discard again."}`
      );
      setConfirmDiscard(false);
      setDiscarding(false);
      return;
    }

    pendingDiscardIntent.current = null;
    setDiscarding(false);
    finishDiscard(intent);
  }

  function requestLeave(intent: LeaveIntent) {
    if (!hasUnsavedChanges) {
      allowNavigation.current = true;
      if (intent.kind === "back") {
        historyGuardActive.current = false;
        allowNextPop.current = true;
        if (window.history.length > 2) {
          window.history.go(-2);
        } else {
          router.push("/platform-admin/products/fashionora");
        }
      } else {
        router.push(
          intent.kind === "route"
            ? intent.destination
            : "/platform-admin/products/fashionora"
        );
      }
      return;
    }

    if (saving || uploadingImages) {
      setNotice(
        saving
          ? "Please wait for the product save to finish before leaving."
          : "Please wait for the image upload to finish before leaving."
      );
      return;
    }

    if (saveCommitted && cleanupPendingRef.current) {
      setNotice("Image cleanup is still pending. Retry cleanup before leaving.");
      return;
    }

    setLeaveIntent(intent);
    setConfirmDiscard(true);
  }

  function handleLinkNavigation(
    event: MouseEvent<HTMLAnchorElement>,
    destination: string
  ) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (!hasUnsavedChanges) {
      allowNavigation.current = true;
      return;
    }

    event.preventDefault();
    requestLeave({ kind: "route", destination });
  }

  function removeImage(index: number) {
    markFormChanged();
    setForm((current) => ({
      ...current,
      images: current.images.filter((_, imageIndex) => imageIndex !== index),
    }));
  }

  function validateForm(status: ProductStatus): string | null {
    if (!form.name.trim() || !form.description.trim() || !form.category) {
      return "Product name, description, and category are required.";
    }
    if (form.name.trim().length > 200 || form.category.length > 100) {
      return "Product name or category exceeds the allowed length.";
    }
    if (form.description.trim().length > 5000) {
      return "Description cannot exceed 5000 characters.";
    }
    if (form.brand.trim().length > 120) {
      return "Brand cannot exceed 120 characters.";
    }
    if (
      form.sourceType === "partner_brand" &&
      !businesses.some((business) => business._id === form.partnerBusiness)
    ) {
      return "Select an existing partner business.";
    }
    if (form.images.length === 0 || form.images.length > 12) {
      return "Add between 1 and 12 product images.";
    }

    const price = Number(form.price);
    const originalPrice = form.originalPrice.trim()
      ? Number(form.originalPrice)
      : undefined;
    if (!form.price.trim() || !Number.isFinite(price) || price < 0) {
      return "Enter a valid non-negative selling price.";
    }
    if (
      originalPrice !== undefined &&
      (!Number.isFinite(originalPrice) || originalPrice < 0)
    ) {
      return "Enter a valid non-negative original price.";
    }
    if (originalPrice !== undefined && originalPrice < price) {
      return "Original price should not be lower than selling price.";
    }

    if (form.stockQuantity.trim()) {
      const stockQuantity = Number(form.stockQuantity);
      if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
        return "Stock quantity must be a non-negative whole number.";
      }
    }

    if (form.influencerEligible) {
      const commissionValue = Number(form.commissionValue);
      if (!form.commissionValue.trim() || !Number.isFinite(commissionValue) || commissionValue <= 0) {
        return "Enter a commission value greater than zero.";
      }
      if (form.commissionType === "percentage" && commissionValue > 100) {
        return "Percentage commission cannot exceed 100%.";
      }
    }

    if (!["draft", "published", "inactive"].includes(status)) {
      return "Choose a valid product status.";
    }

    return null;
  }

  async function saveProduct(status: ProductStatus) {
    if (saving || saveCommitted) return;

    const validationError = validateForm(status);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    savingRef.current = true;
    setError("");
    setNotice("");

    const payload = {
      productType: "fashionora",
      name: form.name.trim(),
      description: form.description.trim(),
      brand: form.brand.trim() || null,
      category: form.category,
      sourceType: form.sourceType,
      partnerBusiness:
        form.sourceType === "partner_brand" ? form.partnerBusiness : null,
      images: form.images.map((image) => image.url),
      imagePublicIds: form.images.map((image) => image.publicId),
      price: Number(form.price),
      ...(form.originalPrice.trim()
        ? { originalPrice: Number(form.originalPrice) }
        : { originalPrice: null }),
      currency: form.currency || "INR",
      ...(form.stockQuantity.trim()
        ? { stockQuantity: Number(form.stockQuantity) }
        : { stockQuantity: null }),
      status,
      influencerEligible: form.influencerEligible,
      influencerCommission: form.influencerEligible
        ? {
            commissionType: form.commissionType,
            commissionValue: Number(form.commissionValue),
          }
        : null,
    };

    try {
      const response = await fetch(
        productId
          ? `/api/platform-admin/products/${productId}`
          : "/api/platform-admin/products",
        {
          method: productId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save product.");
      }

      setSaveCommitted(true);
      saveCommittedRef.current = true;
      setOriginalForm({
        ...form,
        images: [...form.images],
      });
      const retainedImageIds = new Set(
        form.images
          .map((image) => image.publicId)
          .filter((publicId) => publicId.length > 0)
      );
      const unusedUploads = temporaryUploadIds.current.filter(
        (publicId) => !retainedImageIds.has(publicId)
      );
      const tempCleanup = await cleanupUploadedImages(unusedUploads);
      const failedPublicIds = [
        ...new Set([
          ...(data.imageCleanup?.failedPublicIds || []),
          ...tempCleanup.failedPublicIds,
        ]),
      ];

      temporaryUploadIds.current = tempCleanup.failedPublicIds;
      setPendingUploadIds(tempCleanup.failedPublicIds);

      if (failedPublicIds.length > 0) {
        const message =
          data.message ||
          tempCleanup.message ||
          "Product saved, but some unused images could not be removed from Cloudinary.";
        if (storeCleanupNotice(message, failedPublicIds)) {
          allowNavigation.current = true;
          historyGuardActive.current = false;
          router.replace("/platform-admin/products/fashionora");
          router.refresh();
          return;
        }

        cleanupPendingRef.current = true;
        setNotice(
          `${message} The product was saved, but cleanup could not be queued for retry.`
        );
        setCleanupRetryIds(failedPublicIds);
        return;
      }

      temporaryUploadIds.current = [];
      setPendingUploadIds([]);
      allowNavigation.current = true;
      historyGuardActive.current = false;
      router.replace("/platform-admin/products/fashionora");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save product.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function retryImageCleanup() {
    const cleanup = await cleanupUploadedImages(cleanupRetryIds);
    cleanupPendingRef.current = cleanup.failedPublicIds.length > 0;
    setCleanupRetryIds(cleanup.failedPublicIds);
    temporaryUploadIds.current = temporaryUploadIds.current.filter(
      (publicId) => cleanupRetryIds.includes(publicId)
        ? cleanup.failedPublicIds.includes(publicId)
        : true
    );
    setPendingUploadIds(temporaryUploadIds.current);

    if (cleanup.failedPublicIds.length > 0) {
      setNotice(
        cleanup.message || "Some images still could not be removed. Retry cleanup."
      );
      return;
    }

    const discardIntent = pendingDiscardIntent.current;
    pendingDiscardIntent.current = null;
    if (discardIntent) {
      finishDiscard(discardIntent);
      return;
    }

    setNotice("Image cleanup completed.");
    if (saveCommitted) {
      allowNavigation.current = true;
      historyGuardActive.current = false;
      router.replace("/platform-admin/products/fashionora");
      router.refresh();
    }
  }

  const remainingImageSlots = 12 - form.images.length;

  if (loading) {
    return (
      <main className="min-h-screen bg-white px-5 py-10 text-center text-sm text-gray-500">
        Loading product...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f7] px-4 py-8 text-black sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/platform-admin"
            onClick={(event) =>
              handleLinkNavigation(event, "/platform-admin")
            }
            className="text-gray-500 hover:text-black"
          >
            Platform Admin
          </Link>
          <span className="text-gray-300">/</span>
          <Link
            href="/platform-admin/products"
            onClick={(event) =>
              handleLinkNavigation(event, "/platform-admin/products")
            }
            className="text-gray-500 hover:text-black"
          >
            Product Management
          </Link>
          <span className="text-gray-300">/</span>
          <Link
            href="/platform-admin/products/fashionora"
            onClick={(event) =>
              handleLinkNavigation(
                event,
                "/platform-admin/products/fashionora"
              )
            }
            className="text-gray-500 hover:text-black"
          >
            Fashionora Products
          </Link>
          <span className="text-gray-300">/</span>
          <span>{editing ? "Edit Product" : "Add Product"}</span>
        </div>

        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
              Owned & Partner Catalogue
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              {editing ? "Edit Product" : "Add Fashionora Product"}
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              {editing
                ? "Update product details, images, status, or promotion settings."
                : "Add a Fashionora-owned product or link a product to an existing partner business."}
            </p>
          </div>
          <span className="w-fit border border-gray-300 bg-white px-3 py-1.5 text-xs uppercase tracking-wider text-gray-600">
            Fashionora Products
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mt-6 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <p>{notice}</p>
            {cleanupRetryIds.length > 0 && (
              <button
                type="button"
                onClick={() => void retryImageCleanup()}
                className="mt-2 font-semibold underline underline-offset-2"
              >
                Retry image cleanup
              </button>
            )}
          </div>
        )}

        <div className="mt-7 space-y-6">
          <section className="border border-gray-200 bg-white p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Product information</h2>
              <p className="mt-1 text-sm text-gray-500">
                Enter the product details shown in the Fashionora catalogue.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Product name" required>
                <input
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  maxLength={200}
                  className={inputClass}
                  placeholder="Product name"
                />
              </Field>
              <Field label="Brand">
                <input
                  value={form.brand}
                  onChange={(event) => updateField("brand", event.target.value)}
                  maxLength={120}
                  className={inputClass}
                  placeholder="Brand name (optional)"
                />
              </Field>
              <Field label="Category" required>
                <select
                  value={form.category}
                  onChange={(event) => updateField("category", event.target.value)}
                  className={inputClass}
                >
                  <option value="" disabled>
                    Select a Fashionora category
                  </option>
                  {form.category && !siteCategories.includes(form.category) && (
                    <option value={form.category}>
                      {form.category} (existing)
                    </option>
                  )}
                  {siteCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Product source" required>
                <select
                  value={form.sourceType}
                  onChange={(event) => {
                    const sourceType = event.target.value as ProductSource;
                    updateField("sourceType", sourceType);
                    if (sourceType === "fashionora_owned") {
                      updateField("partnerBusiness", "");
                    }
                  }}
                  className={inputClass}
                >
                  <option value="fashionora_owned">Fashionora-owned</option>
                  <option value="partner_brand">Partner business</option>
                </select>
              </Field>
              {form.sourceType === "partner_brand" && (
                <Field label="Partner business" required>
                  <select
                    value={form.partnerBusiness}
                    onChange={(event) =>
                      updateField("partnerBusiness", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="" disabled>
                      Select an existing business
                    </option>
                    {businesses.map((business) => (
                      <option key={business._id} value={business._id}>
                        {business.name} · {business.businessType}
                        {business.status === "inactive" ? " · Inactive" : ""}
                      </option>
                    ))}
                  </select>
                  {businesses.length === 0 && (
                    <p className="mt-2 text-xs text-amber-700">
                      No businesses are available. Add one in Brands & Shops
                      before creating a partner product.
                    </p>
                  )}
                </Field>
              )}
              <div className="sm:col-span-2">
                <Field label="Description" required>
                  <textarea
                    rows={5}
                    value={form.description}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                    maxLength={5000}
                    className={`${inputClass} resize-y`}
                    placeholder="Describe the product"
                  />
                </Field>
              </div>
            </div>
          </section>

          <section className="border border-gray-200 bg-white p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Product images</h2>
              <p className="mt-1 text-sm text-gray-500">
                Upload up to 12 images through Cloudinary. Select the cover
                image first.
              </p>
            </div>

            {form.images.length > 0 && (
              <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.images.map((image, index) => (
                  <div
                    key={`${image.url}-${index}`}
                    className="relative aspect-square overflow-hidden border border-gray-200 bg-[#f4f4f2]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url}
                      alt={`Product image ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {index === 0 && (
                      <span className="absolute left-2 top-2 bg-white px-2 py-1 text-[10px] uppercase tracking-wider">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-2 top-2 bg-white px-2 py-1 text-xs hover:bg-gray-100"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {uploadError && (
              <p role="alert" className="mb-3 text-sm text-red-600">
                {uploadError}
              </p>
            )}
            {remainingImageSlots > 0 ? (
              <ImageUploader
                folder="products"
                maxFiles={Math.min(10, remainingImageSlots)}
                multiple={remainingImageSlots > 1}
                onUpload={addUploadedImages}
                onLoadingChange={(isLoading) => {
                  uploadingRef.current = isLoading;
                  setUploadingImages(isLoading);
                }}
              />
            ) : (
              <p className="text-sm text-gray-500">
                The maximum of 12 product images has been reached.
              </p>
            )}
          </section>

          <section className="border border-gray-200 bg-white p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Pricing & availability</h2>
              <p className="mt-1 text-sm text-gray-500">
                Fixed influencer commissions use the same currency as this
                product.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={`Selling price (${form.currency})`} required>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => updateField("price", event.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label={`Original price (${form.currency})`}>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.originalPrice}
                  onChange={(event) =>
                    updateField("originalPrice", event.target.value)
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Stock quantity">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.stockQuantity}
                  onChange={(event) =>
                    updateField("stockQuantity", event.target.value)
                  }
                  className={inputClass}
                  placeholder="Optional"
                />
              </Field>
              {editing && (
                <Field label="Product status">
                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateField("status", event.target.value as ProductStatus)
                    }
                    className={inputClass}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </Field>
              )}
            </div>
          </section>

          <section className="border border-gray-200 bg-white p-5 sm:p-7">
            <div className="mb-5">
              <h2 className="text-lg font-semibold">
                Influencer promotion
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Commission settings are saved for future influencer features.
                Clicks are not treated as purchases.
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={form.influencerEligible}
                onChange={(event) =>
                  updateField("influencerEligible", event.target.checked)
                }
                className="mt-1 h-4 w-4 accent-black"
              />
              <span>
                <span className="block text-sm font-medium">
                  Eligible for Influencer Promotion
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Commission configuration is optional when this is disabled.
                </span>
              </span>
            </label>

            {form.influencerEligible && (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Field label="Commission type" required>
                  <select
                    value={form.commissionType}
                    onChange={(event) =>
                      updateField(
                        "commissionType",
                        event.target.value as CommissionType
                      )
                    }
                    className={inputClass}
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed amount</option>
                  </select>
                </Field>
                <Field
                  label={
                    form.commissionType === "percentage"
                      ? "Commission percentage"
                      : `Commission amount (${form.currency})`
                  }
                  required
                >
                  <input
                    type="number"
                    min="0.01"
                    max={form.commissionType === "percentage" ? "100" : undefined}
                    step="0.01"
                    value={form.commissionValue}
                    onChange={(event) =>
                      updateField("commissionValue", event.target.value)
                    }
                    className={inputClass}
                  />
                  {form.commissionType === "percentage" && (
                    <p className="mt-2 text-xs text-gray-500">
                      Must be greater than 0% and no more than 100%.
                    </p>
                  )}
                </Field>
              </div>
            )}
          </section>

          <div className="flex flex-col-reverse justify-between gap-3 border-t border-gray-200 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={() => requestLeave({ kind: "cancel" })}
              disabled={saving || uploadingImages || saveCommitted}
              className="inline-flex items-center justify-center border border-gray-300 px-5 py-3 text-sm text-gray-700 transition hover:border-black hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <div className="flex flex-col gap-3 sm:flex-row">
              {editing ? (
                <button
                  type="button"
                  onClick={() => void saveProduct(form.status)}
                  disabled={saving || uploadingImages || saveCommitted}
                  className="bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void saveProduct("draft")}
                    disabled={saving || uploadingImages || saveCommitted}
                    className="border border-gray-300 bg-white px-6 py-3 text-sm font-medium transition hover:border-black disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save as Draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void saveProduct("published")}
                    disabled={saving || uploadingImages || saveCommitted}
                    className="bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Publish Product"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {confirmDiscard && (
        <ConfirmationDialog
          title="Discard unsaved changes?"
          body="Your product changes and temporary uploads have not been saved. Discarding will remove the temporary images when they are not used by another product."
          confirmLabel={discarding ? "Cleaning images..." : "Discard changes"}
          cancelLabel="Stay on page"
          busy={discarding}
          onConfirm={() => void discardChanges()}
          onClose={() => {
            setConfirmDiscard(false);
            setLeaveIntent(null);
          }}
        />
      )}
    </main>
  );
}

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-gray-800">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
      {children}
    </label>
  );
}
