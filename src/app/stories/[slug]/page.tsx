
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import ArticleBody from "@/components/article/ArticleBody";
import ArticleViewTracker from "@/components/article/ArticleViewTracker";
import RelatedAffiliateProducts from "@/components/article/RelatedAffiliateProducts";
import WebStoryViewer, {
  type WebStorySlide,
} from "@/components/stories/WebStoryViewer";
import {
  allArticleSlugs,
  getArticleOrStory,
  type Article,
  type Block,
} from "@/data/articles";
import {
  getRequestArticleBySlug,
  getRequestArticles,
} from "@/lib/serverArticleApi";
import { menu } from "@/data/navigation";

export const instant = false;

type Props = {
  params: Promise<{ slug: string }>;
};

type BackendBlock = {
  type: string;
  heading?: string;
  text?: string;
  paragraphs?: string[];
  image?: string;
  alt?: string;
  caption?: string;
  images?: {
    image: string;
    alt?: string;
    caption?: string;
  }[];
  layout?: string;
  by?: string;
  label?: string;
};

type BackendArticle = {
  title: string;
  slug: string;
  category: string;
  tab?: string;
  description: string;
  author: string;
  publishedAt?: string;
  readTime: string;
  hero: {
    image: string;
    alt?: string;
    caption?: string;
    credit?: string;
  };
  blocks: BackendBlock[];
  products: {
    name: string;
    image: string;
    price?: string;
    link: string;
  }[];
  webStory?: boolean;
  storySlides?: WebStorySlide[];
};

type RelatedArticle = {
  title: string;
  slug: string;
  category: string;
  tab?: string;
  hero: { image: string };
};

type RelatedStory = {
  title: string;
  category: string;
  image: string;
  href: string;
};

type PageContent =
  | { kind: "article"; article: Article; trackViews: boolean }
  | { kind: "web-story"; story: BackendArticle };

const wrap = "mx-auto w-full max-w-[1000px] px-5 md:px-7";
const narrow = "mx-auto max-w-[680px]";

function isRelatedArticle(article: unknown): article is RelatedArticle {
  if (!article || typeof article !== "object") return false;
  const record = article as Record<string, unknown>;
  const hero = record.hero;

  return (
    typeof record.slug === "string" &&
    typeof record.title === "string" &&
    typeof record.category === "string" &&
    (record.tab === undefined || typeof record.tab === "string") &&
    typeof hero === "object" &&
    hero !== null &&
    typeof (hero as Record<string, unknown>).image === "string"
  );
}

export function generateStaticParams() {
  return allArticleSlugs().map((slug) => ({ slug }));
}

function convertBackendArticle(data: BackendArticle): Article {
  // Blank line in the editor = new paragraph
  const toParagraphs = (text?: string) =>
    (text || "").split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);

  const body: Block[] = data.blocks.flatMap((block): Block[] => {
    switch (block.type) {
      case "paragraph":
        return toParagraphs(block.text).map((text) => ({ type: "p", text }));

      case "heading":
        return [
          ...(block.heading ? [{ type: "h2" as const, text: block.heading }] : []),
          // body text of a heading block (was being dropped)
          ...toParagraphs(block.text).map((text) => ({ type: "p" as const, text })),
        ];

      case "quote":
        return block.text
          ? [{ type: "quote", text: block.text, by: block.by }]
          : [];

      case "image":
        return block.image
          ? [{ type: "wide", src: block.image, caption: block.caption || "" }]
          : [];

      case "imageGallery":
        return block.images?.length
          ? [{
            type: "pair",
            items: block.images.map((image) => ({
              src: image.image,
              caption: image.caption || image.alt || "",
            })),
          }]
          : [];

      case "splitSection":
        return block.image && (block.heading || block.text)
          ? [{
            type: "feature",
            src: block.image,
            caption: block.caption || "",
            label: block.label || "",          // no label = no eyebrow text
            title: block.heading || "",
            paragraphs: toParagraphs(block.text),
            layout: block.layout as "image-left" | "image-right" | undefined,
          }]
          : [];

      default:
        return [];
    }
  });

  const firstParagraph = body.findIndex((b) => b.type === "p");
  if (firstParagraph >= 0) {
    body[firstParagraph] = { ...body[firstParagraph], dropCap: true } as Block;
  }

  const date = data.publishedAt
    ? new Date(data.publishedAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    : "";

  return {
  slug: data.slug,
  tab: data.tab ?? data.category,
  section: data.category,
    title: data.title,
    intro: data.description,
    author: data.author,
    date,
    readTime: data.readTime,
    hero: {
      src: data.hero.image,
      caption: data.hero.caption || "",
    },
    body,
    products: data.products.map((product) => ({
      name: product.name,
      price: product.price || "",
      href: product.link || "#",
      src: product.image,
      zoom: 1,
      pos: "50% 50%",
    })),
  };
}


