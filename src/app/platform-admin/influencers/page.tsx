
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import InfluencerSelect, {
  type InfluencerSelectOption,
} from "@/components/platform-admin/influencers/InfluencerSelect";
import {
  getInfluencerStatus,
  getInitials,
  requestJson,
  type ApiResult,
  type Influencer,
  type InfluencerListResult,
  type InfluencerResult,
} from "@/components/platform-admin/influencers/types";

type StatusFilter = "" | "pending" | "active" | "inactive" | "rejected";

const statusOptions: InfluencerSelectOption[] = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  {
    value: "rejected",
    label: "Rejected",
    description: "Not supported by the current API",
    disabled: true,
  },
];

function statusColors(status: string) {
  switch (status) {
    case "pending":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "active":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "rejected":
      return "border-red-200 bg-red-50 text-red-800";
    default:
      return "border-stone-200 bg-stone-100 text-stone-600";
  }
}

function StatusBadge({ status }: { status: string }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${statusColors(status)}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-[#f2ede8] text-sm font-semibold text-stone-800">
      {getInitials(name) || "—"}
    </span>
  );
}

function registrationDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]">
      <circle
        cx="10.8"
        cy="10.8"
        r="6.8"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="m16 16 4.2 4.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SummaryIcon({ type }: { type: "users" | "clock" | "check" | "pause" }) {
  const paths = {
    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-1.5A5.5 5.5 0 0 1 8.5 13h1A5.5 5.5 0 0 1 15 18.5V20" />
        <path d="M16 5.5a3 3 0 0 1 0 5.8M18 14a4.5 4.5 0 0 1 3 4.3V20" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3.5 2" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    pause: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M10 8v8M14 8v8" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      {paths[type]}
    </svg>
  );
}

function TableAction({
  influencer,
  onStatusChange,
  busy,
}: {
  influencer: Influencer;
  onStatusChange: (influencer: Influencer, nextStatus: "active" | "inactive") => void;
  busy: boolean;
}) {
  const status = getInfluencerStatus(influencer);

  if (status === "pending") {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => onStatusChange(influencer, "active")}
        className="rounded-lg bg-stone-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-stone-700 disabled:opacity-50"
      >
        Approve
      </button>
    );
  }

  const nextStatus = status === "active" ? "inactive" : "active";

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => onStatusChange(influencer, nextStatus)}
      className="rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 transition hover:border-stone-400 hover:bg-stone-50 disabled:opacity-50"
    >
      {status === "active" ? "Deactivate" : "Activate"}
    </button>
  );
}

