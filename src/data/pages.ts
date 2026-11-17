export type StoryItem = { category: string; title: string; text: string; image: string; href: string };

type CategoryPage = {
  label: string;
  title: string;
  text: string;
  image: string;
  tone?: "dark" | "light";
  stories?: StoryItem[];
};

// The 10 navbar categories other than Fashion (Fashion has its own page).
export const categoryPages: Record<string, CategoryPage> = {
  beauty: {
    label: "The Beauty Edit", title: "Rituals, Glow and Gold",
    text: "Skincare, makeup and the details that make beauty personal.",
    image: "/images/magazine/beauty.png",
    stories: [
      { category: "Skin", title: "Soft power: the new skin ritual", text: "Glossy, healthy and effortless: what experts actually do.", image: "/images/magazine/beauty.png", href: "#" },
      { category: "Jewellery", title: "Gold, pearls and bare skin", text: "Layering jewellery for the modern minimalist.", image: "/images/celeb-style/accessories.png", href: "#" },
    ],
  },
  wellness: {
    label: "The Wellness Edit", title: "Move to Feel Good",
    text: "Gentler routines for mind and body that actually last.",
    image: "/images/magazine/wellness.png", tone: "light",
    stories: [
      { category: "Movement", title: "Move to feel good, not to punish", text: "A gentler approach to routines that last.", image: "/images/magazine/wellness.png", href: "#" },
    ],
  },
  travel: {
    label: "Travel & Culture", title: "Places Worth the Journey",
    text: "Slow trips, where to stay and what to bring home.",
    image: "/images/magazine/travel.png",
    stories: [
      { category: "Travel", title: "Three slow days among terracotta walls", text: "Where to stay, what to wear and what to bring home.", image: "/images/magazine/travel.png", href: "#" },
    ],
  },
  celebs: {
    label: "Celebs", title: "Style and Stories",
    text: "The people shaping how we dress, in their own looks.",
    image: "/images/celeb-style/red_carpet.png",
    stories: [
      { category: "Red carpet", title: "The red carpet looks everyone is talking about", text: "The silhouettes that stopped the cameras this season.", image: "/images/celeb-style/red_carpet.png", href: "/stories/red-carpet-looks" },
    ],
  },
  pageants: { label: "Pageants", title: "Crowns and the People Behind Them", text: "Stories from the stage and the preparation behind it.", image: "/images/magazine/fashion.png" },
  relationships: { label: "Relationships", title: "Love, Family and Friends", text: "Honest, useful reads on the people in our lives.", image: "/images/hero/edit_side2.png" },
  horoscope: { label: "Horoscope", title: "Your Week Ahead", text: "Weekly guidance, sign by sign.", image: "/images/magazine/horoscope.png" },
  trending: { label: "Trending", title: "What Readers Are Opening", text: "The stories everyone is reading right now.", image: "/images/hero/hero.png" },
    "web-stories": {
    label: "Web Stories", title: "Swipe-sized Looks and Rituals", text: "Quick visual stories you can read in a minute.", image: "/images/magazine/fashion.png",
    stories: [
      { category: "Web Story", title: "Sneaker Edits", text: "Everyday sneakers, edited into easy looks.", image: "/images/hero/edit_side2.png", href: "#" },
      { category: "Web Story", title: "Summer Glow", text: "Light, bright beauty for warm days.", image: "/images/magazine/beauty.png", href: "#" },
      { category: "Web Story", title: "Island Diary", text: "Soft, easy dressing for a slow island week.", image: "/images/magazine/travel.png", href: "#" },
      { category: "Web Story", title: "Celeb Morning", text: "How the stars start their day.", image: "/images/magazine/horoscope.png", href: "#" },
      { category: "Web Story", title: "Yoga", text: "A gentle practice for body and mind.", image: "/images/magazine/wellness.png", href: "#" },
    ],
  },
  photos: { label: "Photos", title: "Galleries and Campaigns", text: "Photo-led features from the world of fashion and culture.", image: "/images/hero/edit_side.png" },
};

type InfoPage = { title: string; intro: string; paragraphs?: string[]; cta?: { label: string; href: string } };

// Footer pages, plus the pages for Search, Login and Profile.
// The wording is placeholder text. Replace it with your real copy, especially privacy and reviews.
export const infoPages: Record<string, InfoPage> = {
  about: { title: "About Us", intro: "Fashionably is a fashion, beauty and lifestyle publication with honest recommendations and an AI guide.", paragraphs: ["Stories come first. Product recommendations support the stories, and every affiliate link is clearly labelled."] },
  "brand-partnerships": { title: "Brand Partnerships", intro: "Partner with Fashionably to reach readers who discover through stories, not search ads.", paragraphs: ["We offer sponsored editorials, web story campaigns and AI-guided placements. Paid content is always labelled."], cta: { label: "Get in touch", href: "/contact" } },
  contact: { title: "Contact", intro: "Questions, feedback or partnership ideas? We would love to hear from you.", paragraphs: ["A contact form and email address will be added here."] },
  privacy: { title: "Privacy", intro: "We collect only the data we need, for purposes we explain clearly.", paragraphs: ["The full privacy policy will be published here before launch."] },
  "how-reviews-work": { title: "How Reviews Work", intro: "We only publish genuine reviews from real readers.", paragraphs: ["Reviews are never invented or paid for, and sponsored or gifted products are always disclosed."] },
  "city-guide": { title: "City Guide", intro: "Boutiques, beauty destinations and lifestyle stores worth the trip.", cta: { label: "Try Find it nearby", href: "/#nearby" } },
  search: { title: "Search", intro: "Search is coming soon.", cta: { label: "Ask Fashionably AI instead", href: "/#ask" } },
  login: { title: "Login / Signup", intro: "Accounts are coming soon.", cta: { label: "Back to home", href: "/" } },
  profile: { title: "Profile", intro: "Your profile will appear here once accounts are live.", cta: { label: "Back to home", href: "/" } },
};