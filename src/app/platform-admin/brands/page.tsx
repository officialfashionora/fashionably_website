
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ImageUploader, {
  type UploadedImage,
} from "@/components/ui/ImageUploader";

type BusinessType = "company" | "brand" | "shop" | "boutique";
type BusinessStatus = "active" | "inactive";

type Business = {
  _id: string;
  name: string;
  slug: string;
  businessType: BusinessType;
  description?: string;
  email?: string;
  phone?: string;
  website?: string;
  address: {
    country: string;
    state: string;
    district: string;
    city: string;
    area?: string;
    streetAddress?: string;
    pincode?: string;
  };
  logo?: string;
  logoPublicId?: string;
  status: BusinessStatus;
};

type ApiResponse = {
  success?: boolean;
  message?: string;
  businesses?: Business[];
  business?: Business;
};

type BusinessForm = {
  name: string;
  businessType: BusinessType;
  description: string;
  email: string;
  phone: string;
  website: string;
  country: string;
  state: string;
  district: string;
  city: string;
  area: string;
  streetAddress: string;
  pincode: string;
  logo: string;
  logoPublicId: string;
  status: BusinessStatus;
};

const emptyForm: BusinessForm = {
  name: "",
  businessType: "brand",
  description: "",
  email: "",
  phone: "",
  website: "",
  country: "India",
  state: "",
  district: "",
  city: "",
  area: "",
  streetAddress: "",
  pincode: "",
  logo: "",
  logoPublicId: "",
  status: "active",
};

const businessTypes: BusinessType[] = [
  "company",
  "brand",
  "shop",
  "boutique",
];

const inputClass =
  "w-full border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black";

