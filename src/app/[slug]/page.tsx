import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import SectionTabs from "@/components/ui/SectionTabs";
import StoryGrid from "@/components/fashion/StoryGrid";
import TrendingNow from "@/components/home/TrendingNow";
import WebStories from "@/components/home/WebStories";
import { menu } from "@/data/navigation";
import { categoryPages, infoPages } from "@/data/pages";

export const instant = false;
type Props = { params: Promise<{ slug: string }> };

// Fashion has its own page at /fashion, so it is left out here
const sections = menu.filter((m) => m.href !== "/fashion");

export function generateStaticParams() {
  return [...sections.map((m) => ({ slug: m.href.slice(1) })), ...Object.keys(infoPages).map((slug) => ({ slug }))];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = sections.find((m) => m.href === `/${slug}`);
  const i = infoPages[slug];
  if (s) return { title: `${s.label} | Fashionably`, description: categoryPages[slug]?.text };
  if (i) return { title: `${i.title} | Fashionably`, description: i.intro };
  return {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const section = sections.find((m) => m.href === `/${slug}`);
  const info = infoPages[slug];
  if (!section && !info) notFound();

  if (section) {
    const c = categoryPages[slug];
    const feature = slug === "trending" ? <TrendingNow /> : slug === "web-stories" ? <WebStories /> : null;

    return (
      <main>
        <Container className="pt-12 text-center md:pt-16">
          <h1 className="font-display text-2xl uppercase tracking-wide md:text-3xl">{section.label}</h1>
          <p className="mt-3 text-[13px] text-muted">{c?.text ?? `Stories, guides and ideas from ${section.label}.`}</p>
          {section.children && (
            <div className="mt-10 md:mt-14">
              <SectionTabs item={section} active={section.href} />
            </div>
          )}
        </Container>

        {feature ?? (
          <Container className="py-10 md:py-14">
            {c?.stories ? (
              <StoryGrid stories={c.stories} />
            ) : (
              <div className="border border-line px-6 py-14 text-center">
                <p className="font-display text-2xl">Stories are on the way</p>
                <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted">We are putting this section together. Meanwhile, explore our fashion stories.</p>
                <Link href="/fashion" className="mt-6 inline-block border border-ink px-6 py-3 text-[10px] font-medium uppercase tracking-[0.16em] transition hover:bg-ink hover:text-paper">
                  Explore Fashion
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
        <h1 className="font-display text-4xl leading-tight md:text-6xl">{info.title}</h1>
        <p className="mt-5 text-[15px] leading-relaxed text-muted">{info.intro}</p>
        <div className="mt-6 space-y-4 text-[14px] leading-[1.8] text-ink/80">
          {info.paragraphs?.map((t) => <p key={t}>{t}</p>)}
        </div>
        {info.cta && (
          <Link href={info.cta.href} className="mt-8 inline-block bg-ink px-6 py-3.5 text-[10px] font-medium uppercase tracking-[0.16em] text-paper transition hover:opacity-80">
            {info.cta.label}
          </Link>
        )}
      </Container>
    </main>
  );
}