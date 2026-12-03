type Props = { eyebrow: string; title: string; description?: string };

export default function PageHeading({ eyebrow, title, description }: Props) {
  return (
    <div className="animate-fade-up">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-display text-5xl tracking-wide text-white sm:text-6xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-xl text-zinc-400">{description}</p>
      )}
    </div>
  );
}
