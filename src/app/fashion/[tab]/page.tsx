import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import FashionTabs from "@/components/fashion/FashionTabs";
import StoryGrid from "@/components/fashion/StoryGrid";
import { getRequestArticles } from "@/lib/serverArticleApi";

export const instant = false;
type Props = {
  params: Promise<{ tab: string }>;
};

const tabs: Record<string, { name: string; text: string }> = {
  "how-to": {
    name: "How To",
    text: "Practical styling ideas you can use today.",
  },
  trends: {
    name: "Trends",
    text: "The silhouettes, colours and details shaping the season.",
  },
  "fashion-news": {
    name: "Fashion News",
    text: "What is happening in the world of fashion.",
  },
};

export function generateStaticParams() {
  return Object.keys(tabs).map((tab) => ({ tab }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = tabs[(await params).tab];

  return t
    ? { title: `${t.name} | Fashionora`, description: t.text }
    : {};
}

export default function FashionTabPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="min-h-[65vh] animate-pulse bg-white" aria-busy="true">
          <Container className="py-16">
            <div className="mx-auto h-8 w-48 bg-mist" />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              <div className="aspect-[4/3] bg-mist md:col-span-2" />
              <div className="aspect-[4/5] bg-mist" />
              <div className="aspect-[4/5] bg-mist" />
            </div>
          </Container>
        </main>
      }
    >
      <FashionTabContent params={params} />
    </Suspense>
  );
}

async function FashionTabContent({ params }: Props) {
  const t = tabs[(await params).tab];

  if (!t) notFound();


let stories = [];

try {
  const articles = await getRequestArticles({
    category: "Fashion",
    tab: t.name,
  });

  stories = articles.map((article: any) => ({
    title: article.title,
    category: article.tab ?? article.category,
    image: article.hero?.image ?? "",
    text: article.description ?? "",
    href: `/stories/${article.slug}`,
  }));
} catch (error) {
  console.error("Failed to load Fashion stories:", error);
}


  return (
    <main>
      <Container className="pt-12 text-center md:pt-16">
        <h1 className="font-display text-2xl uppercase tracking-wide md:text-3xl">
          {t.name}
        </h1>

        <p className="mt-3 text-[13px] text-muted">{t.text}</p>

        <div className="mt-10 md:mt-14">
          <FashionTabs active={t.name as any} />
        </div>
      </Container>

      <Container className="py-10 md:py-14">
        <StoryGrid stories={stories} />
      </Container>
    </main>
  );
}
