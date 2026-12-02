
import Image from "next/image";
import Reveal from "@/components/ui/Reveal";

type ArticleBlock = {
  type: string;
  heading?: string;
  text?: string;
  image?: string;
  alt?: string;
  caption?: string;
  credit?: string;
  images?: {
    image?: string;
    alt?: string;
    caption?: string;
    src?: string;
  }[];
  layout?: "image-left" | "image-right";
  by?: string;
  label?: string;

  // Legacy article fields
  src?: string;
  title?: string;
  dropCap?: boolean;
  items?: { src: string; caption: string }[];
  paragraphs?: string[];
};

const narrow = "mx-auto max-w-[560px]";
const caption = "mt-2 text-[10px] leading-snug text-muted";
const dropCap =
  "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[64px] first-letter:leading-[0.8]";

function Photo({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  if (!src) return null;

  return (
    <div className={`relative overflow-hidden bg-line ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        className="object-cover"
      />
    </div>
  );
}

export default function ArticleBody({
  blocks,
}: {
  blocks: ArticleBlock[];
}) {
  return (
    <div className="space-y-5 md:space-y-6">
      {blocks.map((b, i) => {
        // Paragraph: supports both new and old content
        if (b.type === "paragraph" || b.type === "p") {
          return (
            <p
              key={i}
              className={`${narrow} text-[15px] leading-[1.8] text-ink/85 ${
                b.dropCap ? dropCap : ""
              }`}
            >
              {b.text}
            </p>
          );
        }

        // Heading
        if (b.type === "heading" || b.type === "h2") {
          return (
            <h2
              key={i}
              className={`${narrow} pt-2 font-display text-3xl leading-tight md:text-4xl`}
            >
              {b.heading || b.text}
            </h2>
          );
        }

        // Quote
        if (b.type === "quote") {
          return (
            <blockquote
              key={i}
              className={`${narrow} border-l border-ink pl-5 md:pl-6`}
            >
              <p className="font-display text-xl italic leading-snug md:text-2xl">
                “{b.text}”
              </p>

              {b.by && (
                <footer className="mt-3 text-[10px] uppercase tracking-[0.1em] text-muted">
                  {b.by}
                </footer>
              )}
            </blockquote>
          );
        }

        // Single image
        if (b.type === "image") {
          const src = b.image || b.src || "";

          return (
            <Reveal key={i} className="pt-4">
              <figure>
                <Photo
                  src={src}
                  alt={b.alt || b.caption || ""}
                  className="aspect-[16/9] md:aspect-[2/1]"
                />
                {b.caption && (
                  <figcaption className={caption}>
                    {b.caption}
                    {b.credit && ` · ${b.credit}`}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          );
        }

        // Multiple images
        if (b.type === "imageGallery" || b.type === "pair") {
          const galleryImages =
            b.images?.map((item) => ({
              src: item.image || item.src || "",
              alt: item.alt || item.caption || "",
              caption: item.caption || "",
            })) ||
            b.items?.map((item) => ({
              src: item.src,
              alt: item.caption,
              caption: item.caption,
            })) ||
            [];

          return (
            <Reveal
              key={i}
              className="grid grid-cols-2 gap-3 pt-4 md:gap-5"
            >
              {galleryImages.map((photo, index) => (
                <figure key={`${i}-${index}`}>
                  <Photo
                    src={photo.src}
                    alt={photo.alt}
                    className="aspect-[5/4]"
                  />
                  {photo.caption && (
                    <figcaption className={caption}>
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </Reveal>
          );
        }

        // Split section: image + editorial text
        if (b.type === "splitSection" || b.type === "feature") {
          const image = b.image || b.src || "";
          const heading = b.heading || b.title || "";

          return (
            <Reveal
              key={i}
              className={`grid items-center gap-6 py-3 md:grid-cols-2 md:gap-12 md:py-6 ${
                b.layout === "image-right" ? "md:[&>figure]:order-2" : ""
              }`}
            >
              <figure>
                <Photo
                  src={image}
                  alt={b.alt || heading}
                  className="aspect-[4/5]"
                />
                {b.caption && (
                  <figcaption className={caption}>
                    {b.caption}
                    {b.credit && ` · ${b.credit}`}
                  </figcaption>
                )}
              </figure>

              <div>
                {b.label && (
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em]">
                    {b.label}
                    </p>
                )}

                {heading && (
                  <h2 className="mt-3 font-display text-4xl leading-[1.05] md:text-5xl">
                    {heading}
                  </h2>
                )}

                <span className="my-5 block h-px w-8 bg-ink" />

                <div className="space-y-4 text-[14px] leading-[1.8] text-ink/80">
                  {b.text && <p>{b.text}</p>}
                  {b.paragraphs?.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </Reveal>
          );
        }

        // Legacy image block fallback
        if (b.src) {
          return (
            <Reveal key={i} className="pt-4">
              <figure>
                <Photo
                  src={b.src}
                  alt={b.caption || ""}
                  className="aspect-[16/9] md:aspect-[2/1]"
                />
                {b.caption && (
                  <figcaption className={caption}>
                    {b.caption}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          );
        }

        return null;
      })}
    </div>
  );
}