export default function BrandsPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BusinessForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [logoUploaded, setLogoUploaded] = useState(false);

  const loadBusinesses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/platform-admin/businesses", {
        cache: "no-store",
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load businesses.");
      }

      setBusinesses(data.businesses || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBusinesses();
  }, [loadBusinesses]);

  const filteredBusinesses = useMemo(() => {
    const term = search.trim().toLowerCase();

    return businesses.filter((business) => {
      const matchesSearch =
        !term ||
        [
          business.name,
          business.address.city,
          business.address.district,
          business.address.state,
          business.address.area,
        ].some((value) => value?.toLowerCase().includes(term));

      const matchesType =
        typeFilter === "all" || business.businessType === typeFilter;

      const matchesStatus =
        statusFilter === "all" || business.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [businesses, search, typeFilter, statusFilter]);

  const activeCount = businesses.filter(
    (business) => business.status === "active"
  ).length;

  const inactiveCount = businesses.filter(
    (business) => business.status === "inactive"
  ).length;

  function updateField<K extends keyof BusinessForm>(
    field: K,
    value: BusinessForm[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setLogoUploaded(false);
    setShowForm(true);
  }

  function openEditForm(business: Business) {
    setEditingId(business._id);
    setForm({
      name: business.name,
      businessType: business.businessType,
      description: business.description || "",
      email: business.email || "",
      phone: business.phone || "",
      website: business.website || "",
      country: business.address.country || "India",
      state: business.address.state || "",
      district: business.address.district || "",
      city: business.address.city || "",
      area: business.address.area || "",
      streetAddress: business.address.streetAddress || "",
      pincode: business.address.pincode || "",
      logo: business.logo || "",
      logoPublicId: business.logoPublicId || "",
      status: business.status,
    });
    setFormError("");
    setLogoUploaded(false);
    setShowForm(true);
  }

  function handleLogoUpload(images: UploadedImage[]) {
    const image = images[0];

    if (!image) return;

    updateField("logo", image.url);
    updateField("logoPublicId", image.publicId);
    setLogoUploaded(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      const payload = {
        name: form.name.trim(),
        businessType: form.businessType,
        description: form.description,
        email: form.email,
        phone: form.phone,
        website: form.website,
        logo: form.logo,
        logoPublicId: form.logoPublicId,
        status: form.status,
        address: {
          country: form.country,
          state: form.state,
          district: form.district,
          city: form.city,
          area: form.area,
          streetAddress: form.streetAddress,
          pincode: form.pincode,
        },
      };

      const response = await fetch(
        editingId
          ? `/api/platform-admin/businesses/${editingId}`
          : "/api/platform-admin/businesses",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save business.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadBusinesses();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to save business."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(business: Business) {
    const nextStatus =
      business.status === "active" ? "inactive" : "active";

    const confirmed = window.confirm(
      `Change ${business.name} status to ${nextStatus}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/platform-admin/businesses/${business._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update status.");
      }

      await loadBusinesses();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to update status."
      );
    }
  }

  async function deleteBusiness(business: Business) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${business.name}"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/platform-admin/businesses/${business._id}`,
        { method: "DELETE" }
      );

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete business.");
      }

      await loadBusinesses();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to delete business."
      );
    }
  }

  return (
    <main className="min-h-screen bg-white px-5 py-8 text-black sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            href="/platform-admin"
            className="text-sm text-gray-500 hover:text-black"
          >
            Platform Admin
          </Link>
          <span className="mx-2 text-gray-300">/</span>
          <span className="text-sm">Brands & Shops</span>
        </div>

        <section className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-gray-500">
              Fashionora Administration
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Brands & Shops
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500">
              Manage companies, brands, shops and boutiques associated
              with Fashionora, including their business locations.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            + Add Business
          </button>
        </section>

        <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard title="Total Businesses" value={businesses.length} loading={loading} />
          <StatCard title="Active" value={activeCount} loading={loading} />
          <StatCard title="Inactive" value={inactiveCount} loading={loading} />
        </section>

        <section>
          <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-base font-semibold">Business Directory</h2>
              <p className="mt-1 text-sm text-gray-500">
                Search and manage registered businesses.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or location..."
                className={inputClass}
              />

              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                className={inputClass}
              >
                <option value="all">All business types</option>
                {businessTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className={inputClass}
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button onClick={loadBusinesses} className="ml-3 underline">
                Retry
              </button>
            </div>
          )}

          <div className="overflow-x-auto border border-gray-200">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#f4f4f2] text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4">Business</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-gray-500">
                      Loading businesses...
                    </td>
                  </tr>
                ) : filteredBusinesses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-gray-500">
                      No businesses found.
                    </td>
                  </tr>
                ) : (
                  filteredBusinesses.map((business) => (
                    <tr key={business._id} className="transition hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {business.logo ? (
                            <img
                              src={business.logo}
                              alt={business.name}
                              className="h-12 w-12 rounded-full border border-gray-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f4f4f2] text-lg">
                              {business.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="font-medium">{business.name}</p>
                            <p className="mt-1 text-xs text-gray-400">
                              {business.email || business.phone || "No contact details"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 capitalize">
                        {business.businessType}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        <p>{business.address.city}, {business.address.district}</p>
                        <p className="mt-1 text-xs text-gray-400">
                          {business.address.state}, {business.address.country}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex px-3 py-1 text-xs font-medium ${
                            business.status === "active"
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {business.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => openEditForm(business)}
                            className="text-xs font-medium underline underline-offset-4 hover:text-gray-500"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => toggleStatus(business)}
                            className="text-xs font-medium underline underline-offset-4 hover:text-gray-500"
                          >
                            {business.status === "active" ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            onClick={() => deleteBusiness(business)}
                            className="text-xs font-medium text-red-600 underline underline-offset-4 hover:text-red-800"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-gray-400">
            Showing {filteredBusinesses.length} of {businesses.length} businesses
          </p>
        </section>

        <div className="mt-12 border-t border-gray-200 pt-6">
          <p className="text-xs leading-5 text-gray-400">
            Fashionora Platform Administration · Business Directory
          </p>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4 sm:p-8">
          <div className="mx-auto my-6 max-w-3xl bg-white p-6 shadow-xl sm:p-8">
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
                  Business Directory
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  {editingId ? "Edit Business" : "Add Business"}
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Enter the business details and its location.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="text-2xl text-gray-400 hover:text-black"
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-7">
              <section>
                <h3 className="mb-4 text-sm font-semibold">Basic Information</h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Business Name *">
                    <input
                      required
                      maxLength={200}
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={inputClass}
                      placeholder="Enter business name"
                    />
                  </Field>

                  <Field label="Business Type *">
                    <select
                      required
                      value={form.businessType}
                      onChange={(e) =>
                        updateField("businessType", e.target.value as BusinessType)
                      }
                      className={inputClass}
                    >
                      {businessTypes.map((type) => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Email">
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      className={inputClass}
                      placeholder="contact@example.com"
                    />
                  </Field>

                  <Field label="Phone">
                    <input
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      className={inputClass}
                      placeholder="Phone number"
                    />
                  </Field>

                  <div className="sm:col-span-2">
                    <Field label="Website">
                      <input
                        type="url"
                        value={form.website}
                        onChange={(e) => updateField("website", e.target.value)}
                        className={inputClass}
                        placeholder="https://example.com"
                      />
                    </Field>
                  </div>

                  <div className="sm:col-span-2">
                    <Field label="Description">
                      <textarea
                        rows={3}
                        maxLength={3000}
                        value={form.description}
                        onChange={(e) => updateField("description", e.target.value)}
                        className={inputClass}
                        placeholder="Short business description"
                      />
                    </Field>
                  </div>
                </div>
              </section>

              <section className="border-t border-gray-200 pt-6">
                <h3 className="mb-4 text-sm font-semibold">Business Location</h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Country *">
                    <input required value={form.country} onChange={(e) => updateField("country", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="State *">
                    <input required value={form.state} onChange={(e) => updateField("state", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="District *">
                    <input required value={form.district} onChange={(e) => updateField("district", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="City *">
                    <input required value={form.city} onChange={(e) => updateField("city", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Area / Locality">
                    <input value={form.area} onChange={(e) => updateField("area", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Pincode">
                    <input value={form.pincode} onChange={(e) => updateField("pincode", e.target.value)} className={inputClass} />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Street Address">
                      <textarea rows={2} value={form.streetAddress} onChange={(e) => updateField("streetAddress", e.target.value)} className={inputClass} />
                    </Field>
                  </div>
                </div>
              </section>

              <section className="border-t border-gray-200 pt-6">
                <h3 className="mb-4 text-sm font-semibold">Business Logo</h3>

                {form.logo && (
                  <div className="mb-4 flex items-center gap-4">
                    <img
                      src={form.logo}
                      alt="Business logo"
                      className="h-20 w-20 rounded-lg border object-cover"
                    />
                    <div>
                      <p className="text-sm font-medium">
                        {logoUploaded ? "New logo uploaded" : "Current logo"}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          updateField("logo", "");
                          updateField("logoPublicId", "");
                          setLogoUploaded(false);
                        }}
                        className="mt-2 text-xs text-red-600 underline"
                      >
                        Remove logo
                      </button>
                    </div>
                  </div>
                )}

                <ImageUploader
                  folder="brands"
                  multiple={false}
                  onUpload={handleLogoUpload}
                />
              </section>

              <section className="border-t border-gray-200 pt-6">
                <Field label="Status">
                  <select
                    value={form.status}
                    onChange={(e) =>
                      updateField("status", e.target.value as BusinessStatus)
                    }
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </Field>
              </section>

              {formError && (
                <div className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-6 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="border border-gray-300 px-6 py-3 text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Create Business"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({
  title,
  value,
  loading,
}: {
  title: string;
  value: number;
  loading: boolean;
}) {
  return (
    <div className="border border-gray-200 p-5 transition hover:border-gray-400">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-4 text-3xl font-semibold tracking-tight">
        {loading ? "—" : value}
      </p>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}
