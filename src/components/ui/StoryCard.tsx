
import Image from "next/image";
import Link from "next/link";

type StoryCardProps = {
  image: string;
  category: string;
  title: string;
  description: string;
  href?: string;
  variant?: "feature" | "compact" | "magazine";
};

export default function StoryCard({
  image,
  category,
  title,
  description,
  href,
  variant = "feature",
}: StoryCardProps) {
  // Normalize Windows-style image paths.
  const imageSrc = image.replace(/\\/g, "/");

  const content = (
    <>
      <div
        className={`relative overflow-hidden bg-mist ${
          variant === "feature"
            ? "aspect-[4/5]"
            : variant === "magazine"
              ? "aspect-[3/4]"
              : "aspect-[4/3]"
        }`}
      >
        <Image
          src={imageSrc}
          alt={title}
          fill
          unoptimized
          priority={variant === "feature"}
          sizes={
            variant === "feature"
              ? "(max-width: 768px) 100vw, 55vw"
              : "(max-width: 768px) 45vw, 30vw"
          }
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <p className="mt-2 text-[9px] font-medium uppercase tracking-[0.1em] text-muted">
        {category}
      </p>

      <h3
        className={`mt-1 font-display leading-tight ${
          variant === "feature"
            ? "text-xl md:text-3xl"
            : "text-base md:text-xl"
        }`}
      >
        {title}
      </h3>

      <p className="mt-1 text-[10px] leading-relaxed text-muted md:text-xs">
        {description}
      </p>

      {href && (
        <span className="mt-3 inline-block border-b border-ink pb-1 text-[9px] font-medium uppercase tracking-[0.12em] transition-opacity group-hover:opacity-50">
          Read Story →
        </span>
      )}
    </>
  );

  return (
    <article className="group min-w-0">
      {href ? (
        <Link
          href={href}
          className="block"
          aria-label={`Read ${title}`}
        >
          {content}
        </Link>
      ) : (
        content
      )}
    </article>
  );
}
