import { fashionStories } from "./fashion";
import { categoryPages, StoryItem } from "./pages";
import { slugify } from "@/lib/links";
import { editStories, magazineStories, trendingStories } from "./content";

export type Block =
  | { type: "p"; text: string; dropCap?: boolean }
  | { type: "h2"; text: string }
  | { type: "quote"; text: string; by?: string }
  | { type: "pair"; items: { src: string; caption: string }[] }
  | { type: "feature"; src: string; caption: string; label: string; title: string; paragraphs: string[]; layout?: "image-left" | "image-right" }
  | { type: "wide"; src: string; caption: string };

export type Product = { name: string; price: string; href: string; src: string; zoom: number; pos: string };

export type Article = {
  slug: string;
  tab: string;
  section: string;
  title: string;
  intro: string;
  author: string;
  date: string;
  readTime: string;
  hero: { src: string; caption: string };
  body: Block[];
  products: Product[];
};

export const articles: Article[] = [
  {
    slug: "red-carpet-looks",
    tab: "Celeb Style",
    section: "Celeb Style",
    title: "The red carpet looks everyone is talking about",
    intro:
      "From sculpted ballgowns to quiet tailoring, these are the silhouettes that stopped the cameras this season, and the details you can borrow for your own wardrobe.",
    author: "[Author name]",
    date: "7 November 2026",
    readTime: "6 min read",
    hero: {
      src: "/images/celeb-style/red_carpet.png",
      caption: "A sculpted tulle ballgown makes its entrance on the red carpet. Photo: [credit / agency]",
    },
    body: [
      { type: "p", dropCap: true, text: "Some red carpet moments are over before the flashbulbs fade. Others travel. This season the looks that did were not the loudest, but the most deliberate: a gown with a clear idea, worn by someone who understood exactly what it was saying." },
      { type: "p", text: "We look at the dress that dominated the conversation, why it worked and, most usefully, how to take its best ideas into everyday dressing." },
      { type: "h2", text: "The Story Behind the Look" },
      { type: "p", text: "The gown arrived with little warning and a great deal of intent. [Celebrity name] worked with her stylist for weeks on a silhouette that could hold its own against a wall of photographers: fitted through the bodice, then released into a wide, floor-sweeping skirt that made the carpet itself part of the picture." },
      { type: "p", text: "It was a considered return to old-school glamour. Rather than lean on trend, the team chose a classic ballgown shape and updated it with modern restraint: a muted palette, fine surface detail and nothing competing for attention." },
      { type: "quote", text: "The best red carpet looks feel inevitable. You cannot imagine anyone else in them.", by: "[Stylist name], celebrity stylist" },
      { type: "p", text: "The reaction was immediate. Within hours the gown was being compared with the great carpet entrances of previous decades, and fashion editors were already tracking its influence on the season ahead." },
      {
        type: "pair",
        items: [
          { src: "/images/celeb-style/red_carpet.png", caption: "The silhouette. A fitted bodice gives way to a sweeping, layered skirt." },
          { src: "/images/celeb-style/accessories.png", caption: "The finishing touch. Bold jewellery keeps a soft palette from feeling flat." },
        ],
      },
      {
        type: "feature",
        src: "/images/celeb-style/accessories.png",
        caption: "Emerald and diamond jewellery, shown close up. Photo: [credit / agency]",
        label: "The details",
        title: "The Details That Make It Special",
        paragraphs: [
          "On camera, the look reads as a single sweep of colour. Up close, it is built from small, deliberate decisions. Layers of fine tulle give the skirt volume without weight, so it moves rather than sits, and a matte finish keeps the flashbulbs from bleaching out the detail.",
          "Fine beading is gathered at the bodice, drawing the eye upward and leaving the skirt clean. Bold jewellery then does what a soft palette cannot: it adds depth, contrast and a little drama.",
          "Hair was swept back and the lip kept neutral and glossy, so everything quiet could let the gown lead.",
        ],
      },
      {
        type: "wide",
        src: "/images/fashion/inspired.png",
        caption: "The same idea, differently dressed. A rich silk drape with one strong accessory follows the same formula. Photo: [credit / agency]",
      },
    ],
    // zoom enlarges the photo, pos picks which part shows. Replace href with your affiliate links.
    products: [
      { name: "Emerald drop earrings", price: "₹2,490", href: "#", src: "/images/celeb-style/accessories.png", zoom: 1.8, pos: "15% 40%" },
      { name: "Emerald cocktail ring", price: "₹1,890", href: "#", src: "/images/celeb-style/accessories.png", zoom: 3, pos: "88% 88%" },
      { name: "Layered tulle midi skirt", price: "₹5,900", href: "#", src: "/images/celeb-style/red_carpet.png", zoom: 1.6, pos: "50% 90%" },
    ],
  },


  {
    slug: "7-sari-styling-ideas-that-bring-a-modern-touch-to-festive-dressing",
    tab: "How To",
    section: "Sari Styling",
    title: "7 Sari Styling Ideas That Bring a Modern Touch to Festive Dressing",
    intro:
      "From contemporary drapes to statement accessories, discover seven fresh ways to make the timeless sari your own. Explore modern silhouettes, beautiful details and styling ideas for every occasion.",
    author: "[Author name]",
    date: "16 November 2026",
    readTime: "5 min read",

    hero: {
      src: "/images/fashion/sari.png",
      caption:
        "A contemporary take on traditional sari dressing. Photo: [credit / agency]",
    },

    body: [
      {
        type: "p",
        dropCap: true,
        text: "The sari has always been more than a garment. It is a canvas for personal expression, a celebration of craftsmanship and a silhouette that continues to evolve with every generation. Today, a fresh approach to draping, styling and accessorising is giving this timeless classic a modern identity.",
      },
      {
        type: "p",
        text: "From sculptural pleats to unexpected blouse combinations, the new ways to wear a sari are about finding a balance between tradition and individuality. Here are seven ideas worth taking inspiration from.",
      },
      {
        type: "h2",
        text: "The Art of Modern Sari Styling",
      },
      {
        type: "p",
        text: "Start with the drape. A neatly structured silhouette creates a polished appearance, while softer, fluid pleats bring movement and ease. Experiment with the pallu placement to create a look that feels distinctive without losing the elegance of the traditional sari.",
      },
      {
        type: "p",
        text: "Blouses offer another opportunity to experiment. Structured shoulders, contemporary necklines and interesting sleeve details can completely change the character of a familiar sari.",
      },
      {
        type: "quote",
        text: "The most beautiful styling choices are the ones that make a traditional look feel entirely your own.",
        by: "Fashionora Style Notes",
      },
      {
        type: "p",
        text: "For festive occasions, consider pairing understated fabrics with statement jewellery. The contrast creates a thoughtful finish without making the overall look feel overwhelming.",
      },
      {
        type: "pair",
        items: [
          {
            src: "/images/fashion/sari.png",
            caption: "The modern drape. A traditional silhouette with a contemporary attitude.",
          },
          {
            src: "/images/celeb-style/accessories.png",
            caption: "The finishing touch. Statement jewellery adds character to the look.",
          },
        ],
      },
      {
        type: "feature",
        src: "/images/celeb-style/accessories.png",
        caption: "Jewellery details that bring a festive outfit together. Photo: [credit / agency]",
        label: "The finishing touches",
        title: "Accessories That Make the Look",
        paragraphs: [
          "Jewellery can define the mood of an entire outfit. Traditional temple pieces bring heritage and richness, while contemporary statement earrings create a more understated modern finish.",
          "Choose one focal accessory and let it lead the look. A striking necklace, sculptural earrings or an elegant cocktail ring can add just the right amount of detail.",
          "Keep the rest of the styling considered. A balanced combination of jewellery, hair and makeup allows the sari to remain the centrepiece.",
        ],
      },
      {
        type: "wide",
        src: "/images/fashion/inspired.png",
        caption: "A fresh interpretation of traditional occasion dressing. Photo: [credit / agency]",
      },
      {
        type: "h2",
        text: "Seven Ways to Refresh Your Sari Look",
      },
      {
        type: "p",
        text: "Experiment with a statement blouse, try a belt to define the waist, explore contemporary draping, pair traditional silk with modern jewellery, introduce contrasting textures, keep accessories minimal for an elegant finish, or choose an unexpected colour combination. Small styling decisions can make a familiar silhouette feel completely new.",
      },
    ],

    products: [
      {
        name: "Statement earrings",
        price: "₹2,490",
        href: "#",
        src: "/images/celeb-style/accessories.png",
        zoom: 1.8,
        pos: "15% 40%",
      },
      {
        name: "Festive sari",
        price: "₹5,900",
        href: "#",
        src: "/images/fashion/sari.png",
        zoom: 1.2,
        pos: "50% 50%",
      },
      {
        name: "Cocktail ring",
        price: "₹1,890",
        href: "#",
        src: "/images/celeb-style/accessories.png",
        zoom: 3,
        pos: "88% 88%",
      },
    ],
  },

];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);

