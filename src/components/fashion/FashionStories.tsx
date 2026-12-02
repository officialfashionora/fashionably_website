
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Container from "@/components/ui/Container";
import { getArticles } from "@/lib/api";
import FashionTabs from "./FashionTabs";

const FIRST = 6;

type FashionStory = {
  slug: string;
  title: string;
  category: string;
  image: string;
  text: string;
  href: string;
};

export default function FashionStories() {
  const [showAll, setShowAll] = useState(false);
  const [list, setList] = useState<FashionStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadStories() {
      try {
        const articles = await getArticles({
          category: "Fashion",
          limit: 100,
        });

        const stories = articles
          .filter(
            (article: any) =>
              !article.webStory && article.hero?.image
          )
          .map((article: any) => ({
            slug: article.slug,
            title: article.title,
            category: article.tab ?? article.category,
            image: article.hero.image,
            text: article.description ?? "",
            href: `/stories/${article.slug}`,
          }));

        if (active) {
          setList(stories);
        }
      } catch (error) {
        console.error("Failed to load Fashion stories:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadStories();

    return () => {
      active = false;
    };
  }, []);

  const visible = showAll ? list : list.slice(0, FIRST);

  return (
    <section id="stories" className="py-10 md:py-16">
      <Container>
        {/* TABS */}
        <div className="mb-10">
          <FashionTabs active="All Stories" />
        </div>

        <h2 className="font-display text-4xl leading-none md:text-5xl">
          The World of Fashion
        </h2>

        <p className="mt-3 mb-8 text-[13px] text-muted md:mb-10 md:text-sm">
          Fresh perspectives, inspiring looks and stories worth discovering.
        </p>

        {loading ? (
          <p className="py-10 text-center text-sm text-muted">
            Loading fashion stories...
          </p>
        ) : (
          <>
            <div className="rise grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-12">
              {visible.map((s, i) => (
                <Link
                  key={s.slug}
                  href={s.href}
                  className={`group block ${i >= FIRST ? "rise" : ""}`}
                  style={
                    i >= FIRST
                      ? { animationDelay: `${(i - FIRST) * 150}ms` }
                      : undefined
                  }
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-line">
                    <Image
                      src={s.image}
                      alt={s.title}
                      fill
                      quality={90}
                      sizes="(min-width: 768px) 33vw, 50vw"
                      unoptimized
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>

                  <h3 className="mt-1.5 font-display text-[17px] leading-snug md:text-2xl">
                    {s.title}
                  </h3>

                  <p className="mt-2 hidden text-[13px] leading-relaxed text-muted sm:block md:text-sm">
                    {s.text}
                  </p>
                </Link>
              ))}
            </div>

            {list.length === 0 && (
              <p className="py-10 text-center text-sm text-muted">
                No fashion stories available right now.
              </p>
            )}

            {list.length > FIRST && (
              <div className="mt-12 text-center md:mt-16">
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="inline-block border border-ink px-8 py-3.5 text-[10px] font-medium uppercase tracking-[0.18em] transition hover:bg-ink hover:text-paper"
                >
                  {showAll ? "Show fewer" : "View all stories"}
                </button>
              </div>
            )}
          </>
        )}
      </Container>
    </section>
  );
}
