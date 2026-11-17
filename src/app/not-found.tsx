import Link from "next/link";
import Container from "@/components/ui/Container";

export default function NotFound() {
  return (
    <main className="py-24 text-center md:py-36">
      <Container>
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Error 404</p>
        <h1 className="mt-4 font-display text-5xl leading-tight md:text-7xl">This page has wandered off</h1>
        <p className="mx-auto mt-4 max-w-sm text-[14px] text-muted">The page you are looking for is not here. Let us take you somewhere good.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="bg-ink px-6 py-3.5 text-[10px] font-medium uppercase tracking-[0.16em] text-paper transition hover:opacity-80">Back to home</Link>
          <Link href="/fashion" className="border border-ink px-6 py-3.5 text-[10px] font-medium uppercase tracking-[0.16em] transition hover:bg-ink hover:text-paper">Explore Fashion</Link>
        </div>
      </Container>
    </main>
  );
}