// The public API returns only published records; local articles remain a fallback.
async function getPageContent(slug: string): Promise<PageContent | null> {
  try {
    const backendArticle = await getRequestArticleBySlug(slug);

    if (backendArticle) {
      const article = backendArticle as BackendArticle;
      return article.webStory
        ? { kind: "web-story", story: article }
        : {
          kind: "article",
          article: convertBackendArticle(article),
          trackViews: true,
        };
    }
  } catch (error) {
    console.error("Failed to load article:", error);
  }

  const localArticle = getArticleOrStory(slug);
  return localArticle
    ? { kind: "article", article: localArticle, trackViews: false }
    : null;
}


// Generate the browser title and description.
export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const content = await getPageContent((await params).slug);
  const title =
    content?.kind === "web-story"
      ? content.story.title
      : content?.article.title;
  const description =
    content?.kind === "web-story"
      ? content.story.description
      : content?.article.intro;

  return title
    ? {
        title: `${title} | Fashionora`,
        description,
      }
    : {};
}

export default function ArticlePage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-[65vh] w-full max-w-[1000px] px-5 py-16 md:px-7">
          <div className="h-8 w-2/3 animate-pulse bg-mist" />
          <div className="mt-8 aspect-[16/9] animate-pulse bg-mist" />
          <div className="mx-auto mt-10 max-w-[680px] space-y-3">
            <div className="h-4 animate-pulse bg-mist" />
            <div className="h-4 animate-pulse bg-mist" />
            <div className="h-4 w-4/5 animate-pulse bg-mist" />
          </div>
        </main>
      }
    >
      <ArticlePageContent params={params} />
    </Suspense>
  );
}

