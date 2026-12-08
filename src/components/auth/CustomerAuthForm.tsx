"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type CustomerAuthFormProps = {
  mode: "login" | "register";
  returnTo: string;
};

type AuthResponse = {
  success?: boolean;
  message?: string;
};

export default function CustomerAuthForm({
  mode,
  returnTo,
}: CustomerAuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegistration = mode === "register";
  const continuationQuery =
    returnTo === "/" ? "" : `?next=${encodeURIComponent(returnTo)}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`/api/customer/auth/${mode}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...(isRegistration ? { name } : {}),
          email,
          password,
        }),
      });
      const data = (await response.json()) as AuthResponse;

      if (!response.ok || data.success !== true) {
        throw new Error(data.message || "Unable to authenticate your account.");
      }

      router.replace(returnTo);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to authenticate your account."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="border border-line bg-white p-6 sm:p-9">
      <h2 className="font-display text-2xl">
        {isRegistration ? "Create your account" : "Sign in"}
      </h2>
      <p className="mt-2 text-sm text-muted">
        {isRegistration
          ? "Add your details to get started."
          : "Enter your email and password."}
      </p>

      <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
        {isRegistration && (
          <div>
            <label
              htmlFor="customer-name"
              className="mb-2 block text-sm font-medium"
            >
              Full name
            </label>
            <input
              id="customer-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={120}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              className="w-full border border-line bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-ink"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="customer-email"
            className="mb-2 block text-sm font-medium"
          >
            Email address
          </label>
          <input
            id="customer-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="w-full border border-line bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-ink"
          />
        </div>

        <div>
          <label
            htmlFor="customer-password"
            className="mb-2 block text-sm font-medium"
          >
            Password
          </label>
          <input
            id="customer-password"
            name="password"
            type="password"
            autoComplete={isRegistration ? "new-password" : "current-password"}
            minLength={isRegistration ? 12 : undefined}
            maxLength={128}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={
              isRegistration ? "Create a password" : "Enter your password"
            }
            className="w-full border border-line bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-ink"
          />
          {isRegistration && (
            <p className="mt-2 text-xs text-muted">
              Use at least 12 characters.
            </p>
          )}
        </div>

        {error && (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-night px-5 py-3.5 text-xs font-medium uppercase tracking-[0.12em] text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Please wait..."
            : isRegistration
              ? "Create account"
              : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isRegistration ? "Already have an account?" : "New to Fashionora?"}{" "}
        <Link
          href={`/${isRegistration ? "login" : "register"}${continuationQuery}`}
          className="font-medium text-ink underline underline-offset-4"
        >
          {isRegistration ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}
