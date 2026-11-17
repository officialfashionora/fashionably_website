"use client";

import { useState } from "react";
import AskModal from "@/components/ui/AskModal";
import AskFashionablyAI from "@/components/home/AskFashionablyAI";

export default function ArticleAI() {
  const [open, setOpen] = useState(false);

  return (
    <section className="py-8">
      <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.14em] text-muted">✦ Fashionably AI</p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-2xl leading-tight">Explore This Look with Fashionably AI</h2>
        <button
          onClick={() => setOpen(true)}
          className="shrink-0 bg-ink px-5 py-3 text-[10px] font-medium uppercase tracking-[0.14em] text-paper transition hover:opacity-80"
        >
          Find similar styles ↗
        </button>
      </div>
      <p className="mt-3 text-[12px] text-muted">
        Find similar silhouettes, colours and accessories, matched to your own style.
      </p>

      <AskModal open={open} onClose={() => setOpen(false)} backLabel="Back to article">
        <AskFashionablyAI />
      </AskModal>
    </section>
  );
}