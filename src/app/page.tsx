
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import StoryCard from "@/components/ui/StoryCard";
import Hero from "@/components/home/Hero";
import { editStories, magazineStories } from "@/data/content";
import TrendingNow from "@/components/home/TrendingNow";
import AskFashionablyAI from "@/components/home/AskFashionablyAI";
import WebStories from "@/components/home/WebStories";
import CuratedPicks from "@/components/home/CuratedPicks";
import Essentials from "@/components/home/Essentials";
import NewsletterCTA from "@/components/home/NewsletterCTA";
import FindItNearby from "@/components/home/FindItNearby";


export default function Home() {
  return (
    <main>
      <Hero />

      {/* THE FASHIONABLY EDIT */}
      <section id="edit" className="py-12 md:py-16">
        <Container>
          <SectionHeading
            title="The Fashionably"
            italic="Edit"
            note="Three stories we are reading this week."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.45fr_1fr] md:gap-8">
            {/* Featured Story */}
            <StoryCard
              {...editStories.featured}
              variant="feature"
            />

            {/* Side Stories */}
            <div className="grid grid-cols-2 gap-4 md:flex md:flex-col md:gap-8">
              {editStories.sideStories.map((story) => (
                <StoryCard
                  key={story.title}
                  {...story}
                  variant="compact"
                />
              ))}
            </div>
          </div>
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

          <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-5">
            {magazineStories.map((story) => (
              <StoryCard
                key={story.category}
                {...story}
                variant="magazine"
              />
            ))}
          </div>
        </Container>
      </section>
      {/* TRENDING NOW */}
      <TrendingNow />
      {/* ASK FASHIONABLY AI */}
      <AskFashionablyAI />
      {/* WEB STORIES */}
      <WebStories />
      {/* CURATED PICKS */}
      <CuratedPicks />
      {/* THE ESSENTIALS */}
      <Essentials />
      {/* FIND IT NEARBY */}
      <FindItNearby />
      {/* BE PART OF THE STORY */}
      <NewsletterCTA />
    </main>
  );
}
