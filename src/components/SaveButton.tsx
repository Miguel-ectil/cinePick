"use client";
import { useMovieLists } from "./MovieProvider";
import { Movie } from "@/lib/tmdb";

function Bookmark({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M6 3h12v18l-6-4-6 4z" />
    </svg>
  );
}

type Props = {
  movie: Movie;
  /** "icon": canto do card; "full": botão com texto. */
  variant?: "icon" | "full";
  /** Mostra ✕ (usado dentro da Minha lista). */
  removeIcon?: boolean;
  className?: string;
};

export default function SaveButton({
  movie,
  variant = "icon",
  removeIcon,
  className = "",
}: Props) {
  const { isSaved, toggleSaved } = useMovieLists();
  const saved = isSaved(movie.id);
  const label = saved ? "Remover da minha lista" : "Adicionar à minha lista";

  if (variant === "full") {
    return (
      <button
        onClick={() => toggleSaved(movie)}
        aria-pressed={saved}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition active:scale-95 ${
          saved
            ? "border-accent text-accent hover:bg-accent/10"
            : "border-white/15 text-white hover:border-white/40"
        } ${className}`}
      >
        <Bookmark filled={saved} />
        {saved ? "Na minha lista" : "Salvar na lista"}
      </button>
    );
  }

  return (
    <button
      onClick={() => toggleSaved(movie)}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={`flex h-8 w-8 items-center justify-center rounded-full bg-ink/80 backdrop-blur transition hover:scale-110 ${
        saved ? "text-accent" : "text-white"
      } ${className}`}
    >
      {removeIcon ? <span aria-hidden>✕</span> : <Bookmark filled={saved} />}
    </button>
  );
}
