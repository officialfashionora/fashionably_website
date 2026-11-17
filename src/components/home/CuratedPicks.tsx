import Link from "next/link";
import Image from "next/image";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

const picks = [
  { name: "Leather blazer", price: "₹7,990", was: "₹9,990", retailer: "Myntra", href: "#", src: "/images/magazine/travel.png", zoom: 2.2, pos: "50% 24%" },
  { name: "Pearl stacking ring", price: "₹1,499", was: "₹1,999", retailer: "Nykaa", href: "#", src: "/images/magazine/beauty.png", zoom: 4, pos: "38% 65%" },
  { name: "Belted wrap dress", price: "₹2,790", was: "₹3,490", retailer: "Amazon", href: "#", src: "/images/magazine/wellness.png", zoom: 1, pos: "50% 40%" },
  { name: "Canvas and leather tote", price: "₹3,290", was: "₹4,290", retailer: "Flipkart", href: "#", src: "/images/magazine/leather_tote.png", zoom: 1, pos: "50% 50%" },
];

export default function CuratedPicks() {
  return (
    <section id="picks" className="py-14 md:py-20">
      <Container>
        <Reveal>
          <SectionHeading
            title="Curated"
            italic="picks"
            note="A short list our editors would buy themselves. Prices shown are examples."
          />
        </Reveal>

        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
          {picks.map((p, i) => (
            <Reveal key={`${p.name}-${i}`} delay={i * 120}>
              <Link href={p.href} target="_blank" rel="sponsored noopener noreferrer" className="group block">
<div className="relative aspect-[4/5] overflow-hidden bg-line">
  <Image
    src={p.src}
    alt={p.name}
    fill
    quality={90}
    sizes="(max-width: 768px) 50vw, 25vw"
    className="object-cover transition-transform duration-700 group-hover:scale-105"
    style={{
      objectPosition: p.pos,
    }}
  />
</div>

                <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.12em]">{p.name}</p>
                <p className="mt-1 text-[13px]">
                  {p.price} <span className="ml-1 text-muted line-through">{p.was}</span>
                </p>
                <span className="mt-2 inline-block border-b border-ink pb-0.5 text-[10px] font-medium uppercase tracking-[0.12em]">
                  View at {p.retailer} →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>

        <p id="disclosure" className="mt-10 max-w-xl text-[11px] leading-relaxed text-muted">
          Affiliate disclosure: some links on Fashionably are affiliate links. If you buy, we may earn a commission at no extracost to you. It never changes what we recommend.
        </p>
      </Container>
    </section>
  );
}