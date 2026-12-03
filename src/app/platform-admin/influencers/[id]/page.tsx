"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import InfluencerSelect, {
  type InfluencerSelectOption,
} from "@/components/platform-admin/influencers/InfluencerSelect";
import {
  formatPrice,
  getAssignmentProduct,
  getAssignmentProductId,
  getCommissionLabel,
  getInfluencerStatus,
  getInitials,
  productBusinessName,
  requestJson,
  type AssignmentsResult,
  type Influencer,
  type InfluencerProduct,
  type InfluencerResult,
  type ProductsResult,
  type ProductAssignment,
} from "@/components/platform-admin/influencers/types";

const fieldClass =
  "rounded-[10px] border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-stone-500 focus:ring-2 focus:ring-stone-100";

function statusColors(status: string) {
  if (status === "pending") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  if (status === "active") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  return "border-stone-200 bg-stone-50 text-stone-600";
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize ${statusColors(status)}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

function asDate(value?: string) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not recorded"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
}

function businessLabel(product: InfluencerProduct) {
  return (
    productBusinessName(product) ||
    product.brand ||
    (product.sourceType === "partner_brand" ? "Partner Brand" : "Fashionora")
  );
}

export default function InfluencerDetailsPage() {
  const params = useParams<{ id: string }>();
  const influencerId = params.id;
  const [influencer, setInfluencer] = useState<Influencer | null>(null);
  const [assignments, setAssignments] = useState<ProductAssignment[]>([]);
  const [eligibleProducts, setEligibleProducts] = useState<InfluencerProduct[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [eligibleError, setEligibleError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [assignBusy, setAssignBusy] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [eligibleLoading, setEligibleLoading] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [confirmation, setConfirmation] = useState<
    | { kind: "status"; nextStatus: "active" | "inactive" }
    | {
        kind: "unassign";
        assignment: ProductAssignment;
        productName: string;
      }
    | null
  >(null);
  const [confirmationBusy, setConfirmationBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadDetails() {
      try {
        const [profileResult, assignmentResult] = await Promise.all([
          requestJson<InfluencerResult>(
            `/api/platform-admin/influencers/${encodeURIComponent(influencerId)}`,
            { cache: "no-store", signal: controller.signal }
          ),
          requestJson<AssignmentsResult>(
            `/api/platform-admin/influencers/${encodeURIComponent(influencerId)}/products`,
            { cache: "no-store", signal: controller.signal }
          ),
        ]);
        if (!profileResult.influencer) {
          throw new Error("Influencer details were not returned.");
        }
        if (active) {
          setInfluencer(profileResult.influencer);
          setAssignments(assignmentResult.assignments ?? []);
          setLoadError("");
        }
      } catch (error) {
        if (active && !controller.signal.aborted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load influencer details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDetails();
    return () => {
      active = false;
      controller.abort();
    };
  }, [influencerId, reloadKey]);

  const activeProductIds = useMemo(
    () =>
      new Set(
        assignments
          .filter((assignment) => assignment.active)
          .map(getAssignmentProductId)
          .filter(Boolean)
      ),
    [assignments]
  );

  const assignableProducts = useMemo(() => {
    const search = productSearch.trim().toLocaleLowerCase();
    return eligibleProducts.filter((product) => {
      const alreadyAssigned = activeProductIds.has(product._id);
      const matchesSearch =
        !search ||
        product.name.toLocaleLowerCase().includes(search) ||
        (product.brand ?? "").toLocaleLowerCase().includes(search) ||
        product.category.toLocaleLowerCase().includes(search) ||
        productBusinessName(product).toLocaleLowerCase().includes(search);
      return !alreadyAssigned && matchesSearch;
    });
  }, [activeProductIds, eligibleProducts, productSearch]);

  const productOptions = useMemo<InfluencerSelectOption[]>(
    () =>
      assignableProducts.map((product) => ({
        value: product._id,
        label: product.name,
        description: `${businessLabel(product)} · ${formatPrice(
          product.price,
          product.currency || "INR"
        )} · Commission ${getCommissionLabel(product)}`,
        image: product.images[0],
      })),
    [assignableProducts]
  );

  async function openAssignProducts() {
    setAssignOpen(true);
    setEligibleError("");
    setActionError("");
    setSelectedProductId("");
    if (eligibleProducts.length > 0) return;

    setEligibleLoading(true);
    try {
      const result = await requestJson<ProductsResult>(
        "/api/platform-admin/influencers/eligible-products",
        { cache: "no-store" }
      );
      setEligibleProducts(result.products ?? []);
    } catch (error) {
      setEligibleError(
        error instanceof Error
          ? error.message
          : "Unable to load eligible products."
      );
    } finally {
      setEligibleLoading(false);
    }
  }

  async function assignProduct() {
    if (!selectedProductId) return;
    setAssignBusy(true);
    setActionError("");
    try {
      const result = await requestJson<AssignmentsResult>(
        `/api/platform-admin/influencers/${encodeURIComponent(influencerId)}/products`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: selectedProductId }),
        }
      );
      setNotice(result.message || "Product assigned.");
      setSelectedProductId("");
      setAssignOpen(false);
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to assign product."
      );
    } finally {
      setAssignBusy(false);
    }
  }

  async function confirmAction() {
    if (!confirmation) return;
    setConfirmationBusy(true);
    setActionError("");
    try {
      if (confirmation.kind === "status") {
        const result = await requestJson<InfluencerResult>(
          `/api/platform-admin/influencers/${encodeURIComponent(influencerId)}/status`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: confirmation.nextStatus }),
          }
        );
        if (result.influencer) setInfluencer(result.influencer);
        setNotice(
          result.message ||
            (confirmation.nextStatus === "active"
              ? "Influencer approved and activated."
              : "Influencer deactivated.")
        );
      } else {
        const productId = getAssignmentProductId(confirmation.assignment);
        if (!productId) {
          throw new Error("This assignment has no product reference.");
        }
        const result = await requestJson<AssignmentsResult>(
          `/api/platform-admin/influencers/${encodeURIComponent(influencerId)}/products/${encodeURIComponent(productId)}`,
          { method: "DELETE" }
        );
        setNotice(result.message || "Product unassigned.");
        const refreshed = await requestJson<AssignmentsResult>(
          `/api/platform-admin/influencers/${encodeURIComponent(influencerId)}/products`,
          { cache: "no-store" }
        );
        setAssignments(refreshed.assignments ?? []);
      }
      setConfirmation(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to complete this action."
      );
      setConfirmation(null);
    } finally {
      setConfirmationBusy(false);
    }
  }

  const status = influencer ? getInfluencerStatus(influencer) : "";
  const assignedProductCount = assignments.filter(
    (assignment) => assignment.active
  ).length;
  const isPending = status === "pending";
  const statusAction =
    status === "active" ? "deactivate" : isPending ? "approve" : "activate";

  return (
    <main className="min-h-screen bg-[#fafaf9] px-4 py-8 text-stone-950 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1180px]">
        <nav className="mb-7 flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <Link
            href="/platform-admin/influencers"
            className="inline-flex items-center gap-2 transition hover:text-stone-900"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
            >
              <path
                d="M12.5 4.5 7 10l5.5 5.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to Influencers
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-stone-800">Influencer Details</span>
        </nav>

        {notice || actionError ? (
          <div
            role={actionError ? "alert" : "status"}
            className={`mb-5 flex items-start justify-between gap-4 rounded-[10px] border px-4 py-3 text-sm ${
              actionError
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            <span>{actionError || notice}</span>
            <button
              type="button"
              onClick={() => {
                setActionError("");
                setNotice("");
              }}
              aria-label="Dismiss message"
              className="shrink-0 opacity-60 transition hover:opacity-100"
            >
              ×
            </button>
          </div>
        ) : null}

        {loading ? (
          <div
            className="rounded-[14px] border border-stone-200 bg-white px-6 py-20 text-center text-sm text-stone-500"
            aria-busy="true"
          >
            Loading influencer details…
          </div>
        ) : loadError || !influencer ? (
          <section className="rounded-[14px] border border-stone-200 bg-white p-6 sm:p-8">
            <h1 className="font-display text-2xl">Influencer unavailable</h1>
            <p role="alert" className="mt-2 text-sm text-stone-500">
              {loadError || "This influencer could not be found."}
            </p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setReloadKey((key) => key + 1);
              }}
              className="mt-5 rounded-[9px] border border-stone-200 px-4 py-2.5 text-sm font-medium transition hover:bg-stone-50"
            >
              Retry
            </button>
          </section>
        ) : (
          <>
            <header className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              <div className="h-1.5 bg-stone-900" />

              <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-center gap-5">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-stone-100 font-display text-3xl text-stone-700 ring-1 ring-stone-200">
                    {getInitials(influencer.name) || "—"}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h1 className="font-display text-3xl tracking-tight text-stone-950 sm:text-4xl">
                        {influencer.name}
                      </h1>
                      <StatusBadge status={status} />
                    </div>

                    <a
                      href={`mailto:${influencer.email}`}
                      className="mt-2 block break-all text-sm text-stone-500 transition hover:text-stone-900"
                    >
                      {influencer.email}
                    </a>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-stone-500">
                      <span>Joined {asDate(influencer.createdAt)}</span>
                      <span className="text-stone-300">•</span>
                      <span>
                        {influencer.socialMedia?.length || 0} social profiles
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/platform-admin/influencers"
                    className="rounded-xl border border-stone-200 px-4 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
                  >
                    Back to list
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      setConfirmation({
                        kind: "status",
                        nextStatus: status === "active" ? "inactive" : "active",
                      })
                    }
                    className={`rounded-xl px-5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-300 ${
                      statusAction === "approve"
                        ? "bg-stone-950 text-white hover:bg-stone-700"
                        : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    {statusAction === "approve"
                      ? "Approve application"
                      : statusAction === "deactivate"
                        ? "Deactivate account"
                        : "Activate account"}
                  </button>
                </div>
              </div>
            </header>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-stone-500">Assigned products</p>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-950">
                  {assignedProductCount}
                </p>
                <p className="mt-1 text-xs text-stone-400">Active assignments</p>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-stone-500">Social profiles</p>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-950">
                  {influencer.socialMedia?.length || 0}
                </p>
                <p className="mt-1 text-xs text-stone-400">Connected platforms</p>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-stone-500">Account status</p>
                <div className="mt-4">
                  <StatusBadge status={status} />
                </div>
                <p className="mt-2 text-xs text-stone-400">Current approval status</p>
              </div>
            </div>

            <section className="mt-6 space-y-6">
              {/* PERSONAL INFORMATION */}
              <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                <div className="border-b border-stone-100 px-6 py-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                    Influencer Profile
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold">
                    Personal Information
                  </h2>
                  <p className="mt-1 text-sm text-stone-500">
                    Details provided during registration
                  </p>
                </div>

                <div className="grid gap-8 p-6 md:grid-cols-2">
                  <div className="space-y-5">
                    <InfoRow label="Full Name" value={influencer.name} />
                    <InfoRow
                      label="Email Address"
                      value={influencer.email}
                      href={`mailto:${influencer.email}`}
                    />
                    {influencer.phone && (
                      <InfoRow
                        label="Phone Number"
                        value={influencer.phone}
                        href={`tel:${influencer.phone}`}
                      />
                    )}
                    <InfoRow
                      label="Registration Date"
                      value={asDate(influencer.createdAt)}
                    />
                  </div>

                  <div className="border-t border-stone-100 pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                    <h3 className="mb-4 text-sm font-semibold text-stone-800">
                      Social Media Profiles
                    </h3>

                    {influencer.socialMedia?.length ? (
                      <div className="space-y-4">
                        {influencer.socialMedia.map((profile, index) => (
                          <div
                            key={`${profile.platform}-${profile.url}-${index}`}
                            className="flex flex-wrap items-center justify-between gap-3"
                          >
                            <span className="text-sm text-stone-500">
                              {profile.platform}
                            </span>
                            <a
                              href={profile.url}
                              target="_blank"
                              rel="noreferrer"
                              className="max-w-[65%] truncate text-sm font-medium text-stone-800 underline decoration-stone-300 underline-offset-4 transition hover:text-stone-500"
                            >
                              {profile.url}
                            </a>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-xl bg-stone-50 px-4 py-5 text-sm text-stone-400">
                        No social media profiles provided.
                      </p>
                    )}
                  </div>
                </div>
              </article>

              {/* ASSIGNED PRODUCTS */}
              <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b border-stone-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                      Influencer Work
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold">
                      Assigned Products
                    </h2>
                    <p className="mt-1 text-sm text-stone-500">
                      Products currently assigned to this influencer
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void openAssignProducts()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400"
                  >
                    <span className="text-lg leading-none">+</span>
                    Assign Products
                  </button>
                </div>

                {assignments.filter((assignment) => assignment.active).length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-stone-100 text-2xl text-stone-500">
                      +
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-stone-800">
                      No products assigned yet
                    </h3>
                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-500">
                      Assign products to this influencer to start their promotion work.
                    </p>
                    <button
                      type="button"
                      onClick={() => void openAssignProducts()}
                      className="mt-5 rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-medium transition hover:bg-stone-50"
                    >
                      Assign first product
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {assignments.map((assignment) => (
                      <AssignmentItem
                        key={assignment._id}
                        assignment={assignment}
                        onRemove={() => {
                          const product = getAssignmentProduct(assignment);
                          setConfirmation({
                            kind: "unassign",
                            assignment,
                            productName: product?.name || "this product",
                          });
                        }}
                      />
                    ))}
                  </div>
                )}

                <div className="border-t border-stone-100 bg-stone-50/60 px-6 py-3">
                  <p className="text-xs text-stone-500">
                    {assignedProductCount} active{" "}
                    {assignedProductCount === 1 ? "product assignment" : "product assignments"}
                  </p>
                </div>
              </section>
            </section>
          </>
        )}
      </div>

      {assignOpen ? (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-stone-950/30 p-0 backdrop-blur-[1px] sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !assignBusy) {
              setAssignOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-products-title"
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[16px] border border-stone-200 bg-white p-5 shadow-[0_20px_70px_rgba(0,0,0,0.14)] sm:rounded-[14px] sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                  Product assignments
                </p>
                <h2
                  id="assign-products-title"
                  className="mt-1.5 font-display text-2xl"
                >
                  Assign a product
                </h2>
                <p className="mt-1 text-xs leading-5 text-stone-500">
                  Select a published, eligible Fashionora-owned or Partner
                  Brand product.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignOpen(false)}
                disabled={assignBusy}
                aria-label="Close assign products dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-stone-400 transition hover:bg-stone-100 hover:text-stone-800 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <label className="mt-5 block">
              <span className="sr-only">Search eligible products</span>
              <input
                type="search"
                value={productSearch}
                onChange={(event) => setProductSearch(event.target.value)}
                placeholder="Search products, brand or category"
                className={`${fieldClass} w-full`}
              />
            </label>

            {eligibleError ? (
              <div
                role="alert"
                className="mt-4 rounded-[10px] border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                <p>{eligibleError}</p>
                <button
                  type="button"
                  onClick={() => void openAssignProducts()}
                  className="mt-2 text-xs font-medium underline underline-offset-4"
                >
                  Retry
                </button>
              </div>
            ) : null}

            <div className="mt-4 rounded-[10px] border border-stone-200 p-3.5">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                Eligible products
              </p>
              {eligibleLoading ? (
                <p className="py-6 text-center text-sm text-stone-500">
                  Loading eligible products…
                </p>
              ) : (
                <InfluencerSelect
                  label="Eligible product"
                  value={selectedProductId}
                  options={productOptions}
                  placeholder={
                    assignableProducts.length
                      ? "Select a product"
                      : "No eligible products available"
                  }
                  onChange={setSelectedProductId}
                  disabled={assignableProducts.length === 0}
                  className="w-full"
                />
              )}
              {!eligibleLoading &&
              eligibleProducts.length > 0 &&
              assignableProducts.length === 0 ? (
                <p className="mt-3 text-xs text-stone-500">
                  All eligible products are already assigned, or no products
                  match your search.
                </p>
              ) : null}
            </div>

            {selectedProductId ? (
              <SelectedProduct
                product={assignableProducts.find(
                  (product) => product._id === selectedProductId
                )}
              />
            ) : null}

            {actionError ? (
              <p
                role="alert"
                className="mt-4 rounded-[10px] border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                {actionError}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-stone-100 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setAssignOpen(false)}
                disabled={assignBusy}
                className="rounded-[9px] border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void assignProduct()}
                disabled={!selectedProductId || assignBusy}
                className="rounded-[9px] bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {assignBusy ? "Assigning…" : "Assign product"}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {confirmation ? (
        <ConfirmationDialog
          title={
            confirmation.kind === "unassign"
              ? "Remove product assignment?"
              : confirmation.nextStatus === "active"
                ? status === "pending"
                  ? "Approve influencer application?"
                  : "Activate influencer?"
                : "Deactivate influencer?"
          }
          body={
            confirmation.kind === "unassign"
              ? `Remove ${confirmation.productName} from this influencer's active assignments? The existing record will remain inactive.`
              : confirmation.nextStatus === "active"
                ? `Allow ${influencer?.name ?? "this influencer"} to access their dashboard?`
                : `Disable dashboard access for ${influencer?.name ?? "this influencer"}?`
          }
          confirmLabel={
            confirmationBusy
              ? "Saving…"
              : confirmation.kind === "unassign"
                ? "Remove assignment"
                : confirmation.nextStatus === "active"
                  ? status === "pending"
                    ? "Approve"
                    : "Activate"
                  : "Deactivate"
          }
          cancelLabel="Cancel"
          busy={confirmationBusy}
          onConfirm={() => void confirmAction()}
          onClose={() => {
            if (!confirmationBusy) setConfirmation(null);
          }}
        />
      ) : null}
    </main>
  );
}

function SocialIndicators({ influencer }: { influencer: Influencer }) {
  const platforms = influencer.socialMedia ?? [];
  if (platforms.length === 0) return null;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {platforms.map((profile, index) => (
        <span
          key={`${profile.platform}-${index}`}
          className="rounded-full border border-stone-200 px-2 py-0.5 text-[10px] text-stone-500"
        >
          {profile.platform}
        </span>
      ))}
    </span>
  );
}

function InfoRow({
  label,
  value,
  href,
}: {
  label: string;
  value: ReactNode;
  href?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <dt className="shrink-0 text-xs text-stone-500">{label}</dt>
      <dd className="break-all text-sm text-stone-800">
        {href && typeof value === "string" ? (
          <a href={href} className="transition hover:text-stone-500">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

function AssignmentItem({
  assignment,
  onRemove,
}: {
  assignment: ProductAssignment;
  onRemove: () => void;
}) {
  const product = getAssignmentProduct(assignment);
  const name = product?.name || "Product unavailable";
  const currency = product?.currency || "INR";

  const commissionType =
    product?.influencerCommission?.commissionType === "percentage"
      ? "Percentage"
      : product?.influencerCommission?.commissionType === "fixed"
        ? "Fixed Amount"
        : "Not configured";

  return (
    <article className="p-5 transition hover:bg-stone-50/50 sm:p-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 gap-4">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100">
            {product?.images?.[0] ? (
              <Image
                src={product.images[0]}
                alt={name}
                fill
                unoptimized
                sizes="96px"
                className="object-cover"
              />
            ) : (
              <span className="flex h-full items-center justify-center text-xs text-stone-400">
                No image
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-stone-900">
                {name}
              </h3>
              <StatusBadge status={assignment.active ? "active" : "inactive"} />
            </div>

            {product && (
              <p className="mt-1 text-sm text-stone-500">
                {businessLabel(product)}
                {product.category ? ` · ${product.category}` : ""}
              </p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <ProductMeta
                label="Product Price"
                value={
                  product
                    ? formatPrice(product.price, currency)
                    : "Unavailable"
                }
              />
              <ProductMeta
                label="Commission Type"
                value={commissionType}
              />
              <ProductMeta
                label="Commission Value"
                value={product ? getCommissionLabel(product) : "—"}
              />
              <ProductMeta
                label="Assigned Date"
                value={asDate(assignment.createdAt)}
              />
            </div>
          </div>
        </div>

        {assignment.active && (
          <button
            type="button"
            onClick={onRemove}
            className="shrink-0 rounded-lg border border-stone-200 px-4 py-2 text-xs font-medium text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            Remove
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
        <span className="text-xs font-medium text-stone-500">
          Referral Code
        </span>
        <code className="min-w-0 break-all text-xs font-medium text-stone-800">
          {assignment.referralCode}
        </code>
      </div>
    </article>
  );
}

function ProductMeta({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] uppercase tracking-[0.12em] text-stone-400">
        {label}
      </p>
      <p className="mt-1 truncate text-xs font-medium text-stone-700">{value}</p>
    </div>
  );
}

function SelectedProduct({ product }: { product?: InfluencerProduct }) {
  if (!product) return null;
  return (
    <article className="mt-4 flex gap-3 rounded-[10px] border border-stone-200 bg-stone-50/60 p-3">
      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-stone-100">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt=""
            fill
            unoptimized
            sizes="56px"
            className="object-cover"
          />
        ) : null}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{product.name}</p>
        <p className="mt-1 text-xs text-stone-500">
          {businessLabel(product)} · {product.category}
        </p>
        <p className="mt-1 text-xs text-stone-600">
          {formatPrice(product.price, product.currency || "INR")} ·{" "}
          {product.influencerCommission?.commissionType || "Commission"}{" "}
          {getCommissionLabel(product)}
        </p>
      </div>
    </article>
  );
}