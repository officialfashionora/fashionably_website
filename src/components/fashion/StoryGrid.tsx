import Image from "next/image";
import Link from "next/link";
import type { StoryItem } from "@/data/pages";
import { storyHref } from "@/lib/links";

export default function StoryGrid({ stories }: { stories: StoryItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-12">
      {stories.map((s) => (
        <Link
          key={s.title}
          href={s.href === "#" ? storyHref(s.title) : s.href}
          className="group block"
        >
          <div className="relative aspect-[4/5] overflow-hidden bg-line">
            <Image src={s.image} alt={s.title} fill unoptimized className="object-cover transition duration-700 group-hover:scale-105" />
          </div>
          <p className="mt-3 text-[9px] font-medium uppercase tracking-[0.14em] text-[#8a4b2f] md:text-[10px]">{s.category}</p>
          <h3 className="mt-1.5 font-display text-[17px] leading-snug md:text-2xl">{s.title}</h3>
          <p className="mt-2 hidden text-[13px] leading-relaxed text-muted sm:block md:text-sm">{s.text}</p>
        </Link>
      ))}
    </div>
  );
}