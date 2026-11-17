export type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Builds a menu item. Sub-pages get the address /parent/child unless an override is given.
function make(label: string, children: string[] = [], overrides: Record<string, string> = {}): NavItem {
  const href = "/" + slug(label);
  return {
    label,
    href,
    children: children.length
      ? children.map((c) => ({ label: c, href: overrides[c] ?? `${href}/${slug(c)}` }))
      : undefined,
  };
}

export const menu: NavItem[] = [
  make("Fashion", ["Celeb Style", "How To", "Trends", "Fashion News"]),
  make("Beauty", ["Hair", "Skin", "Make Up", "Celeb Look", "Products", "DIY", "Beauty Awards 2026"]),
  make("Wellness", ["Diet", "Weight Loss", "Home Remedies", "Gynaec", "Fitness", "De-stress", "Health", "Mental Health", "Standstrong"]),
  make("Pageants", ["Miss India", "Miss Diva", "Mr India", "Miss World", "Miss Supranational", "Miss Cosmo", "Others", "Contestants"]),
  make("Relationships", ["Love & Relationships", "Friends & Family", "Parenting", "Pets"]),
  // Celeb Style already has its own page under Fashion, so reuse it instead of making a duplicate
  make("Celebs", ["Indian", "International", "Celeb Style", "Celeb Look"], { "Celeb Style": "/fashion/celeb-style" }),
  make("Travel", ["Domestic", "International", "Must See"]),
  make("Trending", ["Achievers", "In The News", "#ActAgainstAbuse", "Opinion", "Beautiful Indians 2024", "Research"]),
  make("Horoscope"),
  make("Web Stories"),
  make("Photos"),
];