type CombinedStory = StoryItem & {
  tab?: string;
};

const fromHome: CombinedStory[] = [
  editStories.featured,
  ...editStories.sideStories,
  ...magazineStories,
  ...trendingStories,
].map((s) => ({
  category: s.category,
  title: s.title,
  text: "description" in s ? s.description : "A closer look at one of this week's most-read stories.",
  image: s.image,
  href: "#",
  tab: s.category,
}));

const allStories = (): CombinedStory[] => [
  ...fashionStories,
  ...Object.values(categoryPages).flatMap((c) => c.stories ?? []),
  ...fromHome,
];
export const allArticleSlugs = () => [
  ...new Set([
    ...articles.map((a) => a.slug),
    ...allStories().map((s) => slugify(s.title)),
  ]),
];

export function getArticleOrStory(slug: string): Article | undefined {
  // First, check whether a complete article already exists.
  const full = getArticle(slug);
  if (full) return full;

  // Otherwise, find the matching story card.
  const s = allStories().find((x) => slugify(x.title) === slug);
  if (!s) return undefined;

  // Build an article using the existing article template.
  return {
    slug,
    tab: s.tab ?? s.category,
    section: s.category,
    title: s.title,
    intro: s.text,
    author: "[Author name]",
    date: "16 November 2026",
    readTime: "4 min read",
    hero: {
      src: s.image,
      caption: "Photo: [credit / agency]",
    },
    body: [
      {
        type: "p",
        dropCap: true,
        text: s.text,
      },
      {
        type: "h2",
        text: "What to Know",
      },
      {
        type: "p",
        text: `${s.text} [Placeholder: the full story text will go here.]`,
      },
      {
        type: "wide",
        src: s.image,
        caption: "Photo: [credit / agency]",
      },
    ],
    products: articles[0].products,
  };
}
