import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Create an account | Fashionora",
  description: "Create your Fashionora account.",
};

export default function RegisterPage() {
  return (
    <main className="min-h-[70vh] bg-mist py-12 text-ink sm:py-16">
      <Container className="grid max-w-5xl gap-10 md:grid-cols-[1fr_0.9fr] md:items-center md:gap-16">
        <section>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
            Join Fashionora
          </p>
          <h1 className="mt-4 max-w-md font-display text-4xl leading-tight sm:text-5xl">
            Make it yours.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-muted">
            Create an account to make your Fashionora experience personal.
          </p>
        </section>

        <section className="border border-line bg-white p-6 sm:p-9">
          <h2 className="font-display text-2xl">Create your account</h2>
          <p className="mt-2 text-sm text-muted">
            Add your details to get started.
          </p>

          <form className="mt-7 space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                className="w-full border border-line bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-ink"
              />
            </div>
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
                autoComplete="new-password"
                placeholder="Create a password"
                className="w-full border border-line bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-ink"
              />
            </div>
            <button
              type="button"
              className="w-full bg-night px-5 py-3.5 text-xs font-medium uppercase tracking-[0.12em] text-white transition hover:bg-neutral-700"
            >
              Create account
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-ink underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
          <p className="mt-5 text-center text-xs text-muted">
            Account registration is a visual preview and is not active yet.
          </p>
        </section>
      </Container>
    </main>
  );
}
