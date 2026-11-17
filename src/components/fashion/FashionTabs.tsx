import Link from "next/link";
import { fashionTabs, type FashionTab } from "@/data/fashion";

const href: Record<FashionTab, string> = {
  "All Stories": "/fashion",
  "Celeb Style": "/fashion/celeb-style",
  "How To": "/fashion/how-to",
  "Trends": "/fashion/trends",
  "Fashion News": "/fashion/fashion-news",
};

export default function FashionTabs({ active }: { active: FashionTab }) {
  return (
    <div className="-mx-5 flex gap-6 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:justify-center md:gap-10 md:px-0">
      {fashionTabs.map((t) => (
        <Link
          key={t}
          href={href[t]}
          className={`shrink-0 whitespace-nowrap border-b pb-1 text-[11px] uppercase tracking-[0.12em] transition ${t === active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
        >
          {t}
        </Link>
      ))}
    </div>
  );
}