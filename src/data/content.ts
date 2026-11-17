import { storyHref } from "@/lib/links";

export const editStories = {
  featured: {
    image: "/images/hero/cover_story.png",
    category: "Fashion",
    title: "Power dressing, redefined: the oversized suit returns",
    description:
      "A fresh perspective on modern tailoring, timeless silhouettes and effortless confidence.",
    href: storyHref("Power dressing, redefined: the oversized suit returns"),
  },

  sideStories: [
    {
      image: "/images/hero/edit_side.png",
      category: "Street Style",
      title: "The new rules of everyday dressing",
      description:
        "The street-style details making an impression this season.",
      href: storyHref("The new rules of everyday dressing"),
    },
    {
      image: "/images/hero/edit_side2.png",
      category: "Culture",
      title: "What everyone is wearing right now",
      description:
        "Discover the looks and ideas shaping contemporary style.",
    href: storyHref("What everyone is wearing right now"),
    },
  ],
};

export const magazineStories = [
  {
    image: "/images/magazine/fashion.png",
    category: "Fashion",
    title: "Denim, redefined for the modern wardrobe",
    description:
      "Discover the latest denim looks and effortless everyday styling.",
      href: "/fashion"
  },
  {
    image: "/images/magazine/beauty.png",
    category: "Beauty",
    title: "Soft glam: the beauty edit",
    href: "/beauty",
    description:
      "Fresh beauty inspiration, thoughtful details and timeless looks.",
  },
  {
    image: "/images/magazine/travel.png",
    category: "Travel",
    title: "The places, people and styles to discover",
    href: "/travel",
    description:
      "A closer look at the destinations shaping modern culture.",
  },
  {
    image: "/images/magazine/wellness.png",
    category: "Wellness",
    title: "The art of looking and feeling your best",
     href: "/wellness",
    description:
      "Everyday inspiration for a more thoughtful lifestyle.",
  },
];


export const trendingStories = [
  {
    image: "/images/hero/cover_story.png",
    category: "Fashion",
    title: "Why everyone is wearing wide trousers",
    imagePosition: "center 35%",
    href: storyHref("Why everyone is wearing wide trousers"),
    imageScale: 1.14,
  },
  {
    image: "/images/magazine/beauty.png",
    category: "Beauty",
    title: "The ten-minute glow routine",
    imagePosition: "center 45%",
    href: storyHref("The ten-minute glow routine"),
    imageScale: 1.2,
  },
  {
    image: "/images/hero/hero.png",
    category: "Travel",
    title: "Island Diary: a week off the grid",
    imagePosition: "center 35%",
    href: storyHref("Island Diary: a week off the grid"),
    imageScale: 1.12,
  },
  {
    image: "/images/magazine/horoscope.png",
    category: "Horoscope",
    title: "This week’s horoscope, by sign",
    imagePosition: "center",
    href: storyHref("This week’s horoscope, by sign"),
    imageScale: 1.15,
  },
  {
    image: "/images/magazine/wellness.png",
    category: "Wellness",
    title: "The art of feeling your best",
    imagePosition: "center",
    href: storyHref("The art of feeling your best"),
    imageScale: 1.12,
  },
];

export const essentialsStories = [
  {
    image: "/images/magazine/wellness.png",
    title: "Dresses",
    description: "Movement, colour, confidence",
   href: "/fashion", 
    imagePosition: "center",
  },
  {
    image: "/images/hero/edit_side2.png",
    title: "Sneakers",
    description: "Everyday pairs, edited",
   href: "/fashion", 
    imagePosition: "center",
  },
  {
    image: "/images/magazine/beauty.png",
    title: "Beauty",
    description: "Rituals, glow and gold",
    href: "/beauty",    
    imagePosition: "center",
  },
  {
    image: "/images/magazine/travel.png",
    title: "Bags",
    description: "The carry-alls worth keeping",
   href: "/fashion",  
    imagePosition: "center",
  },
];
export const brandPartnershipContent = {
  label: "For brands",
  title: "Be part of",
  italic: "the story.",
  description:
    "Partner with Fashionably to reach readers who discover through stories, not search ads. Editorial features, shoppable campaigns and AI-guided placements.",
  services: [
    "Sponsored editorials",
    "Web story campaigns",
    "Ask Fashionably recommendations",
  ],
  buttonText: "Become a partner",
  buttonHref: "/contact",
};

export const footerContent = {
  description: "Fashion, beauty and lifestyle, with honest reviews and an AI guide.",
  newsletter: {
    placeholder: "Email address",
    buttonText: "Subscribe",
  },
  columns: [
    {
      heading: "Explore",
      links: [
        { label: "Fashion", href: "/fashion" },
        { label: "Beauty", href: "/beauty" },
        { label: "Wellness", href: "/wellness" },
        { label: "City Guide", href: "/city-guide" },
      ],
    },
    {
      heading: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Brand Partnerships", href: "/brand-partnerships" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      heading: "Trust",
      links: [
        { label: "Privacy", href: "/privacy" },
        { label: "Affiliate Disclaimer", href: "/#disclosure" },
        { label: "How Reviews Work", href: "/how-reviews-work" },
      ],
    },
  ],
};

