"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Container from "@/components/ui/Container";

// zoom = how much to enlarge the photo; pos = which part of it to show ("left% top%").
const pieces = {
  blazer: { name: "Leather blazer", price: "₹7,990", src: "/images/magazine/travel.png", zoom: 2.2, pos: "50% 24%" },
  tote: { name: "Canvas and leather tote", price: "₹3,290", src: "/images/magazine/leather_tote.png", zoom: 1, pos: "50% 50%" },
  ring: { name: "Pearl stacking ring", price: "₹1,499", src: "/images/magazine/beauty.png", zoom: 4, pos: "38% 65%" },
};

const prompts = {
  "Wedding guest": {
    line: "Elegant, comfortable, camera-ready.",
    items: ["ring", "blazer", "tote"],
    read: ["What to wear to a daytime wedding", "Jewellery that does the talking"],
    image: "/images/magazine/fashion.png",
  },
  "Office to dinner": {
    line: "One outfit, two moods.",
    items: ["blazer", "tote", "ring"],
    read: ["Power dressing, softened", "The blazer and denim formula"],
    image: "/images/hero/cover_story.png",
  },
  "Weekend getaway": {
    line: "Light, easy and ready to move.",
    items: ["tote", "blazer", "ring"],
    read: ["Three slow days among terracotta walls", "Find your jeans: a fit guide"],
    image: "/images/magazine/travel.png",
  },
  "Glowing skin": {
    line: "Simple rituals, healthy finish.",
    items: ["ring", "tote", "blazer"],
    read: ["Soft power: the new skin ritual", "Summer glow, in stories"],
    image: "/images/magazine/beauty.png",
  },
} as const;

type Prompt = keyof typeof prompts;
type Piece = (typeof pieces)[keyof typeof pieces];
type Timer = ReturnType<typeof setTimeout> | undefined;
type Status = "idle" | "thinking" | "done";

const ideas = [
  "A rooftop dinner in monsoon…",
  "What to wear to a haldi ceremony…",
  "A weekend in Munnar…",
  "Glowing skin before a wedding…",
];

function match(text: string): Prompt {
  const t = text.toLowerCase();
  if (/wed|party/.test(t)) return "Wedding guest";
  if (/trip|travel|beach|weekend/.test(t)) return "Weekend getaway";
  if (/skin|glow|beauty|makeup/.test(t)) return "Glowing skin";
  return "Office to dinner";
}

// Types a string out one character at a time.
function useTypewriter(text: string, speed = 22) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let i = 0;
    setN(0);
    const id = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return text.slice(0, n);
}

// Types and deletes example questions for the empty search box.
function useIdeas(on: boolean) {
  const [s, setS] = useState("");
  useEffect(() => {
    if (!on) return;
    let k = 0, i = 0, dir = 1;
    let t: Timer;
    const tick = () => {
      const w = ideas[k];
      i += dir;
      setS(w.slice(0, i));
      if (dir === 1 && i === w.length) { dir = -1; t = setTimeout(tick, 1600); return; }
      if (dir === -1 && i === 0) { dir = 1; k = (k + 1) % ideas.length; }
      t = setTimeout(tick, dir === 1 ? 55 : 25);
    };
    tick();
    return () => clearTimeout(t);
  }, [on]);
  return s;
}

function Thumb({ p }: { p: Piece }) {
  return (
    <div
      role="img"
      aria-label={p.name}
      className="aspect-[3/4] w-full bg-line bg-no-repeat sm:aspect-auto sm:h-16 sm:w-12 sm:shrink-0"
      style={{
        backgroundImage: `url(${p.src})`,
        backgroundSize: p.zoom > 1 ? `${p.zoom * 100}% auto` : "cover",
        backgroundPosition: p.pos,
      }}
    />
  );
}

const label = "text-[10px] font-medium uppercase tracking-[0.12em] text-muted";
const delay = (i: number, base = 200) => ({ animationDelay: `${base + i * 140}ms` });

