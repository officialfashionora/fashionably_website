import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import StoryCard from "@/components/ui/StoryCard";
import Hero from "@/components/home/Hero";
import TrendingNow from "@/components/home/TrendingNow";
import WebStories from "@/components/home/WebStories";
import CuratedPicks from "@/components/home/CuratedPicks";
import FashionoraOwnedProducts from "@/components/home/FashionoraOwnedProducts";
import NewsletterCTA from "@/components/home/NewsletterCTA";
import FindItNearby from "@/components/home/FindItNearby";
import { getRequestArticles } from "@/lib/serverArticleApi";

import { Suspense } from "react";

export const instant = false;

export default async function Home() {
  let editStories: any[] = [];
  let magazineStories: any[] = [];

  try {
    const [featuredArticles, allArticles, latestCategoryArticles] =
      await Promise.all([
        getRequestArticles({ featured: true, limit: 3 }),
getRequestArticles({ limit: 3 }),
getRequestArticles({ latestPerCategory: true }),
      ]);

    // Exclude Web Stories from normal homepage editorial sections.
    const editorialArticles = allArticles.filter(
      (article: any) =>
        !article.webStory && article.hero?.image
    );

    // Keep only featured editorial articles.
    const featuredEditorial = featuredArticles.filter(
      (article: any) =>
        !article.webStory && article.hero?.image
    );

    // Use the featured article first, then fill the remaining
    // two cards with other recent editorial articles.
    const featuredSlugs = new Set(
      featuredEditorial.map((article: any) => article.slug)
    );

    const editArticles = [
      ...featuredEditorial,
      ...editorialArticles.filter(
        (article: any) => !featuredSlugs.has(article.slug)
      ),
    ].slice(0, 3);

    editStories = editArticles.map((article: any) => ({
      image: article.hero.image,
      category: article.tab ?? article.category,
      title: article.title,
      description: article.description ?? "",
      href: `/stories/${article.slug}`,
    }));
magazineStories = latestCategoryArticles.map(
  (article: any) => ({
    image: article.hero.image,
    category: article.category,
    title: article.title,
    description: article.description ?? "",
    href: `/stories/${article.slug}`,
  })
);

// TEMPORARY DEBUG LOG
console.log(
  "HOMEPAGE IMAGE URLS:",
  editStories.map((story) => story.image),
  magazineStories.map((story) => story.image)
);

} catch (error) {
  console.error("Failed to load homepage articles:", error);
}

  return (
    <main>
      <Suspense
        fallback={<div className="min-h-[560px] md:min-h-[680px]" />}
      >
        <Hero />
      </Suspense>

      {/* THE FASHIONORA EDIT */}
      <section id="edit" className="py-12 md:py-16">
        <Container>
          <SectionHeading
            title="The Fashionora"
            italic="Edit"
            note="Three stories we are reading this week."
          />

          {editStories.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.45fr_1fr] md:gap-8">
              <StoryCard
                {...editStories[0]}
                variant="feature"
              />

              <div className="grid grid-cols-2 gap-4 md:flex md:flex-col md:gap-8">
                {editStories.slice(1, 3).map((story) => (
                  <StoryCard
                    key={story.title}
                    {...story}
                    variant="compact"
                  />
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* EXPLORE THE MAGAZINE */}
      <section id="magazine" className="border-t border-line py-12 md:py-16">
        <Container>
          <SectionHeading
            title="Explore the"
            italic="Magazine"
            note="Discover stories across fashion, beauty, travel and wellness."
          />

          <div className="grid grid-flow-col auto-cols-[75%] grid-rows-1 gap-4 overflow-x-auto pb-4 sm:auto-cols-[45%] md:auto-cols-[calc((100%-3.75rem)/4)] md:gap-5">
            {magazineStories.map((story: any) => (
              <StoryCard
                key={story.href}
                {...story}
                variant="magazine"
              />
            ))}
          </div>
        </Container>
      </section>

      <TrendingNow />
      <Suspense
        fallback={<div className="min-h-[320px]" aria-busy="true" />}
      >
        <WebStories />
      </Suspense>
      <FashionoraOwnedProducts />
      <CuratedPicks />
      <FindItNearby />
      <NewsletterCTA />
    </main>
  );
}
