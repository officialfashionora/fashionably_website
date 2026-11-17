"use client";

import { useState } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import { footerContent } from "@/data/content";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setMessage("Thank you for subscribing. Stay tuned!");
    setEmail("");
  };

  return (
    <footer className="overflow-x-hidden border-t border-ink bg-white py-8 md:py-20">
      <Container>
        <div className="grid grid-cols-3 gap-x-4 gap-y-7 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-x-16 lg:gap-y-12">
          {/* BRAND AND NEWSLETTER */}
          <Reveal className="col-span-3 min-w-0 lg:col-span-1">
            <Link
              href="/"
              aria-label="Fashionably home"
              className="inline-block whitespace-nowrap font-display text-[clamp(2.25rem,7vw,3.5rem)] leading-[0.9] tracking-[-0.06em] text-black lg:text-[64px]"
            >
              Fashionably
            </Link>

            <p className="mt-3 max-w-[340px] text-[12px] leading-relaxed text-muted md:mt-5 md:text-base">
              {footerContent.description}
            </p>

            <form onSubmit={handleSubscribe} className="mt-4 flex max-w-[480px] items-end gap-2 md:mt-8">
              <input
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setMessage("");
                }}
                placeholder={footerContent.newsletter.placeholder}
                aria-label="Email address"
                className="min-w-0 flex-1 border-b border-ink bg-transparent py-2 text-[13px] text-ink outline-none placeholder:text-muted md:py-3 md:text-sm"
              />
              <button
                type="submit"
                className="shrink-0 bg-ink px-4 py-2.5 text-[9px] font-medium uppercase tracking-[0.14em] text-paper transition-opacity hover:opacity-80 md:px-6 md:py-3.5 md:text-[10px]"
              >
                {footerContent.newsletter.buttonText}
              </button>
            </form>

            {message && (
              <p role="status" className="mt-2 text-xs text-muted">
                {message}
              </p>
            )}
          </Reveal>

          {/* LINK COLUMNS */}
          {footerContent.columns.map((column, index) => (
            <Reveal key={column.heading} delay={(index + 1) * 100} className="min-w-0">
              <h3 className="mb-3 text-[9px] font-medium uppercase tracking-[0.14em] text-muted md:mb-5 md:text-[10px]">
                {column.heading}
              </h3>
              <nav aria-label={`${column.heading} links`}>
                <ul className="space-y-2 md:space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="block text-[10px] uppercase leading-snug tracking-[0.05em] text-ink transition-opacity hover:opacity-50 md:text-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </Reveal>
          ))}
        </div>

        {/* BOTTOM BAR */}
        <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-4 text-[10px] text-muted md:mt-14 md:text-[11px]">
          <span>© 2026 Fashionably</span>
          <span>Some links are affiliate links.</span>
        </div>
      </Container>
    </footer>
  );
}