export default function AskFashionablyAI() {
  const [active, setActive] = useState<Prompt>("Office to dinner");
  const [asked, setAsked] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [seen, setSeen] = useState(false);
  const [text, setText] = useState("");
  const timer = useRef<Timer>(undefined);
  const section = useRef<HTMLElement>(null);
  const placeholder = useIdeas(seen && text === "");
  const result = prompts[active];
  const line = useTypewriter(status === "done" ? result.line : "");

  function run(p: Prompt, q: string) {
    setActive(p);
    setAsked(q);
    setStatus("thinking");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("done"), 1100);
  }

  // Start the demo once, when the visitor scrolls to this section.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          run("Office to dinner", "Office to dinner");
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, []);

  return (
    <section ref={section} id="ask" className="overflow-x-hidden bg-mist py-12 md:py-20">
      <Container className="grid grid-cols-1 gap-7 md:grid-cols-[5fr_7fr] md:gap-14">
        {/* LEFT: heading, input, chips */}
        <div className={`min-w-0 ${seen ? "rise" : "opacity-0"}`}>
          <p className={`${label} mb-3 flex items-center gap-2`}>
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" /> Ask Fashionably
          </p>
          <h2 className="font-display text-4xl leading-none md:text-6xl">Ask Fashionably <i>AI</i></h2>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-muted md:mt-4 md:text-sm">
            Tell us the occasion, the mood or what you need. We’ll suggest pieces, stories and ideas to start from.
          </p>

          <form
            className="mt-5 flex border border-ink bg-paper md:mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              run(match(text), text.trim());
              setText("");
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={placeholder || "Describe an occasion…"}
              aria-label="Describe an occasion"
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[13px] outline-none md:px-4 md:py-3 md:text-sm"
            />
            <button className="bg-ink px-4 text-[10px] font-medium uppercase tracking-[0.12em] text-paper md:px-5">Ask</button>
          </form>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] md:mt-4 md:flex-wrap md:overflow-visible">
            {(Object.keys(prompts) as Prompt[]).map((k) => (
              <button
                key={k}
                onClick={() => run(k, k)}
                className={`shrink-0 whitespace-nowrap border px-2.5 py-1.5 text-[10px] transition md:px-3 md:py-2 md:text-[11px] ${status !== "idle" && k === active ? "border-ink bg-ink text-paper" : "border-line bg-paper hover:border-ink"}`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT: conversation card */}
        <div className="min-w-0 border border-line bg-paper p-4 sm:min-h-[480px] sm:p-6">
          {status === "idle" && (
            <p className="text-[13px] text-muted">Your looks will appear here.</p>
          )}

          {status !== "idle" && (
           <p key={`q-${asked}`} className="rise mb-5 text-[11px] text-muted">
              You asked <span className="font-display text-base italic text-ink">“{asked}”</span>
            </p>
          )}

          {status === "thinking" && (
            <div aria-live="polite">
              <p className="flex items-center gap-2 text-[12px] text-muted">
                <span className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </span>
                Fashionably is curating your looks…
              </p>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:block sm:space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="aspect-[3/4] animate-pulse bg-mist sm:aspect-auto sm:h-16" />
                ))}
              </div>
            </div>
          )}

          {status === "done" && (
           <div key={`a-${asked}`} className="grid gap-6 sm:grid-cols-[1.2fr_1fr]">
              <div className="min-w-0">
                <h3 className="font-display text-2xl italic sm:text-3xl">{active}</h3>
                <p className="mt-1 min-h-5 text-[13px] text-muted sm:text-sm">
                  {line}
                  {line.length < result.line.length && <span className="ml-0.5 inline-block h-3 w-px animate-pulse bg-ink align-middle" />}
                </p>

                <p className={`${label} mt-5 mb-3`}>Suggested pieces</p>
                <div className="grid grid-cols-3 gap-3 sm:block">
                  {result.items.map((k, i) => (
                    <Link key={k} href="#" style={delay(i)} className="rise flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 sm:border-t sm:border-line sm:py-3">
                      <Thumb p={pieces[k]} />
                      <span className="text-[11px] leading-tight sm:text-sm">
                        {pieces[k].name}
                        <br />
                        <span className="text-muted">{pieces[k].price}</span>
                      </span>
                    </Link>
                  ))}
                </div>

                <p className={`${label} mt-6 mb-1`}>Read next</p>
                {result.read.map((r, i) => (
                  <Link key={r} href="#" style={delay(i, 700)} className="rise block border-t border-line py-2.5 font-display text-base leading-tight hover:italic sm:text-lg">{r}</Link>
                ))}
              </div>

              <div className="rise hidden sm:block" style={delay(0, 400)}>
                <p className={`${label} mb-2`}>Style inspiration</p>
                <div className="relative aspect-[3/4] overflow-hidden bg-line">
                  <Image src={result.image} alt={`Style inspiration for ${active}`} fill unoptimized className="object-cover object-top" />
                </div>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}