async function ArticlePageContent({ params }: Props) {
  const content = await getPageContent((await params).slug);

  if (!content) notFound();

  if (content.kind === "web-story") {
    const storySlides = content.story.storySlides?.filter(
      (slide) => slide.image
    );
    const slides =
      storySlides?.length
        ? storySlides
        : content.story.hero.image
          ? [
            {
              image: content.story.hero.image,
              alt: content.story.hero.alt,
              heading: content.story.title,
            },
          ]
          : [];

    if (slides.length === 0) notFound();

    return (
      <WebStoryViewer
        story={{
          title: content.story.title,
          description: content.story.description,
          slides,
        }}
      />
    );
  }

  const a = content.article;

  // Find the article's actual category and subcategory in the navigation.
  const parentCategory = menu.find(
    (item) => item.label === a.section
  );

  const childCategory = parentCategory?.children?.find(
    (child) => child.label === a.tab
  );

  // Fetch related stories from the article's category.
  let related: RelatedStory[] = [];

  try {
    const relatedArticles: unknown[] = await getRequestArticles({
      category: a.section,
      limit: 10,
    });

    related = relatedArticles
      .filter(isRelatedArticle)
      .filter((article) => article.slug !== a.slug)
      .slice(0, 3)
      .map((article) => ({
        title: article.title,
        category: article.tab ?? article.category,
        image: article.hero.image,
        href: `/stories/${article.slug}`,
      }));
  } catch (error) {
    console.error("Failed to load related stories:", error);
  }

  return (
    <main className="pb-16">
      {content.trackViews && <ArticleViewTracker slug={a.slug} />}

      {/* HEADER */}
      <div className={`${wrap} pt-6`}>
        <nav
          aria-label="Breadcrumb"
          className="text-[10px] text-muted"
        >
          <Link href="/" className="hover:text-ink">
            Home
          </Link>

          {parentCategory && (
            <>
              {" / "}
              <Link
                href={parentCategory.href}
                className="hover:text-ink"
              >
                {parentCategory.label}
              </Link>
            </>
          )}

          {childCategory && (
            <>
              {" / "}
              <Link
                href={childCategory.href}
                className="hover:text-ink"
              >
                {childCategory.label}
              </Link>
            </>
          )}

          {" / "}
          <span>{a.title}</span>
        </nav>

        <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.14em]">
          {a.section}
        </p>

        <h1 className="mt-3 max-w-[11em] font-display text-4xl leading-[1.05] md:text-6xl">
          {a.title}
        </h1>

        <p className="mt-5 max-w-lg text-[14px] leading-relaxed text-muted md:text-base">
          {a.intro}
        </p>

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-b border-line pb-5 text-[11px] text-muted">
          <span className="font-semibold text-ink">
            By {a.author}
          </span>

          <span>Published {a.date}</span>

          <span>{a.readTime}</span>
        </div>

        {/* HERO IMAGE */}
        <figure className="mt-8">
          <div className="relative aspect-[16/9] overflow-hidden bg-line md:aspect-[2/1]">
            <Image
              src={a.hero.src}
              alt={a.title}
              fill
              unoptimized
              className="object-cover object-[50%_35%]"
            />
          </div>

          <figcaption className="mt-2 text-[10px] leading-snug text-muted">
            {a.hero.caption}
          </figcaption>
        </figure>
      </div>

      {/* ARTICLE BODY */}
      <div className={`${wrap} mt-10 md:mt-14`}>
        <ArticleBody blocks={a.body} />
      </div>

      {/* GET THE LOOK */}
      <div className={`${wrap} mt-10`}>
        <div className={narrow}>
          {/* GET THE LOOK */}
          {a.products.length > 0 && (
            <div className="mt-8">
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-display text-3xl">
                  Get the Look
                </h2>

                <p className="text-[9px] text-muted">
                  Affiliate links · we may earn a commission
                </p>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 md:gap-5">
                {a.products.map((p) => (
                  <div key={p.name}>
                    <Link
                      href={p.href}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="group block"
                    >
                      <div
                        role="img"
                        aria-label={p.name}
                        className="aspect-square bg-line bg-no-repeat transition duration-500 group-hover:opacity-90"
                        style={{
                          backgroundImage: `url(${p.src})`,
                          backgroundSize:
                            p.zoom > 1
                              ? `${p.zoom * 100}% auto`
                              : "cover",
                          backgroundPosition: p.pos,
                        }}
                      />
                    </Link>

                    <p className="mt-2 text-[11px] leading-tight md:text-[12px]">
                      {p.name}
                    </p>

                    <p className="text-[11px] text-muted">
                      {p.price}
                    </p>

                    <Link
                      href={p.href}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="mt-1.5 inline-block text-[10px] font-semibold underline underline-offset-2"
                    >
                      Shop Now ↗
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <RelatedAffiliateProducts category={a.section} />

      {/* RELATED STORIES */}
      {related.length > 0 && (
        <div className={`${wrap} mt-16 border-t border-ink pt-8`}>
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl md:text-4xl">
              Related stories
            </h2>

            <Link
              href="/fashion/celeb-style"
              className="text-[10px] uppercase tracking-[0.12em]"
            >
              View all stories
            </Link>
          </div>

          <div className="-mx-5 mt-6 flex gap-3 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
            {related.map((s) => (
              <Link
                key={s.title}
                href={s.href}
                className="group block w-[62%] shrink-0 md:w-auto"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-line">
                  <Image
                    src={s.image}
                    alt={s.title}
                    fill
                    unoptimized
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>

                <p className="mt-3 text-[9px] uppercase tracking-[0.14em] text-muted">
                  {s.category}
                </p>

                <h3 className="mt-1 font-display text-xl leading-snug">
                  {s.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      )}

    </main>
  );
}
