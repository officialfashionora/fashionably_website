
"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type EnquiryType = "general" | "brand-partnership" | "feedback";

type ContactFormData = {
  name: string;
  email: string;
  enquiryType: EnquiryType;
  brandName: string;
  website: string;
  message: string;
};

export default function ContactForm() {
  const searchParams = useSearchParams();

  const requestedType = searchParams.get("type");
  const initialType: EnquiryType =
    requestedType === "brand-partnership"
      ? "brand-partnership"
      : "general";

  const [form, setForm] = useState<ContactFormData>({
    name: "",
    email: "",
    enquiryType: initialType,
    brandName: "",
    website: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (!API_URL) {
        throw new Error("API configuration is missing.");
      }

      const response = await fetch(
        `${API_URL.replace(/\/+$/, "")}/api/public/partnership-enquiries`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to submit your enquiry."
        );
      }

      setSuccess(
        "Thank you! Your enquiry has been submitted successfully. Our team will get in touch with you."
      );

      setForm({
        name: "",
        email: "",
        enquiryType: initialType,
        brandName: "",
        website: "",
        message: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "mt-2 w-full border border-line bg-transparent px-4 py-3.5 text-sm outline-none transition focus:border-ink";

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="text-[11px] font-medium uppercase tracking-[0.14em]"
          >
            Your name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxLength={100}
            value={form.name}
            onChange={handleChange}
            className={fieldClass}
            placeholder="Enter your name"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="text-[11px] font-medium uppercase tracking-[0.14em]"
          >
            Email address *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={254}
            value={form.email}
            onChange={handleChange}
            className={fieldClass}
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="enquiryType"
          className="text-[11px] font-medium uppercase tracking-[0.14em]"
        >
          Enquiry type *
        </label>
        <select
          id="enquiryType"
          name="enquiryType"
          required
          value={form.enquiryType}
          onChange={handleChange}
          className={fieldClass}
        >
          <option value="general">General enquiry</option>
          <option value="brand-partnership">Brand partnership</option>
          <option value="feedback">Feedback</option>
        </select>
      </div>

      {form.enquiryType === "brand-partnership" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor="brandName"
              className="text-[11px] font-medium uppercase tracking-[0.14em]"
            >
              Brand name
            </label>
            <input
              id="brandName"
              name="brandName"
              type="text"
              maxLength={150}
              value={form.brandName}
              onChange={handleChange}
              className={fieldClass}
              placeholder="Your brand"
            />
          </div>

          <div>
            <label
              htmlFor="website"
              className="text-[11px] font-medium uppercase tracking-[0.14em]"
            >
              Website / Instagram
            </label>
            <input
              id="website"
              name="website"
              type="text"
              maxLength={300}
              value={form.website}
              onChange={handleChange}
              className={fieldClass}
              placeholder="https:// or @username"
            />
          </div>
        </div>
      )}

      <div>
        <label
          htmlFor="message"
          className="text-[11px] font-medium uppercase tracking-[0.14em]"
        >
          Your message *
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          maxLength={3000}
          value={form.message}
          onChange={handleChange}
          className={`${fieldClass} resize-y`}
          placeholder="Tell us how we can help..."
        />
      </div>

      {success && (
        <p
          role="status"
          className="border border-green-700/30 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          {success}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="bg-ink px-8 py-4 text-[10px] font-medium uppercase tracking-[0.18em] text-paper transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Send enquiry"}
      </button>
    </form>
  );
}
