import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import type { Block } from "@/data/articles";

const narrow = "mx-auto max-w-[560px]";
const caption = "mt-2 text-[10px] leading-snug text-muted";
const dropCap =
  "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[64px] first-letter:leading-[0.8]";

function Photo({ src, alt, className }: { src: string; alt: string; className: string }) {
  return (
    <div className={`relative overflow-hidden bg-line ${className}`}>
      <Image src={src} alt={alt} fill unoptimized className="object-cover" />
    </div>
  );
}

export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-6 md:space-y-8">
      {blocks.map((b, i) => {
        if (b.type === "p")
          return (
            <p key={i} className={`${narrow} text-[15px] leading-[1.8] text-ink/85 ${b.dropCap ? dropCap : ""}`}>
              {b.text}
            </p>
          );

        if (b.type === "h2")
          return (
            <h2 key={i} className={`${narrow} pt-6 font-display text-3xl leading-tight md:text-4xl`}>
              {b.text}
            </h2>
          );

        if (b.type === "quote")
          return (
            <blockquote key={i} className={`${narrow} border-l border-ink pl-5 md:pl-6`}>
              <p className="font-display text-xl italic leading-snug md:text-2xl">“{b.text}”</p>
              <footer className="mt-3 text-[10px] uppercase tracking-[0.1em] text-muted">{b.by}</footer>
            </blockquote>
          );

        if (b.type === "pair")
          return (
            <Reveal key={i} className="grid grid-cols-2 gap-3 pt-4 md:gap-5">
              {b.items.map((p) => (
                <figure key={p.caption}>
                  <Photo src={p.src} alt={p.caption} className="aspect-[5/4]" />
                  <figcaption className={caption}>{p.caption}</figcaption>
                </figure>
              ))}
            </Reveal>
          );

        if (b.type === "feature")
          return (
            <Reveal key={i} className="grid items-center gap-8 py-6 md:grid-cols-2 md:gap-14 md:py-10">
              <figure>
                <Photo src={b.src} alt={b.title} className="aspect-[4/5]" />
                <figcaption className={caption}>{b.caption}</figcaption>
              </figure>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em]">{b.label}</p>
                <h2 className="mt-3 font-display text-4xl leading-[1.05] md:text-5xl">{b.title}</h2>
                <span className="my-5 block h-px w-8 bg-ink" />
                <div className="space-y-4 text-[14px] leading-[1.8] text-ink/80">
                  {b.paragraphs.map((t) => <p key={t}>{t}</p>)}
                </div>
              </div>
            </Reveal>
          );

        return (
          <Reveal key={i} className="pt-4">
            <figure>
              <Photo src={b.src} alt={b.caption} className="aspect-[16/9] md:aspect-[2/1]" />
              <figcaption className={caption}>{b.caption}</figcaption>
            </figure>
          </Reveal>
        );
      })}
    </div>
  );
}