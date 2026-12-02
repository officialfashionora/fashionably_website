
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { getHomeData } from "@/lib/api";

export default async function Hero() {
  const homeData = await getHomeData();

  const { featuredTitle, featuredDescription } = homeData.data;

  return (
    <section className="relative flex min-h-[560px] items-end overflow-hidden text-white md:min-h-[680px]">
      <Image
        src="/images/hero/hero.png"
        alt="Model in a sheer black outfit under stone arches"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[50%_35%]"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

      <Container className="hero-content relative w-full pb-10 md:pb-16">
        <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.12em]">
          The Autumn Edit · Cover Story
        </p>

        <h1 className="max-w-[5.6em] font-display text-5xl leading-[0.95] md:text-7xl">
          {featuredTitle}
        </h1>

        <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/90">
          {featuredDescription}
        </p>

        <Link
          href="#edit"
          className="mt-6 inline-block bg-ink px-5 py-3 text-[10px] font-medium uppercase tracking-[0.12em] text-paper transition hover:opacity-80"
        >
          Discover Fashionora →
        </Link>
      </Container>
    </section>
  );
}
