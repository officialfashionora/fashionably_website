
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { getArticles } from "@/lib/api";

type TrendingStory = {
  slug: string;
  title: string;
  category: string;
  image: string;
  href: string;
};

type TrendingArticle = {
  slug?: string;
  title?: string;
  category?: string;
  tab?: string;
  webStory?: boolean;
  hero?: { image?: string };
};

export default function TrendingNow() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [stories, setStories] = useState<TrendingStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadTrendingStories() {
      try {
        const articles: TrendingArticle[] = await getArticles({
          trending: true,
          limit: 5,
        });

        const trending = articles
          .filter(
            (
              article
            ): article is TrendingArticle & {
              slug: string;
              title: string;
              hero: { image: string };
            } =>
              !article.webStory &&
              typeof article.slug === "string" &&
              typeof article.title === "string" &&
              typeof article.hero?.image === "string" &&
              article.hero.image.length > 0
          )
          .map((article) => ({
            slug: article.slug,
            title: article.title,
            category: article.tab ?? article.category ?? "",
            image: article.hero.image,
            href: `/stories/${article.slug}`,
          }));

        if (active) {
          setStories(trending);
        }
      } catch (error) {
        console.error("Failed to load trending stories:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTrendingStories();

    return () => {
      active = false;
    };
  }, []);

  const scroll = (direction: number) => {
    const slider = sliderRef.current;
    if (!slider) return;

    const firstCard = slider.querySelector("article");
    if (!firstCard) return;

    const gap = 16;
    const cardWidth = firstCard.getBoundingClientRect().width;

    slider.scrollBy({
      left: direction * (cardWidth + gap),
      behavior: "smooth",
    });
  };

  return (
    <section className="border-t border-line bg-paper py-10 sm:py-12 md:py-16">
      <Container>
        {/* SECTION HEADING */}
        <div className="mb-6 flex items-center justify-between border-t border-ink pt-4 sm:mb-8 md:mb-9">
          <h2 className="font-display text-[32px] leading-none tracking-tight sm:text-4xl md:text-6xl">
            Trending <i>now</i>
          </h2>

          <div className="flex shrink-0 gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Previous stories"
              className="flex h-8 w-8 items-center justify-center border border-ink text-sm transition-colors duration-200 hover:bg-ink hover:text-white sm:h-10 sm:w-10 md:h-11 md:w-11"
            >
              ←
            </button>

            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Next stories"
              className="flex h-8 w-8 items-center justify-center border border-ink text-sm transition-colors duration-200 hover:bg-ink hover:text-white sm:h-10 sm:w-10 md:h-11 md:w-11"
            >
              →
            </button>
          </div>
        </div>

        {/* TRENDING STORIES */}
        {loading ? (
          <p className="py-10 text-center text-sm text-muted">
            Loading trending stories...
          </p>
        ) : stories.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">
            No trending stories available right now.
          </p>
        ) : (
          <div
            ref={sliderRef}
            className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-7 sm:px-7 md:mx-0 md:px-0"
          >
            {stories.map((story, index) => (
              <article
                key={story.slug}
                className="group w-[82%] shrink-0 snap-start sm:w-[43%] md:w-[30%] lg:w-[22%]"
              >
                <Link href={story.href} className="block">
                  {/* STORY IMAGE */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-mist">
                    <Image
                      src={story.image}
                      alt={story.title}
                      fill
                      priority={index === 0}
                      unoptimized
                      sizes="(max-width: 640px) 82vw, (max-width: 1024px) 43vw, 22vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>

                  {/* CATEGORY */}
                  <p className="mt-2.5 text-[9px] font-medium uppercase tracking-[0.1em] text-muted sm:mt-3">
                    {story.category}
                  </p>

                  {/* STORY TITLE */}
                  <h3 className="mt-1 font-display text-[19px] leading-[1.15] sm:text-xl md:text-[23px]">
                    {story.title}
                  </h3>
                </Link>
              </article>
            ))}
          </div>
        )}

        {/* BOTTOM DIVIDER */}
        <div className="mt-7 border-b border-ink sm:mt-9 md:mt-10" />
      </Container>
    </section>
  );
}
