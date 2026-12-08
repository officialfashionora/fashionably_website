"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";

type EnquiryStatus = "new" | "in-progress" | "approved" | "rejected";
type EnquiryType = "general" | "brand-partnership" | "feedback";

type PartnershipEnquiry = {
  _id: string;
  name: string;
  email: string;
  enquiryType: EnquiryType;
  brandName?: string;
  website?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
};

type EnquiryResponse = {
  success: boolean;
  message?: string;
  enquiries: PartnershipEnquiry[];
  pagination: {
    total: number;
    page: number;
    totalPages: number;
  };
};

const statuses: EnquiryStatus[] = [
  "new",
  "in-progress",
  "approved",
  "rejected",
];

export default function PartnershipEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<PartnershipEnquiry[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });

      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);

      const response = await fetch(
        `/api/platform-admin/partnership-enquiries?${params.toString()}`,
        { cache: "no-store" }
      );
      const data = (await response.json()) as EnquiryResponse;

      if (
        !response.ok ||
        !data.success ||
        !Array.isArray(data.enquiries) ||
        !data.pagination
      ) {
        throw new Error(data.message || "Unable to load partnership enquiries.");
      }

      setEnquiries(data.enquiries);
      setTotal(data.pagination.total);
      setTotalPages(Math.max(1, data.pagination.totalPages));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load partnership enquiries."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    void Promise.resolve().then(() => loadEnquiries());
  }, [loadEnquiries]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function updateStatus(
    enquiryId: string,
    status: EnquiryStatus
  ) {
    setUpdatingId(enquiryId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/platform-admin/partnership-enquiries/${encodeURIComponent(enquiryId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      const data = (await response.json()) as {
        success: boolean;
        message?: string;
        enquiry?: PartnershipEnquiry;
      };

      const updatedEnquiry = data.enquiry;

      if (!response.ok || !data.success || !updatedEnquiry) {
        throw new Error(data.message || "Unable to update enquiry status.");
      }

      await loadEnquiries();
      setNotice("Enquiry status updated.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update enquiry status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-mist px-4 py-8 text-ink sm:px-8 lg:px-10 lg:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              href="/platform-admin"
              className="text-xs text-muted transition hover:text-ink"
            >
              Platform Admin / Partnership Enquiries
            </Link>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl">
              Partnership Enquiries
            </h1>
            <p className="mt-2 text-sm text-muted">
              Review messages submitted through the Fashionora contact form.
            </p>
          </div>
          <p className="text-xs uppercase tracking-[0.14em] text-muted">
            {total} {total === 1 ? "enquiry" : "enquiries"}
          </p>
        </div>

        <div className="border border-line bg-paper p-4 sm:p-6">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <form
              onSubmit={handleSearch}
              className="flex w-full flex-col gap-3 sm:max-w-xl sm:flex-row sm:items-end"
            >
              <label className="flex-1 text-xs font-medium">
                Search enquiries
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Name, email or brand"
                  className="mt-2 h-11 w-full border border-line bg-paper px-3 text-sm outline-none focus:border-ink"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-3 border border-ink bg-ink px-6 text-[10px] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-paper hover:text-ink sm:w-auto"
              >
                Search
                <span aria-hidden="true">→</span>
              </button>
            </form>

            <label className="text-xs font-medium">
              Status
              <select
                value={statusFilter}
                onChange={(event) => {
                  setPage(1);
                  setStatusFilter(event.target.value);
                }}
                className="mt-2 block w-full min-w-40 border border-line bg-paper px-3 py-2.5 text-sm outline-none focus:border-ink"
              >
                <option value="">All statuses</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error && (
            <p role="alert" className="mb-4 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mb-4 border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">
              {notice}
            </p>
          )}

          {loading ? (
            <p className="py-12 text-center text-sm text-muted" aria-busy="true">
              Loading partnership enquiries...
            </p>
          ) : enquiries.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">
              No partnership enquiries found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line text-[10px] uppercase tracking-[0.14em] text-muted">
                    <th className="px-3 py-3 font-medium">Enquiry</th>
                    <th className="px-3 py-3 font-medium">Contact</th>
                    <th className="px-3 py-3 font-medium">Message</th>
                    <th className="px-3 py-3 font-medium">Received</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.map((enquiry) => (
                    <tr
                      key={enquiry._id}
                      className="border-b border-line align-top last:border-b-0"
                    >
                      <td className="px-3 py-4">
                        <p className="text-sm font-medium">{enquiry.name}</p>
                        <p className="mt-1 text-xs text-muted">
                          {formatEnquiryType(enquiry.enquiryType)}
                        </p>
                        {enquiry.brandName && (
                          <p className="mt-2 text-xs">{enquiry.brandName}</p>
                        )}
                        {enquiry.website && (
                          <p className="mt-1 max-w-48 break-all text-xs text-muted">
                            {enquiry.website}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-4 text-sm">
                        <a
                          href={`mailto:${enquiry.email}`}
                          className="text-ink underline underline-offset-2"
                        >
                          {enquiry.email}
                        </a>
                      </td>
                      <td className="max-w-md whitespace-pre-wrap px-3 py-4 text-sm leading-6">
                        {enquiry.message}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-muted">
                        {new Date(enquiry.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </td>
                      <td className="px-3 py-4">
                        <label className="sr-only" htmlFor={`status-${enquiry._id}`}>
                          Status for {enquiry.name}
                        </label>
                        <select
                          id={`status-${enquiry._id}`}
                          value={enquiry.status}
                          disabled={updatingId === enquiry._id}
                          onChange={(event) =>
                            void updateStatus(
                              enquiry._id,
                              event.target.value as EnquiryStatus
                            )
                          }
                          className="border border-line bg-paper px-2 py-2 text-xs outline-none focus:border-ink disabled:opacity-50"
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {formatStatus(status)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="border border-line px-3 py-2 transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="border border-line px-3 py-2 transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function formatStatus(status: EnquiryStatus) {
  return status
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatEnquiryType(type: EnquiryType) {
  return type
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
