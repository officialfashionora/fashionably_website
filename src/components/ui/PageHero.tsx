import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";

type Props = {
  label: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  image: string;
  alt: string;
  pos?: string; // which part of the photo stays visible, e.g. "70% 30%"
  tone?: "dark" | "light"; // dark = white text on a dark photo, light = dark text on a light photo
};

const tones = {
  dark: {
    wrap: "bg-night text-white",
    fade: "bg-gradient-to-t from-black/80 via-black/20 to-transparent md:bg-gradient-to-r md:from-black/75 md:via-black/25 md:to-transparent",
    label: "text-white/90",
    text: "text-white/85",
    button: "border-white hover:bg-white hover:text-ink",
  },
  light: {
    wrap: "bg-mist text-ink",
    fade: "bg-gradient-to-t from-white/90 via-white/30 to-transparent md:bg-gradient-to-r md:from-white/85 md:via-white/35 md:to-transparent",
    label: "text-ink/70",
    text: "text-ink/80",
    button: "border-ink hover:bg-ink hover:text-paper",
  },
};

// Full-width banner used at the top of every category page.
export default function PageHero({ label, title, text, cta, href, image, alt, pos = "70% 30%", tone = "dark" }: Props) {
  const t = tones[tone];
  return (
    <section className={`relative flex min-h-[480px] items-end overflow-hidden md:min-h-[520px] md:items-center ${t.wrap}`}>
      <Image
        src={image}
        alt={alt}
        fill
        priority
        quality={90}
        sizes="100vw"
        className="object-cover"
        style={{ objectPosition: pos }}
      />
      {/* keeps the text readable on the photo */}
      <div className={`absolute inset-0 ${t.fade}`} />

      <Container className="relative w-full pb-10 pt-24 md:py-0">
        <p className={`mb-4 text-[10px] font-medium uppercase tracking-[0.18em] ${t.label}`}>{label}</p>
        <h1 className="max-w-[11em] font-display text-4xl leading-[1.05] md:max-w-md md:text-6xl">{title}</h1>
        <p className={`mt-5 max-w-sm text-[14px] leading-relaxed md:text-[15px] ${t.text}`}>{text}</p>
        <Link
          href={href}
          className={`mt-7 inline-block border px-6 py-3.5 text-[10px] font-medium uppercase tracking-[0.18em] transition ${t.button}`}
        >
          {cta} ↗
        </Link>
      </Container>
    </section>
  );
}