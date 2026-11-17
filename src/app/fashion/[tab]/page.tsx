import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import FashionTabs from "@/components/fashion/FashionTabs";
import StoryGrid from "@/components/fashion/StoryGrid";
import { fashionStories, type FashionTab } from "@/data/fashion";

type Props = { params: Promise<{ tab: string }> };

const tabs: Record<string, { name: FashionTab; text: string }> = {
  "how-to": { name: "How To", text: "Practical styling ideas you can use today." },
  trends: { name: "Trends", text: "The silhouettes, colours and details shaping the season." },
  "fashion-news": { name: "Fashion News", text: "What is happening in the world of fashion." },
};

export function generateStaticParams() {
  return Object.keys(tabs).map((tab) => ({ tab }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = tabs[(await params).tab];
  return t ? { title: `${t.name} | Fashionably`, description: t.text } : {};
}

export default async function FashionTabPage({ params }: Props) {
  const t = tabs[(await params).tab];
  if (!t) notFound();

  const stories = fashionStories.filter((s) => s.tab === t.name);

  return (
    <main>
      <Container className="pt-12 text-center md:pt-16">
        <h1 className="font-display text-2xl uppercase tracking-wide md:text-3xl">{t.name}</h1>
        <p className="mt-3 text-[13px] text-muted">{t.text}</p>
        <div className="mt-10 md:mt-14">
          <FashionTabs active={t.name} />
        </div>
      </Container>
      <Container className="py-10 md:py-14">
        <StoryGrid stories={stories} />
      </Container>
    </main>
  );
}