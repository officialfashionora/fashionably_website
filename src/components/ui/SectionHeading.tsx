export default function SectionHeading({
  title,
  italic,
  note,
  line = true,
}: {
  title: string;
  italic?: string;
  note?: string;
  line?: boolean;
}) {
  return (
    <div className={`mb-10 flex flex-wrap items-end justify-between gap-4 pt-4 ${line ? "border-t-[3px] border-double border-ink" : ""}`}>
      <h2 className="font-display text-4xl leading-none md:text-6xl">
        {title} {italic && <i>{italic}</i>}
      </h2>
      {note && <p className="max-w-xs text-sm text-muted">{note}</p>}
    </div>
  );
}