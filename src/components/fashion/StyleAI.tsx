"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import AskFashionablyAI from "../home/AskFashionablyAI";
import AskModal from "../ui/AskModal";

// Sample analysis for each look. A real AI would produce the tags; here they are prepared by hand.
const looks = [
    {
        name: "Saree look", image: "/images/fashion/inspired.png",
        tags: [
            { text: "Temple jewellery", top: "44%", left: "56%" },
            { text: "Warm tones", top: "64%", left: "12%" },
            { text: "Gold border", top: "76%", left: "62%" },
        ],
    },
    {
        name: "Red carpet", image: "/images/celeb-style/red_carpet.png",
        tags: [
            { text: "Sculpted bodice", top: "30%", left: "50%" },
            { text: "Tulle train", top: "70%", left: "55%" },
            { text: "Soft blush", top: "50%", left: "10%" },
        ],
    },
    {
        name: "Tailored look", image: "/images/fashion/style.png",
        tags: [
            { text: "Oversized blazer", top: "35%", left: "40%" },
            { text: "Cool grey", top: "60%", left: "8%" },
            { text: "Minimal jewellery", top: "20%", left: "55%" },
        ],
    },
    {
        name: "Statement jewellery", image: "/images/celeb-style/accessories.png",
        tags: [
            { text: "Emerald choker", top: "58%", left: "45%" },
            { text: "Cocktail ring", top: "78%", left: "55%" },
            { text: "Bold earrings", top: "35%", left: "8%" },
        ],
    },
];

export default function StyleAI() {
    const [i, setI] = useState(0);
    const [ask, setAsk] = useState(false);
    const look = looks[i];

    return (
        <section className="border-t border-line py-14 md:py-24">
            <Container className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                <Reveal>
                    <p className="mb-3 flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.14em] text-muted">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" /> Introducing Fashionably AI
                        <span className="border border-line px-1.5 py-0.5 text-[8px] tracking-[0.1em]">Prototype</span>
                    </p>
                    <h2 className="max-w-[9em] font-display text-4xl leading-[1.02] md:text-6xl">Your Style, Reimagined with AI</h2>
                    <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-muted md:text-sm">
                        Discover celebrity-inspired looks, explore new outfit ideas and find styles that match your personality with AI-powered fashion discovery.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                        <button
                            onClick={() => setAsk(true)}
                            className="bg-ink px-6 py-3.5 text-[10px] font-medium uppercase tracking-[0.14em] text-paper transition hover:opacity-80"
                        >
                            Discover your style ↗
                        </button>
                        <Link href="/fashion#stories" className="border-b border-ink pb-0.5 text-[12px]">
                            Explore Celebrity Looks
                        </Link>
                    </div>
                </Reveal>

                <Reveal delay={150}>
                    <div className="relative aspect-[4/3] overflow-hidden bg-line">
                        <Image key={look.image} src={look.image} alt={look.name} fill unoptimized className="rise object-cover" />
                        {look.tags.map((t, n) => (
                            <span
                                key={`${i}-${t.text}`}
                                style={{ top: t.top, left: t.left, animationDelay: `${300 + n * 250}ms` }}
                                className="rise absolute flex items-center gap-2 bg-paper px-3 py-1.5 text-[9px] shadow-sm md:text-[10px]"
                            >
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" /> {t.text}
                            </span>
                        ))}
                    </div>

                    <div className="mt-4 flex items-center gap-3">
                        <p className="w-14 text-[8px] uppercase leading-tight tracking-[0.12em] text-muted">Similar looks</p>
                        {looks.map((l, n) => (
                            <button
                                key={l.name}
                                onClick={() => setI(n)}
                                aria-label={`Analyse ${l.name}`}
                                className={`relative h-16 w-12 overflow-hidden bg-line transition md:h-20 md:w-16 ${n === i ? "ring-1 ring-ink ring-offset-2" : "opacity-70 hover:opacity-100"}`}
                            >
                                <Image src={l.image} alt="" fill unoptimized className="object-cover" />
                            </button>
                        ))}
                    </div>
                </Reveal>
            </Container>
                  <AskModal open={ask} onClose={() => setAsk(false)} backLabel="Back to Celeb Style">
        <AskFashionablyAI />
      </AskModal>
    </section>
    );
}