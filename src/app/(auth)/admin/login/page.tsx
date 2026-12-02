
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const usernameInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("loggedOut") !== "1") {
      return;
    }

    if (usernameInput.current) usernameInput.current.value = "";
    if (passwordInput.current) passwordInput.current.value = "";
    window.history.replaceState(
      window.history.state,
      "",
      "/admin/login"
    );
  }, []);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Invalid username or password");
      }

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-mist text-ink">
      {/* Main Content */}
      <section className="mx-auto grid min-h-screen max-w-7xl items-center gap-14 px-6 py-16 sm:px-10 lg:grid-cols-2 lg:gap-24 lg:px-16">

        {/* Left Section */}
        <div className="max-w-lg">
          <p className="mb-5 text-xs font-medium uppercase tracking-[0.2em] text-muted">
            Fashionora
          </p>

          <h2 className="font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
            Editorial
            <br />
            <span className="italic text-muted">
              Workspace
            </span>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-7 text-muted">
            Manage articles, Web Stories, and editorial content
            from one place. Sign in to continue to your workspace.
          </p>

          <div className="mt-10 hidden items-center gap-3 lg:flex">
            <div className="h-px w-10 bg-ink" />

            <span className="text-xs text-muted">
              Fashion · Beauty · Culture
            </span>
          </div>
        </div>

        {/* Login Form */}
        <div className="w-full max-w-md lg:ml-auto">

          <div className="mb-8">
            <h3 className="text-2xl font-semibold tracking-tight">
              Sign in
            </h3>

            <p className="mt-2 text-sm text-muted">
              Enter your credentials to access the dashboard.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            autoComplete="off"
            className="space-y-6"
          >

            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-medium"
              >
                Username or email
              </label>

              <input
                id="username"
                ref={usernameInput}
                type="text"
                autoComplete="off"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="Enter username or email"
                className="w-full border border-line bg-paper px-4 py-3.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-ink"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  ref={passwordInput}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter password"
                  className="w-full border border-line bg-paper px-4 py-3.5 pr-16 text-sm text-ink outline-none transition placeholder:text-muted focus:border-ink"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted transition hover:text-ink"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="border border-line bg-stone px-4 py-3 text-sm text-ink">
                {error}
              </div>
            )}

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-night px-5 py-3.5 text-sm font-medium text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}

              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="mt-6 text-xs text-muted">
            Authorized editorial team members only.
          </p>
        </div>
      </section>
    </main>
  );
}
