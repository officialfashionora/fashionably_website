import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import FashionStories from "@/components/fashion/FashionStories";

export const metadata: Metadata = {
  title: "Fashion | Fashionably",
  description: "Fresh perspectives, inspiring looks and fashion stories worth discovering.",
};

export default function FashionPage() {
  return (
    <main>
      <PageHero
        label="The Fashion Edit"
        title="The New Language of Modern Dressing"
        text="Discover the silhouettes, details and fresh perspectives redefining the way we dress."
        cta="Explore the story"
        href="#stories"
        image="/images/fashion/fashion_hero.png"
        alt="Model in a sculptural black pleated dress"
      />

    <FashionStories />
    </main>
  );
}