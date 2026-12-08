import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import CustomerAuthForm from "@/components/auth/CustomerAuthForm";
import { getSafeCustomerReturnTo } from "@/lib/customerReturnTo";

export const metadata: Metadata = {
  title: "Sign in | Fashionora",
  description: "Sign in to your Fashionora account.",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const returnTo = getSafeCustomerReturnTo(next);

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

        <CustomerAuthForm mode="login" returnTo={returnTo} />
      </Container>
    </main>
  );
}
