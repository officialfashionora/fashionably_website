export const categories = [
  "Fashion", "Beauty", "Wellness", "Pageants", "Relationships", "Celebs",
  "Travel", "Trending", "Horoscope", "Web Stories", "Photos",
];

export const slug = (name: string) =>
  name === "Celebs"
    ? "/fashion/celeb-style"
    : "/" + name.toLowerCase().replace(/\s+/g, "-");