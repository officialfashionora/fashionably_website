"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

export type WebStorySlide = {
  image: string;
  alt?: string;
  heading?: string;
  text?: string;
  ctaText?: string;
  ctaUrl?: string;
  affiliateDisclosure?: string;
};

export default function WebStoryViewer({
  story,
}: {
  story: {
    title: string;
    description?: string;
    slides: WebStorySlide[];
  };
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const slide = story.slides[activeIndex];

  function showPrevious() {
    setActiveIndex((index) => Math.max(0, index - 1));
  }

  function showNext() {
    setActiveIndex((index) =>
      Math.min(story.slides.length - 1, index + 1)
    );
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    if (deltaX < 0) showNext();
    else showPrevious();
  }

  if (!slide) return null;

  return (
    <div className="min-h-[100svh] bg-[#171714] px-4 py-5 text-white sm:px-6">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <Link
          href="/"
          className="text-sm text-white/75 transition hover:text-white"
        >
          ← Fashionora
        </Link>
        <p className="line-clamp-1 text-right text-sm font-medium">
          {story.title}
        </p>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col items-center py-5 sm:py-8">
        <div className="mb-4 flex w-full max-w-[460px] gap-1">
          {story.slides.map((item, index) => (
            <button
              key={`${index}-${item.image}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === activeIndex ? "step" : undefined}
              className="h-1 flex-1 overflow-hidden rounded-full bg-white/35"
            >
              <span
                className={`block h-full rounded-full ${
                  index <= activeIndex ? "bg-white" : "bg-transparent"
                }`}
              />
            </button>
          ))}
        </div>

        <div
          role="region"
          aria-label={`Web Story: ${story.title}. Slide ${activeIndex + 1} of ${story.slides.length}`}
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") showPrevious();
            if (event.key === "ArrowRight") showNext();
          }}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={handleTouchEnd}
          className="relative h-[76svh] max-h-[760px] aspect-[9/16] w-auto max-w-full overflow-hidden rounded-xl bg-black outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{ touchAction: "pan-y" }}
        >
          <Image
            src={slide.image}
            alt={slide.alt || slide.heading || story.title}
            fill
            unoptimized
            priority
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 460px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />

          <button
            type="button"
            onClick={showPrevious}
            disabled={activeIndex === 0}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-xl disabled:opacity-30"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={showNext}
            disabled={activeIndex === story.slides.length - 1}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-xl disabled:opacity-30"
          >
            ›
          </button>

          <div className="absolute inset-x-7 bottom-7">
            {slide.heading && (
              <h1 className="font-display text-3xl leading-tight sm:text-4xl">
                {slide.heading}
              </h1>
            )}
            {slide.text && (
              <p className="mt-3 text-sm leading-relaxed text-white/90">
                {slide.text}
              </p>
            )}
            {slide.ctaText && slide.ctaUrl && (
              <Link
                href={slide.ctaUrl}
                className="mt-5 inline-flex rounded-full border border-white px-5 py-3 text-sm font-semibold text-white transition hover:bg-white hover:text-black"
              >
                {slide.ctaText}
              </Link>
            )}
            {slide.affiliateDisclosure && (
              <p className="mt-3 text-[10px] leading-relaxed text-white/75">
                {slide.affiliateDisclosure}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex w-full max-w-[460px] items-center justify-between">
          <button
            type="button"
            onClick={showPrevious}
            disabled={activeIndex === 0}
            className="rounded-full border border-white/30 px-4 py-2 text-sm disabled:opacity-30"
          >
            Previous
          </button>
          <p aria-live="polite" className="text-sm text-white/70">
            {activeIndex + 1} / {story.slides.length}
          </p>
          <button
            type="button"
            onClick={showNext}
            disabled={activeIndex === story.slides.length - 1}
            className="rounded-full border border-white/30 px-4 py-2 text-sm disabled:opacity-30"
          >
            Next
          </button>
        </div>
        {story.description && (
          <p className="mt-6 max-w-[460px] text-center text-sm leading-relaxed text-white/60">
            {story.description}
          </p>
        )}
      </main>
    </div>
  );
}
