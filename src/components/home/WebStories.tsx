import Link from "next/link";
import { connection } from "next/server";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { getArticles } from "@/lib/api";

type PublicWebStory = {
  slug: string;
  title: string;
  description?: string;
  status?: string;
  webStory?: boolean;
  hero?: {
    image?: string;
    alt?: string;
  };
  storySlides?: {
    image?: string;
  }[];
};

export default async function WebStories() {
  let stories: PublicWebStory[] = [];
  let unavailable = false;

  await connection();

  try {
    const result = await getArticles({ webStory: true, limit: 8 });
    stories = (Array.isArray(result) ? result : []).filter(
      (story: PublicWebStory) =>
        story.webStory === true && story.status === "published"
    );
  } catch (error) {
    console.error("Failed to load published Web Stories:", error);
    unavailable = true;
  }

  return (
    <section className="border-t border-line py-12 md:py-16">
      <Container>
        <SectionHeading
          title="Web"
          italic="Stories"
          note="Discover the latest stories in a visual, swipe-friendly format."
        />

        {stories.length > 0 ? (
          <div className="grid grid-flow-col auto-cols-[56%] gap-4 overflow-x-auto pb-5 sm:auto-cols-[38%] md:auto-cols-[calc((100%-5rem)/6)] md:gap-5">
            {stories.map((story) => (
              <Link
                key={story.slug}
                href={`/stories/${encodeURIComponent(story.slug)}`}
                className="group relative block aspect-[9/16] overflow-hidden bg-mist"
                aria-label={`Read Web Story: ${story.title}`}
              >
                {story.hero?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={story.hero.image}
                    alt={story.hero.alt || story.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center font-display text-5xl text-muted">
                    F.
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/75">
                    {story.storySlides?.length || 0} slides
                  </p>
                  <h3 className="mt-2 line-clamp-3 font-display text-xl leading-tight md:text-2xl">
                    {story.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-8 text-sm text-muted">
            {unavailable
              ? "Web Stories are temporarily unavailable."
              : "No published Web Stories yet."}
          </p>
        )}
      </Container>
    </section>
  );
}
