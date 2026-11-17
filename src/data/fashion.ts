import { storyHref } from "@/lib/links";

export const fashionTabs = ["All Stories", "Celeb Style", "How To", "Trends", "Fashion News"] as const;
export type FashionTab = (typeof fashionTabs)[number];

 const rawStories = [
  {
    category: "Sari Styling", tab: "How To", image: "/images/fashion/sari.png", href:"#",
    title: "7 Sari Styling Ideas That Bring a Modern Touch to Festive Dressing",
    text: "From contemporary drapes to statement accessories, discover fresh ways to make a traditional silhouette your own.",
  },
  {
    category: "Wardrobe Essentials", tab: "How To", image: "/images/fashion/white_shirt.png", href: "#",
    title: "The White Shirt, Reimagined: 5 Ways to Wear a Timeless Classic",
    text: "One wardrobe staple, endless possibilities. Explore effortless combinations that work from morning to evening.",
  },
  {
    category: "Style Notes", tab: "Trends", image: "/images/fashion/monochrome.png", href: "#",
    title: "The Art of Monochrome: Why One Colour Makes a Statement",
    text: "Explore how contrasting textures, thoughtful layers and subtle details create a beautifully balanced look.",
  },
  {
    category: "Fashion Trends", tab: "Trends", image: "/images/fashion/power_dressing.png", href: "#",
    title: "Power Dressing, Revisited: The New Rules of Tailoring",
    text: "Relaxed silhouettes and refined details are giving classic tailoring a fresh perspective.",
  },
  {
    category: "Occasion Style", tab: "Celeb Style", image: "/images/fashion/red_dress.png", href: "#",
    title: "Beyond the Little Black Dress: Evening Looks That Stand Out",
    text: "Discover elegant silhouettes, striking details and styling ideas for your next special occasion.",
  },
  {
    category: "Accessories", tab: "Fashion News", image: "/images/fashion/accessories.png", href: "#",
    title: "The Finishing Touch: Accessories That Transform an Outfit",
    text: "From sculptural jewellery to statement bags, discover the details that bring an entire look together.",
  },
  {
    category: "Red carpet", tab: "Celeb Style", image: "/images/celeb-style/red_carpet.png", href: "/stories/red-carpet-looks", pieces: 3,
    title: "The red carpet looks everyone is talking about",
    text: "From sculpted ballgowns to quiet tailoring, the silhouettes that stopped the cameras this season.",
  },
  {
    category: "Accessories", tab: "Celeb Style", image: "/images/celeb-style/accessories.png", href: "#", pieces: 4,
    title: "The statement accessories celebrities love",
    text: "Emerald chokers, cocktail rings and bold earrings: the pieces that finish a celebrity look.",
  },
  {
    category: "Style breakdown", tab: "Celeb Style", image: "/images/fashion/style.png", href: "#", pieces: 4,
    title: "How to recreate an effortless celebrity look",
    text: "Oversized tailoring, simple jewellery and one strong accessory, broken down step by step.",
  },
  {
    category: "Celebrity inspired", tab: "Celeb Style", image: "/images/fashion/inspired.png", href: "#", pieces: 5,
    title: "6 celebrity-inspired saree looks to try",
    text: "Six ways to wear the saree, from classic silks to modern drapes, inspired by celebrity moments.",
  },
];
// any story whose href is "#" opens its own article page
export const fashionStories = rawStories.map((s) => ({ ...s, href: s.href === "#" ? storyHref(s.title) : s.href }));