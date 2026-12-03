import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Sign in | Fashionora",
  description: "Sign in to your Fashionora account.",
};

export default function LoginPage() {
  return (
    <main className="min-h-[70vh] bg-mist py-12 text-ink sm:py-16">
      <Container className="grid max-w-5xl gap-10 md:grid-cols-[1fr_0.85fr] md:items-center md:gap-16">
        <section>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
            Your Fashionora
          </p>
          <h1 className="mt-4 max-w-md font-display text-4xl leading-tight sm:text-5xl">
            Welcome back.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-muted">
            Sign in to keep your Fashionora experience close.
          </p>
        </section>

        <section className="border border-line bg-white p-6 sm:p-9">
          <h2 className="font-display text-2xl">Sign in</h2>
          <p className="mt-2 text-sm text-muted">
            Enter your email and password.
          </p>

          <form className="mt-7 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full border border-line bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-ink"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full border border-line bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-ink"
              />
            </div>
            <button
              type="button"
              className="w-full bg-night px-5 py-3.5 text-xs font-medium uppercase tracking-[0.12em] text-white transition hover:bg-neutral-700"
            >
              Sign in
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            New to Fashionora?{" "}
            <Link
              href="/register"
              className="font-medium text-ink underline underline-offset-4"
            >
              Create an account
            </Link>
          </p>
          <p className="mt-5 text-center text-xs text-muted">
            Account sign-in is a visual preview and is not active yet.
          </p>
        </section>
      </Container>
    </main>
  );
}
