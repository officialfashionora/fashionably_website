"use client";

import { FormEvent, useEffect, useState } from "react";

type ApiResponse = {
  success?: boolean;
  message?: string;
};

export default function InfluencerPasswordSetupForm({
  token,
}: {
  token: string;
}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname
      );
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("This setup link is invalid or expired. Ask the Admin to resend it.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    if (password.length < 12 || password.length > 128) {
      setError("Password must be between 12 and 128 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/influencer/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to set up your password.");
      }

      setPassword("");
      setConfirmPassword("");
      setMessage(result.message || "Password setup is complete.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to set up your password."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5 py-12 text-ink">
      <section className="w-full max-w-md border border-line bg-paper p-6 sm:p-9">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
          Fashionora
        </p>
        <h1 className="mt-4 font-display text-3xl">Set up your account</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Create a password to finish setting up your influencer account.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ink"
            />
          </div>
          <div>
            <label
              htmlFor="confirm-password"
              className="block text-sm font-medium"
            >
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ink"
            />
          </div>

          {error && (
            <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="border border-line bg-mist p-3 text-sm">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !token}
            className="w-full bg-night px-5 py-3 text-sm font-medium text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Setting up..." : "Set password"}
          </button>
        </form>
      </section>
    </main>
  );
}
