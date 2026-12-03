import Link from "next/link";

type Props = {
  title: string;
  description: string;
  action?: { href: string; label: string };
};

export default function EmptyState({ title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 bg-graphite-900/60 px-6 py-16 text-center">
      <div className="mb-5 flex gap-2" aria-hidden>
        {[-6, 0, 6].map((r) => (
          <div
            key={r}
            className="h-24 w-16 rounded-md border border-white/10 bg-graphite-800"
            style={{ transform: `rotate(${r}deg)` }}
          />
        ))}
      </div>
      <h2 className="font-display text-3xl tracking-wide">{title}</h2>
      <p className="mt-2 max-w-md text-zinc-400">{description}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-6 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
