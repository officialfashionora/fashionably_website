"use client";

import { useState } from "react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

// Sample places. x / y place the dot on the map (0-100). budget 1 = ₹, 2 = ₹₹, 3 = ₹₹₹.
const places = [
  { name: "Atelier Ninety", type: "Boutique", km: 1.2, budget: 3, shop: ["Women", "Men"], x: 12, y: 38 },
  { name: "The Glow Room", type: "Beauty", km: 0.8, budget: 2, shop: ["Women"], x: 47, y: 44 },
  { name: "Corner Shelf", type: "Lifestyle", km: 2.4, budget: 1, shop: ["Women", "Men", "Kids"], x: 74, y: 56 },
  { name: "Loom & Thread", type: "Boutique", km: 3.1, budget: 1, shop: ["Women", "Kids"], x: 42, y: 67 },
  { name: "Studio Tailor", type: "Boutique", km: 1.9, budget: 2, shop: ["Men"], x: 40, y: 80 },
  { name: "The Balm Bar", type: "Beauty", km: 0.5, budget: 1, shop: ["Women", "Men"], x: 90, y: 28 },
  { name: "Maison Home", type: "Lifestyle", km: 2.0, budget: 2, shop: ["Women", "Men"], x: 82, y: 72 },
  { name: "House of Nine", type: "Boutique", km: 4.2, budget: 3, shop: ["Women", "Kids"], x: 66, y: 22 },
];

type Place = (typeof places)[number];
const rupees = (n: number) => "₹".repeat(n);

const filters = {
  shop: { label: "Shop for", options: [["All", "All"], ["Women", "Women"], ["Men", "Men"], ["Kids", "Kids"]] },
  category: { label: "Category", options: [["All", "All"], ["Boutique", "Boutiques"], ["Beauty", "Beauty"], ["Lifestyle", "Lifestyle"]] },
  budget: { label: "Budget", options: [["All", "Any"], ["1", "₹"], ["2", "₹₹"], ["3", "₹₹₹"]] },
} as const;

type Key = keyof typeof filters;

function Group({ id, value, onChange }: { id: Key; value: string; onChange: (v: string) => void }) {
  return (
    <div className="mb-5">
      <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.14em] text-muted">{filters[id].label}</p>
      <div className="flex flex-wrap gap-2">
        {filters[id].options.map(([val, text]) => (
          <button
            key={val}
            onClick={() => onChange(val)}
            className={`border px-3 py-1.5 text-[11px] transition ${value === val ? "border-ink bg-ink text-paper" : "border-line bg-paper hover:border-ink"}`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FindItNearby() {
  const [f, setF] = useState<Record<Key, string>>({ shop: "All", category: "All", budget: "All" });
  const [picked, setPicked] = useState("Atelier Ninety");

  const list = places.filter(
    (p) =>
      (f.shop === "All" || p.shop.includes(f.shop)) &&
      (f.category === "All" || p.type === f.category) &&
      (f.budget === "All" || p.budget === Number(f.budget))
  );
  const current: Place | undefined = list.find((p) => p.name === picked) ?? list[0];

  return (
    <section id="nearby" className="py-14 md:py-20">
      <Container>
        <Reveal>
          <SectionHeading
            title="Find it"
            italic="nearby"
            note="Boutiques, beauty destinations and lifestyle stores worth the trip."
          />
        </Reveal>

        <Reveal>
          <div className="grid border border-line md:grid-cols-[5fr_7fr]">
            {/* LEFT: filters + list */}
            <div className="min-w-0 p-5 md:p-6">
              <Group id="shop" value={f.shop} onChange={(v) => setF({ ...f, shop: v })} />
              <Group id="category" value={f.category} onChange={(v) => setF({ ...f, category: v })} />
              <Group id="budget" value={f.budget} onChange={(v) => setF({ ...f, budget: v })} />

              <div className="max-h-[420px] overflow-y-auto md:max-h-none">
                {list.length === 0 && (
                  <p className="border-t border-line py-6 text-sm text-muted">No places match. Try another filter.</p>
                )}
                {list.map((p) => (
                  <button
                    key={p.name}
                    onClick={() => setPicked(p.name)}
                    className="flex w-full items-start justify-between gap-4 border-t border-line py-3 text-left"
                  >
                    <span>
                      <span className={`block font-display text-xl leading-tight ${p.name === current?.name ? "italic" : ""}`}>
                        {p.name}
                      </span>
                      <span className="text-[11px] text-muted">{p.type} · {p.km} km away</span>
                    </span>
                    <span className="pt-1 text-[11px]">{rupees(p.budget)}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[10px] text-muted">Sample listings for design preview.</p>
            </div>

            {/* RIGHT: map */}
            <div className="relative min-h-[320px] overflow-hidden bg-mist md:min-h-[560px]">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full">
                <g stroke="#e4e4e2" strokeWidth={2} vectorEffect="non-scaling-stroke">
                  <path d="M28 0V100M70 0V100M0 27H100M0 54H100M0 86H100" vectorEffect="non-scaling-stroke" />
                </g>
                <path
                  d="M0 72 C 22 64, 38 90, 60 76 S 88 56, 100 52"
                  fill="none"
                  stroke="#d4d4d4"
                  strokeWidth={34}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {list.map((p) => (
                <button
                  key={p.name}
                  aria-label={p.name}
                  onClick={() => setPicked(p.name)}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink transition-all duration-300 ${p.name === current?.name ? "h-4 w-4" : "h-2.5 w-2.5 hover:scale-150"}`}
                />
              ))}

              {current && (
                <div className="absolute bottom-4 left-4 bg-paper px-4 py-3 shadow-sm">
                  <p className="text-[13px] font-semibold leading-tight">{current.name}</p>
                  <p className="text-[11px] text-muted">{current.type} · {current.km} km away</p>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}