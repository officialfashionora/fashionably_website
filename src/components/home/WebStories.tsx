import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import { storyHref } from "@/lib/links";

// pos picks which part of the photo is visible: "left% top%". 50% 50% is the centre.
const stories = [
  { title: "Sneaker Edits", src: "/images/hero/edit_side2.png", pos: "50% 60%" },
  { title: "Summer Glow", src: "/images/magazine/beauty.png", pos: "50% 40%" },
  { title: "Island Diary", src: "/images/magazine/travel.png", pos: "50% 30%" },
  { title: "Celeb Morning", src: "/images/magazine/horoscope.png", pos: "50% 40%" },
  { title: "Yoga", src: "/images/magazine/wellness.png", pos: "50% 40%" },
];

export default function WebStories() {
  return (
    <section id="stories" className="py-14 md:py-20">
      <Container>
        <Reveal>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl leading-none md:text-6xl">
              Web <i>Stories</i>
            </h2>
            <p className="max-w-xs text-sm text-muted">Swipe-sized looks, rituals and escapes.</p>
          </div>
        </Reveal>

        <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-5 md:gap-4 md:overflow-visible md:px-0">
          {stories.map((s, i) => (
            <Reveal key={s.title} delay={i * 120} className="w-[68%] shrink-0 snap-start md:w-auto">
              <Link href={storyHref(s.title)} className="group relative block aspect-[3/4] overflow-hidden bg-line text-white">
                <Image
                  src={s.src}
                  alt={s.title}
                  fill
                  unoptimized
                  className="object-cover transition duration-700 group-hover:scale-105"
                  style={{ objectPosition: s.pos }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <span className="absolute inset-x-4 bottom-4 font-display text-2xl italic leading-tight md:text-[28px]">
                  {s.title}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}