export default function InfluencerManagementPage() {
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");
  const [socialFilter, setSocialFilter] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingAction, setPendingAction] = useState<{
    influencer: Influencer;
    nextStatus: "active" | "inactive";
  } | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadInfluencers() {
      setLoading(true);
      setLoadError("");

      try {
        const result = await requestJson<InfluencerListResult>(
          "/api/platform-admin/influencers",
          { cache: "no-store", signal: controller.signal }
        );

        if (active) setInfluencers(result.influencers ?? []);
      } catch (error) {
        if (active && !controller.signal.aborted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load influencer applications."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadInfluencers();

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadKey]);

  const socialOptions = useMemo(() => {
    const platforms = Array.from(
      new Set(
        influencers.flatMap((influencer) =>
          (influencer.socialMedia ?? [])
            .map((profile) => profile.platform.trim())
            .filter(Boolean)
        )
      )
    ).sort((a, b) => a.localeCompare(b));

    return [
      { value: "", label: "All platforms" },
      ...platforms.map((platform) => ({
        value: platform,
        label: platform,
      })),
    ];
  }, [influencers]);

  const filteredInfluencers = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    return influencers.filter((influencer) => {
      const matchesSearch =
        !normalizedSearch ||
        influencer.name.toLocaleLowerCase().includes(normalizedSearch) ||
        influencer.email.toLocaleLowerCase().includes(normalizedSearch);

      const matchesStatus =
        !statusFilter ||
        (statusFilter !== "rejected" &&
          getInfluencerStatus(influencer) === statusFilter);

      const matchesPlatform =
        !socialFilter ||
        influencer.socialMedia?.some(
          (profile) =>
            profile.platform.toLocaleLowerCase() ===
            socialFilter.toLocaleLowerCase()
        );

      return matchesSearch && matchesStatus && matchesPlatform;
    });
  }, [influencers, search, socialFilter, statusFilter]);

  const counts = useMemo(
    () => ({
      total: influencers.length,
      pending: influencers.filter(
        (influencer) => getInfluencerStatus(influencer) === "pending"
      ).length,
      active: influencers.filter(
        (influencer) => influencer.status === "active"
      ).length,
      inactive: influencers.filter(
        (influencer) =>
          influencer.status === "inactive" &&
          influencer.approvalStatus !== "pending"
      ).length,
    }),
    [influencers]
  );

  async function confirmStatusChange() {
    if (!pendingAction) return;

    setActionBusy(true);
    setActionError("");

    try {
      const result = await requestJson<InfluencerResult & ApiResult>(
        `/api/platform-admin/influencers/${encodeURIComponent(pendingAction.influencer._id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: pendingAction.nextStatus }),
        }
      );

      setNotice(
        result.message ||
          (pendingAction.nextStatus === "active"
            ? "Influencer approved and activated."
            : "Influencer deactivated.")
      );

      setPendingAction(null);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update influencer status."
      );
      setPendingAction(null);
    } finally {
      setActionBusy(false);
    }
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("");
    setSocialFilter("");
  }

  const hasFilters = Boolean(search || statusFilter || socialFilter);

  const pendingActionIsApproval =
    pendingAction &&
    getInfluencerStatus(pendingAction.influencer) === "pending";

  return (
    <main className="min-h-screen bg-[#f7f5f2] px-4 py-7 text-stone-950 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1440px]">
        {/* Breadcrumb */}
        <nav className="mb-7 flex items-center gap-2 text-xs text-stone-500">
          <Link href="/platform-admin" className="hover:text-stone-950">
            Platform Admin
          </Link>
          <span>/</span>
          <span className="font-medium text-stone-800">
            Influencer Management
          </span>
        </nav>

        {/* Page heading */}
        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-stone-500">
              Partnerships · Creator network
            </p>
            <h1 className="font-display text-3xl tracking-tight sm:text-[42px]">
              Influencer Management
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-stone-500">
              Manage creator applications, review profiles and control access
              to product partnerships.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-stone-200 bg-white px-4 py-3 sm:self-auto">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f3eee9] text-stone-800">
              <SummaryIcon type="users" />
            </span>
            <div>
              <p className="text-lg font-semibold leading-5 tabular-nums">
                {loading ? "—" : counts.total}
              </p>
              <p className="mt-1 text-[10px] text-stone-500">
                Registered creators
              </p>
            </div>
          </div>
        </header>

        {/* Notifications */}
        {(notice || actionError) && (
          <div
            role={actionError ? "alert" : "status"}
            className={`mb-6 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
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
              className="text-lg opacity-60 hover:opacity-100"
            >
              ×
            </button>
          </div>
        )}

        {/* Summary cards */}
        <section
          aria-label="Influencer summary"
          className="mb-8 grid grid-cols-2 gap-3 xl:grid-cols-4"
        >
          <SummaryCard
            label="Total influencers"
            value={counts.total}
            loading={loading}
            type="users"
          />
          <SummaryCard
            label="Pending applications"
            value={counts.pending}
            loading={loading}
            type="clock"
            accent="amber"
          />
          <SummaryCard
            label="Active influencers"
            value={counts.active}
            loading={loading}
            type="check"
            accent="green"
          />
          <SummaryCard
            label="Inactive influencers"
            value={counts.inactive}
            loading={loading}
            type="pause"
          />
        </section>

        {/* Directory */}
        <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_2px_12px_rgba(28,25,23,0.025)]">
          <div className="border-b border-stone-100 px-5 py-5 sm:px-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl">Creator directory</h2>
                <p className="mt-1 text-xs text-stone-500">
                  Browse and manage all influencer accounts.
                </p>
              </div>

              <span className="rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-medium text-stone-600">
                {filteredInfluencers.length} results
              </span>
            </div>

            {/* Filters */}
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1fr)_190px_190px_auto]">
              <label className="relative block">
                <span className="sr-only">Search influencers</span>
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
                  <SearchIcon />
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name or email..."
                  className="h-11 w-full rounded-xl border border-stone-200 bg-[#fcfbfa] pl-10 pr-4 text-sm outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-stone-500 focus:bg-white focus:ring-2 focus:ring-stone-100"
                />
              </label>

              <InfluencerSelect
                label="Status filter"
                value={statusFilter}
                options={statusOptions}
                placeholder="All statuses"
                onChange={(value) => setStatusFilter(value as StatusFilter)}
              />

              <InfluencerSelect
                label="Social platform filter"
                value={socialFilter}
                options={socialOptions}
                placeholder="All platforms"
                onChange={setSocialFilter}
              />

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasFilters}
                className="h-11 rounded-xl px-4 text-xs font-semibold text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-35"
              >
                Clear filters
              </button>
            </div>
          </div>

          {loadError ? (
            <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p role="alert">{loadError}</p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold hover:bg-red-50"
                >
                  Try again
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[1050px] text-left">
                  <thead>
                    <tr className="border-b border-stone-100 bg-[#fbfaf9] text-[10px] font-bold uppercase tracking-[0.13em] text-stone-400">
                      <th className="px-7 py-4">Influencer</th>
                      <th className="px-4 py-4">Social platforms</th>
                      <th className="px-4 py-4">Products</th>
                      <th className="px-4 py-4">Registered</th>
                      <th className="px-4 py-4">Account status</th>
                      <th className="px-7 py-4 text-right">Manage</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-stone-100">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="px-7 py-20 text-center">
                          <span className="text-sm text-stone-500">
                            Loading influencer accounts…
                          </span>
                        </td>
                      </tr>
                    ) : filteredInfluencers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-7 py-20 text-center">
                          <div className="mx-auto flex max-w-sm flex-col items-center">
                            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-500">
                              <SearchIcon />
                            </span>
                            <p className="text-sm font-semibold text-stone-800">
                              {hasFilters
                                ? "No matching influencers"
                                : "No influencer applications yet"}
                            </p>
                            <p className="mt-1 text-xs text-stone-500">
                              {hasFilters
                                ? "Try changing or clearing your filters."
                                : "New applications will appear here."}
                            </p>
                            {hasFilters && (
                              <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-4 text-xs font-semibold text-stone-900 underline underline-offset-4"
                              >
                                Clear all filters
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredInfluencers.map((influencer) => (
                        <tr
                          key={influencer._id}
                          className="group transition-colors hover:bg-[#fcfbfa]"
                        >
                          <td className="px-7 py-5">
                            <Link
                              href={`/platform-admin/influencers/${encodeURIComponent(influencer._id)}`}
                              className="flex min-w-0 items-center gap-3.5"
                            >
                              <Avatar name={influencer.name} />
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-stone-900 transition group-hover:text-stone-600">
                                  {influencer.name}
                                </span>
                                <span className="mt-1 block truncate text-xs text-stone-500">
                                  {influencer.email}
                                </span>
                                {influencer.phone ? (
                                  <span className="mt-0.5 block text-[11px] text-stone-400">
                                    {influencer.phone}
                                  </span>
                                ) : null}
                              </span>
                            </Link>
                          </td>

                          <td className="px-4 py-5">
                            <SocialPlatforms influencer={influencer} />
                          </td>

                          <td className="px-4 py-5">
                            <span className="inline-flex min-w-9 items-center justify-center rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-stone-700">
                              {influencer.assignedProductCount ?? 0}
                            </span>
                          </td>

                          <td className="px-4 py-5 text-xs text-stone-500">
                            {registrationDate(influencer.createdAt)}
                          </td>

                          <td className="px-4 py-5">
                            <StatusBadge
                              status={getInfluencerStatus(influencer)}
                            />
                          </td>

                          <td className="px-7 py-5">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                href={`/platform-admin/influencers/${encodeURIComponent(influencer._id)}`}
                                className="rounded-lg px-3 py-2.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-stone-950"
                              >
                                View details
                              </Link>

                              <TableAction
                                influencer={influencer}
                                onStatusChange={(target, next) =>
                                  setPendingAction({
                                    influencer: target,
                                    nextStatus: next,
                                  })
                                }
                                busy={actionBusy}
                              />
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-stone-100 lg:hidden">
                {loading ? (
                  <p className="px-5 py-14 text-center text-sm text-stone-500">
                    Loading influencer accounts…
                  </p>
                ) : filteredInfluencers.length === 0 ? (
                  <div className="px-5 py-14 text-center">
                    <p className="text-sm font-semibold text-stone-800">
                      {hasFilters
                        ? "No matching influencers"
                        : "No influencer applications yet"}
                    </p>
                    {hasFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-3 text-xs font-semibold underline underline-offset-4"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                ) : (
                  filteredInfluencers.map((influencer) => (
                    <article key={influencer._id} className="p-5">
                      <div className="flex items-start gap-3">
                        <Avatar name={influencer.name} />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="truncate text-sm font-semibold">
                              {influencer.name}
                            </h3>
                            <StatusBadge
                              status={getInfluencerStatus(influencer)}
                            />
                          </div>

                          <p className="mt-1 break-all text-xs text-stone-500">
                            {influencer.email}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-stone-500">
                            <span>
                              {influencer.assignedProductCount ?? 0} products
                            </span>
                            <span>
                              Joined {registrationDate(influencer.createdAt)}
                            </span>
                          </div>

                          <div className="mt-3">
                            <SocialPlatforms influencer={influencer} />
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <Link
                              href={`/platform-admin/influencers/${encodeURIComponent(influencer._id)}`}
                              className="rounded-lg border border-stone-200 px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                            >
                              View details
                            </Link>

                            <TableAction
                              influencer={influencer}
                              onStatusChange={(target, next) =>
                                setPendingAction({
                                  influencer: target,
                                  nextStatus: next,
                                })
                              }
                              busy={actionBusy}
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 bg-[#fbfaf9] px-5 py-4 text-[11px] text-stone-500 sm:px-7">
            <span>
              Showing {filteredInfluencers.length} of {influencers.length}{" "}
              influencers
            </span>
            {loading && <span>Refreshing…</span>}
          </footer>
        </section>
      </div>

      {pendingAction && (
        <ConfirmationDialog
          title={
            pendingActionIsApproval
              ? "Approve influencer application?"
              : pendingAction.nextStatus === "active"
                ? "Activate influencer?"
                : "Deactivate influencer?"
          }
          body={
            pendingActionIsApproval
              ? `Approve ${pendingAction.influencer.name} and allow them to sign in to their influencer dashboard?`
              : pendingAction.nextStatus === "active"
                ? `Activate ${pendingAction.influencer.name}'s account?`
                : `Deactivate ${pendingAction.influencer.name}'s account? Their dashboard access will be disabled.`
          }
          confirmLabel={
            actionBusy
              ? "Saving…"
              : pendingActionIsApproval
                ? "Approve"
                : pendingAction.nextStatus === "active"
                  ? "Activate"
                  : "Deactivate"
          }
          cancelLabel="Cancel"
          busy={actionBusy}
          onConfirm={() => void confirmStatusChange()}
          onClose={() => {
            if (!actionBusy) setPendingAction(null);
          }}
        />
      )}
    </main>
  );
}

function SummaryCard({
  label,
  value,
  loading,
  type,
  accent = "neutral",
}: {
  label: string;
  value: number;
  loading: boolean;
  type: "users" | "clock" | "check" | "pause";
  accent?: "neutral" | "amber" | "green";
}) {
  const iconStyle =
    accent === "amber"
      ? "bg-amber-50 text-amber-700"
      : accent === "green"
        ? "bg-emerald-50 text-emerald-700"
        : "bg-stone-100 text-stone-700";

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-4 shadow-[0_2px_10px_rgba(28,25,23,0.02)] transition hover:-translate-y-0.5 hover:shadow-[0_5px_18px_rgba(28,25,23,0.05)] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-stone-500">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconStyle}`}>
          <SummaryIcon type={type} />
        </span>
      </div>

      <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums text-stone-950">
        {loading ? "—" : value}
      </p>
      <p className="mt-1 text-[10px] text-stone-400">Accounts</p>
    </article>
  );
}

function SocialPlatforms({ influencer }: { influencer: Influencer }) {
  const profiles = influencer.socialMedia ?? [];

  if (profiles.length === 0) {
    return <span className="text-xs text-stone-400">Not provided</span>;
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {profiles.slice(0, 3).map((profile, index) => (
        <span
          key={`${profile.platform}-${index}`}
          title={profile.platform}
          className="rounded-md border border-stone-200 bg-white px-2.5 py-1.5 text-[10px] font-medium text-stone-600"
        >
          {profile.platform}
        </span>
      ))}

      {profiles.length > 3 && (
        <span className="rounded-md bg-stone-100 px-2 py-1.5 text-[10px] text-stone-500">
          +{profiles.length - 3}
        </span>
      )}
    </div>
  );
}
