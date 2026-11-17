
import Link from "next/link";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import { brandPartnershipContent } from "@/data/content";

export default function NewsletterCTA() {
  return (
    <section className="bg-[#090909] py-14 text-[#f5f3ef] sm:py-16 md:py-20">
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">

          {/* LEFT: BRAND HEADING */}
          <Reveal>
            <div>
              <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.12em] text-white/60">
                {brandPartnershipContent.label}
              </p>

              <h2 className="max-w-[560px] font-display text-6xl leading-[0.88] tracking-tight sm:text-7xl md:text-[clamp(76px,8vw,110px)]">
                {brandPartnershipContent.title}{" "}
                <i className="block">
                  {brandPartnershipContent.italic}
                </i>
              </h2>
            </div>
          </Reveal>

          {/* RIGHT: PARTNERSHIP DETAILS */}
          <Reveal delay={150}>
            <div className="w-full md:ml-auto md:max-w-[520px]">
              <p className="max-w-[450px] text-sm leading-relaxed text-white/65 sm:text-base">
                {brandPartnershipContent.description}
              </p>

              {/* PARTNERSHIP SERVICES */}
              <div className="mt-7 border-t border-white/20">
                {brandPartnershipContent.services.map((service) => (
                  <div
                    key={service}
                    className="border-b border-white/20 py-3 font-display text-xl leading-tight sm:text-2xl"
                  >
                    {service}
                  </div>
                ))}
              </div>

              {/* CTA BUTTON */}
              <Link
                href={brandPartnershipContent.buttonHref}
                className="mt-8 inline-flex min-h-12 items-center justify-center bg-white px-7 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-black transition-colors duration-300 hover:bg-[#dedbd5]"
              >
                {brandPartnershipContent.buttonText}
              </Link>
            </div>
          </Reveal>

        </div>
      </Container>
    </section>
  );
}
