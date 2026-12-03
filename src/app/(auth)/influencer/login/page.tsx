"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type LoginResponse = {
  success?: boolean;
  message?: string;
};

export default function InfluencerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/influencer/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const result: LoginResponse = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to sign in.");
      }

      setPassword("");
      router.replace("/influencer/dashboard");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5 py-12 text-ink">
      <section className="w-full max-w-md border border-line bg-paper p-6 sm:p-9">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
          Fashionora
        </p>
        <h1 className="mt-4 font-display text-3xl">Influencer sign in</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Sign in to view your assigned products and profile.
        </p>

        <form onSubmit={handleLogin} className="mt-7 space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ink"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <div className="relative mt-2">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full border border-line bg-white px-4 py-3 pr-16 text-sm outline-none focus:border-ink"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted transition hover:text-ink"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="border border-line bg-stone px-4 py-3 text-sm"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center bg-night px-5 py-3.5 text-sm font-medium text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          New to Fashionora&apos;s influencer program?{" "}
          <Link
            href="/influencer/register"
            className="font-medium text-ink underline underline-offset-4"
          >
            Register here
          </Link>
        </p>
        <Link
          href="/"
          className="mt-5 block text-center text-xs uppercase tracking-[0.14em] text-muted transition hover:text-ink"
        >
          Return to Fashionora
        </Link>
      </section>
    </main>
  );
}
