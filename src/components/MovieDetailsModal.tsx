"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Poster from "./Poster";
import SaveButton from "./SaveButton";
import {
  errorMessage,
  fetchMovieDetails,
  IMAGE_BASE,
  Movie,
  MovieDetails,
} from "@/lib/tmdb";

function formatDate(date?: string): string | null {
  const [y, m, d] = (date ?? "").split("-");
  return y && m && d ? `${d}/${m}/${y}` : null;
}

function formatRuntime(min?: number | null): string | null {
  if (!min) return null;
  const h = Math.floor(min / 60);
  return h ? `${h}h ${min % 60}min` : `${min}min`;
}

export default function MovieDetailsModal({
  movie,
  onClose,
}: {
  movie: Movie;
  onClose: () => void;
}) {
  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [error, setError] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let cancelled = false;
    setDetails(null);
    setError("");
    setShowTrailer(false);
    fetchMovieDetails(movie.id)
      .then((d) => !cancelled && setDetails(d))
      .catch(
        (err) =>
          !cancelled &&
          setError(errorMessage(err, "Não foi possível carregar os detalhes.")),
      );
    return () => {
      cancelled = true;
    };
  }, [movie.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const m: Movie = details ?? movie;
  const date = formatDate(m.release_date);
  const runtime = formatRuntime(details?.runtime);
  const originalTitle =
    details?.original_title && details.original_title !== m.title
      ? details.original_title
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Detalhes de ${m.title}`}
        className="relative max-h-[92vh] w-full max-w-3xl animate-fade-up overflow-y-auto rounded-t-2xl border border-white/10 bg-graphite-900 shadow-2xl sm:rounded-2xl"
      >
        <button
          ref={closeRef}
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-ink/80 text-white backdrop-blur transition hover:bg-accent"
        >
          ✕
        </button>

        <div className="relative h-40 sm:h-56">
          {m.backdrop_path ? (
            <Image
              src={`${IMAGE_BASE}/w780${m.backdrop_path}`}
              alt=""
              fill
              sizes="768px"
              className="object-cover opacity-50"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-graphite-900 to-transparent" />
        </div>

        <div className="-mt-20 flex flex-col gap-6 px-5 pb-8 sm:-mt-28 sm:flex-row sm:px-8">
          <Poster
            path={m.poster_path}
            title={m.title}
            sizes="200px"
            className="w-36 shrink-0 self-center shadow-2xl shadow-black/70 ring-1 ring-white/10 sm:w-48 sm:self-start"
          />
          <div className="min-w-0 flex-1 sm:pt-20">
            <h2 className="font-display text-4xl leading-none tracking-wide sm:text-5xl">
              {m.title}
            </h2>
            {originalTitle && (
              <p className="mt-1 text-sm text-zinc-500">
                Título original: {originalTitle}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2 text-sm text-zinc-300">
              {m.vote_average ? (
                <span className="rounded-full border border-white/10 px-3 py-1">
                  <span className="text-accent">★</span> {m.vote_average.toFixed(1)}
                </span>
              ) : null}
              {date && (
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {date}
                </span>
              )}
              {runtime && (
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {runtime}
                </span>
              )}
            </div>

            {details && details.genres.length > 0 && (
              <p className="mt-3 text-sm text-zinc-400">
                {details.genres.map((g) => g.name).join(" · ")}
              </p>
            )}

            {m.overview && (
              <p className="mt-4 leading-relaxed text-zinc-300">{m.overview}</p>
            )}

            {error && <p className="mt-4 text-sm text-accent">{error}</p>}
            {!details && !error && (
              <p className="mt-4 text-sm text-zinc-500">Carregando detalhes…</p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <SaveButton movie={m} variant="full" />
              {details?.trailerKey && !showTrailer && (
                <button
                  onClick={() => setShowTrailer(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-95"
                >
                  ▶ Assistir trailer
                </button>
              )}
            </div>
          </div>
        </div>

        {showTrailer && details?.trailerKey && (
          <div className="px-5 pb-8 sm:px-8">
            <div className="aspect-video overflow-hidden rounded-lg bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${details.trailerKey}?autoplay=1`}
                title={`Trailer de ${m.title}`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>
        )}

        {details && details.cast.length > 0 && (
          <section className="border-t border-white/5 px-5 py-6 sm:px-8">
            <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              Elenco principal
            </h3>
            <ul className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-5">
              {details.cast.map((person) => (
                <li key={person.id} className="text-center">
                  <div className="relative mx-auto aspect-square w-full max-w-[84px] overflow-hidden rounded-full bg-graphite-800">
                    {person.profile_path && (
                      <Image
                        src={`${IMAGE_BASE}/w185${person.profile_path}`}
                        alt=""
                        fill
                        sizes="84px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs font-medium text-zinc-200">
                    {person.name}
                  </p>
                  {person.character && (
                    <p className="line-clamp-1 text-xs text-zinc-500">
                      {person.character}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
