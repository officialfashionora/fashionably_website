
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import ContactForm from "@/components/contact/ContactForm";
import SectionTabs from "@/components/ui/SectionTabs";
import StoryGrid from "@/components/fashion/StoryGrid";
import TrendingNow from "@/components/home/TrendingNow";
import WebStories from "@/components/home/WebStories";
import { menu } from "@/data/navigation";
import { categoryPages, infoPages } from "@/data/pages";
import { getRequestArticles } from "@/lib/serverArticleApi";

export const instant = false;

type Props = {
  params: Promise<{ slug: string }>;
};

// Fashion has its own page at /fashion, so it is left out here.
const sections = menu.filter((m) => m.href !== "/fashion");

export function generateStaticParams() {
  return [
    ...sections.map((m) => ({ slug: m.href.slice(1) })),
    ...Object.keys(infoPages).map((slug) => ({ slug })),
  ];
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const section = sections.find((m) => m.href === `/${slug}`);
  const info = infoPages[slug];

  if (section) {
    return {
      title: `${section.label} | Fashionora`,
      description: categoryPages[slug]?.text,
    };
  }

  if (info) {
    return {
      title: `${info.title} | Fashionora`,
      description: info.intro,
    };
  }

  return {};
}

export default function Page({ params }: Props) {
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
      <SectionPage params={params} />
    </Suspense>
  );
}

async function SectionPage({ params }: Props) {
  const { slug } = await params;

  const section = sections.find((m) => m.href === `/${slug}`);
  const info = infoPages[slug];

  if (!section && !info) notFound();

  if (section) {
    const description =
      categoryPages[slug]?.text ??
      `Stories, guides and ideas from ${section.label}.`;

    // Keep the existing special layouts for these sections.
    const feature =
      slug === "trending" ? (
        <TrendingNow />
      ) : slug === "web-stories" ? (
        <Suspense
          fallback={<div className="min-h-[320px]" aria-busy="true" />}
        >
          <WebStories />
        </Suspense>
      ) : null;

    let stories: {
      title: string;
      category: string;
      image: string;
      text: string;
      href: string;
    }[] = [];

    // Fetch regular section stories from the backend.
    if (!feature) {
      try {
        const articles = await getRequestArticles({
          category: section.label,
        });

        stories = articles.map((article: any) => ({
          title: article.title,
          category: article.tab ?? article.category,
          image: article.hero?.image ?? "",
          text: article.description ?? "",
          href: `/stories/${article.slug}`,
        }));
      } catch (error) {
        console.error("Failed to load section stories:", error);
      }
    }

    return (
      <main>
        <Container className="pt-12 text-center md:pt-16">
          <h1 className="font-display text-2xl uppercase tracking-wide md:text-3xl">
            {section.label}
          </h1>

          <p className="mt-3 text-[13px] text-muted">
            {description}
          </p>

          {section.children && (
            <div className="mt-10 md:mt-14">
              <SectionTabs item={section} active={section.href} />
            </div>
          )}
        </Container>

        {feature ?? (
          <Container className="py-10 md:py-14">
            {stories.length ? (
              <StoryGrid stories={stories} />
            ) : (
              <div className="border border-line px-6 py-14 text-center">
                <p className="font-display text-2xl">
                  Stories are on the way
                </p>

                <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted">
                  We are putting this section together. Meanwhile, explore
                  our {section.label} stories.
                </p>

                <Link
                  href={section.href}
                  className="mt-6 inline-block border border-ink px-6 py-3 text-[10px] font-medium uppercase tracking-[0.16em] transition hover:bg-ink hover:text-paper"
                >
                  Explore {section.label}
                </Link>
              </div>
            )}
          </Container>
        )}
      </main>
    );
  }

  return (
    <main className="py-16 md:py-24">
      <Container className="max-w-[720px]">
        <h1 className="font-display text-4xl leading-tight md:text-6xl">
          {info.title}
        </h1>

        <p className="mt-5 text-[15px] leading-relaxed text-muted">
          {info.intro}
        </p>

        {slug === "contact" ? (
          <ContactForm />
        ) : (
          <>
            <div className="mt-6 space-y-4 text-[14px] leading-[1.8] text-ink/80">
              {info.paragraphs?.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>

            {info.cta && (
              <Link
                href={info.cta.href}
                className="mt-8 inline-block bg-ink px-6 py-3.5 text-[10px] font-medium uppercase tracking-[0.16em] text-paper transition hover:opacity-80"
              >
                {info.cta.label}
              </Link>
            )}
          </>
        )}
      </Container>
    </main>
  );
}
