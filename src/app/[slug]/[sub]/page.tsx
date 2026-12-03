
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import SectionTabs from "@/components/ui/SectionTabs";
import StoryGrid from "@/components/fashion/StoryGrid";
import { menu } from "@/data/navigation";
import { getRequestArticles } from "@/lib/serverArticleApi";

export const instant = false;

type Props = {
  params: Promise<{ slug: string; sub: string }>;
};

function find(slug: string, sub: string) {
  const parent = menu.find((m) => m.href === `/${slug}`);
  const child = parent?.children?.find(
    (c) => c.href === `/${slug}/${sub}`
  );

  return parent && child ? { parent, child } : null;
}

// Fashion's sub-pages and Celeb Style have their own pages,
// so they are skipped here.
export function generateStaticParams() {
  return menu
    .filter((m) => m.href !== "/fashion")
    .flatMap((m) =>
      (m.children ?? [])
        .filter((c) => c.href.startsWith(`${m.href}/`))
        .map((c) => ({
          slug: m.href.slice(1),
          sub: c.href.split("/")[2],
        }))
    );
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug, sub } = await params;
  const f = find(slug, sub);

  return f
    ? {
      title: `${f.child.label} | ${f.parent.label} | Fashionora`,
      description: `Stories, guides and ideas from ${f.parent.label}: ${f.child.label}.`,
    }
    : {};
}

export default function SubPage({ params }: Props) {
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
      <SubPageContent params={params} />
    </Suspense>
  );
}

async function SubPageContent({ params }: Props) {
  const { slug, sub } = await params;
  const f = find(slug, sub);

  if (!f) notFound();

  const { parent, child } = f;

  let stories: {
    title: string;
    category: string;
    image: string;
    text: string;
    href: string;
  }[] = [];

  try {
    const articles = await getRequestArticles({
      category: parent.label,
      tab: child.label,
    });

    stories = articles.map((article: any) => ({
      title: article.title,
      category: article.tab ?? article.category,
      image: article.hero?.image ?? "",
      text: article.description ?? "",
      href: `/stories/${article.slug}`,
    }));
  } catch (error) {
    console.error("Failed to load subsection stories:", error);
  }

  return (
    <main>
      <Container className="pt-8 md:pt-10">
        <nav
          aria-label="Breadcrumb"
          className="text-[10px] text-muted"
        >
          <Link href="/" className="hover:text-ink">
            Home
          </Link>{" "}
          /{" "}
          <Link href={parent.href} className="hover:text-ink">
            {parent.label}
          </Link>{" "}
          / {child.label}
        </nav>

        <div className="pt-10 text-center md:pt-12">
          <h1 className="font-display text-2xl uppercase tracking-wide md:text-3xl">
            {child.label}
          </h1>

          <p className="mt-3 text-[13px] text-muted">
            Stories, guides and ideas from {parent.label}.
          </p>

          <div className="mt-10 md:mt-14">
            <SectionTabs item={parent} active={child.href} />
          </div>
        </div>
      </Container>

      <Container className="py-10 md:py-14">
        {stories.length ? (
          <StoryGrid stories={stories} />
        ) : (
          <div className="border border-line px-6 py-14 text-center">
            <p className="font-display text-2xl">
              Stories are on the way
            </p>

            <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted">
              We are putting this section together. Meanwhile, explore our{" "}
              {parent.label} stories.
            </p>

            <Link
              href={parent.href}
              className="mt-6 inline-block border border-ink px-6 py-3 text-[10px] font-medium uppercase tracking-[0.16em] transition hover:bg-ink hover:text-paper"
            >
              Explore {parent.label}
            </Link>
          </div>
        )}
      </Container>
    </main>
  );
}
