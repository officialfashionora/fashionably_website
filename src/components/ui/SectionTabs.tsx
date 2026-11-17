import Link from "next/link";
import type { NavItem } from "@/data/navigation";

export default function SectionTabs({ item, active, allLabel = "All Stories" }: { item: NavItem; active: string; allLabel?: string }) {
  const tabs = [{ label: allLabel, href: item.href }, ...(item.children ?? [])];
  return (
    <div className="-mx-5 flex gap-6 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:gap-x-10 md:gap-y-3 md:px-0">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === active ? "page" : undefined}
          className={`shrink-0 whitespace-nowrap border-b pb-1 text-[11px] uppercase tracking-[0.12em] transition ${t.href === active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}