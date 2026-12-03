
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import FashionTabs from "@/components/fashion/FashionTabs";
import { getRequestArticles } from "@/lib/serverArticleApi";

export const instant = false;

export const metadata: Metadata = {
  title: "Celeb Style | Fashionora",
  description:
    "Celebrity outfits, red carpet moments and styling inspiration.",
};

export default function CelebStylePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[65vh] animate-pulse bg-white" aria-busy="true">
          <div className="mx-auto max-w-[1320px] px-5 py-16 md:px-7">
            <div className="mx-auto h-8 w-48 bg-mist" />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              <div className="aspect-[4/3] bg-mist md:col-span-2" />
              <div className="aspect-[4/5] bg-mist" />
              <div className="aspect-[4/5] bg-mist" />
            </div>
          </div>
        </main>
      }
    >
      <CelebStyleContent />
    </Suspense>
  );
}

async function CelebStyleContent() {
  let looks: any[] = [];

  try {
    const articles = await getRequestArticles({
      category: "Fashion",
      tab: "Celeb Style",
    });

    looks = articles
      .filter((article: any) => article.pieces)
      .map((article: any) => ({
        title: article.title,
        category: article.tab ?? article.category,
        image: article.hero?.image ?? "",
        text: article.description ?? "",
        href: `/stories/${article.slug}`,
        pieces: article.pieces,
      }));
  } catch (error) {
    console.error("Failed to load Celeb Style stories:", error);
  }

  return (
    <main>
      {/* TITLE + TABS */}
      <Container className="pt-12 text-center md:pt-16">
        <h1 className="font-display text-2xl uppercase tracking-wide md:text-3xl">
          Celeb Style
        </h1>

        <p className="mt-3 text-[13px] text-muted">
          Celebrity outfits, red carpet moments and styling inspiration.
        </p>

        <div className="mt-10 md:mt-14">
          <FashionTabs active="Celeb Style" />
        </div>
      </Container>

      {/* LOOKS */}
      <Container className="py-10 md:py-14">
        <div className="grid grid-cols-1 gap-x-5 gap-y-10 md:grid-cols-12 md:gap-y-14">
          {looks.map((l, i) => {
            const wide =
              (i % 2 === 0) === (Math.floor(i / 2) % 2 === 0);

            return (
              <Reveal
                key={`${l.title}-${i}`}
                delay={(i % 2) * 120}
                className={wide ? "md:col-span-8" : "md:col-span-4"}
              >
                <Link href={l.href} className="group block">
                  <div
                    className={`relative overflow-hidden bg-line ${
                      wide
                        ? "aspect-[4/3] md:aspect-[2/1]"
                        : "aspect-[4/5] md:aspect-square"
                    }`}
                  >
                    {l.image && (
                      <Image
                        src={l.image}
                        alt={l.title}
                        fill
                        quality={90}
                        sizes={
                          wide
                            ? "(min-width: 768px) 66vw, 100vw"
                            : "(min-width: 768px) 33vw, 100vw"
                        }
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    )}
                  </div>

                  <p className="mt-3 text-[9px] uppercase tracking-[0.14em] text-muted">
                    {l.category}
                  </p>

                  <h2 className="mt-1.5 max-w-md font-display text-xl leading-snug md:text-2xl">
                    {l.title}
                  </h2>

                  <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-muted md:text-[13px]">
                    {l.text}
                  </p>
                </Link>

                <Link
                  href={l.href}
                  className="mt-3 inline-block border-b border-line pb-0.5 text-[11px] transition hover:border-ink"
                >
                  Shop the look · {l.pieces} pieces ↗
                </Link>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/fashion#stories"
            className="inline-block border border-ink px-8 py-3.5 text-[10px] font-medium uppercase tracking-[0.18em] transition hover:bg-ink hover:text-paper"
          >
            View all stories
          </Link>
        </div>
      </Container>

    </main>
  );
}
