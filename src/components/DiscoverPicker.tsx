"use client";
import { useState } from "react";
import Image from "next/image";
import Poster from "./Poster";
import MovieFilters from "./MovieFilters";
import SaveButton from "./SaveButton";
import { useMovieLists } from "./MovieProvider";
import {
  EMPTY_FILTERS,
  errorMessage,
  fetchDiscoverMovies,
  hasActiveFilters,
  IMAGE_BASE,
  Movie,
  MovieFilters as Filters,
  releaseYear,
} from "@/lib/tmdb";

export default function DiscoverPicker() {
  const { recordPick, openMovie } = useMovieLists();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shownMovies, setShownMovies] = useState<number[]>([]);
  const [allMoviesShown, setAllMoviesShown] = useState(false);

  async function fetchRandomMovie() {
    try {
      setLoading(true);
      setError("");
      setAllMoviesShown(false);

      const results = await fetchDiscoverMovies(filters);
      if (results.length === 0) {
        setMovie(null);
        setError("Nenhum filme encontrado com esses filtros.");
        return;
      }

      const availableMovies = results.filter(
        (m) => !shownMovies.includes(m.id),
      );

      if (availableMovies.length === 0) {
        setMovie(null);
        setAllMoviesShown(true);
      } else {
        const randomIndex = Math.floor(Math.random() * availableMovies.length);
        const selectedMovie = availableMovies[randomIndex];

        setShownMovies((prev) => [...prev, selectedMovie.id]);
        setMovie(selectedMovie);
        recordPick(selectedMovie);
      }
    } catch (err) {
      console.error("Erro ao buscar filme:", err);
      setError(errorMessage(err, "Erro ao buscar filme. Tente novamente."));
      setMovie(null);
    } finally {
      setLoading(false);
    }
  }

  const showMovie = movie && !loading;
  const backdrop = movie?.backdrop_path ?? movie?.poster_path;
  const year = movie ? releaseYear(movie) : null;

  return (
    <div className="relative isolate overflow-hidden">
      {/* Fundo: backdrop do filme sorteado ou luz ambiente antes da escolha */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(255,90,54,0.14),transparent_60%)]"
      />
      {showMovie && backdrop && (
        <div
          key={movie.id}
          aria-hidden
          className="absolute inset-0 -z-10 animate-fade-in"
        >
          <Image
            src={`${IMAGE_BASE}/w780${backdrop}`}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-30 blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
        </div>
      )}

      <div className="mx-auto flex min-h-[calc(100vh-57px)] max-w-5xl flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
        {showMovie ? (
          <div
            key={movie.id}
            className="flex w-full animate-fade-up flex-col items-center gap-8 md:flex-row md:items-center md:gap-12 md:text-left"
          >
            <Poster
              path={movie.poster_path}
              title={movie.title}
              priority
              sizes="(max-width: 768px) 60vw, 320px"
              className="w-48 shrink-0 shadow-2xl shadow-black/70 ring-1 ring-white/10 sm:w-64 md:w-80"
            />
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
                Hoje você assiste
              </p>
              <h1 className="mt-2 font-display text-5xl leading-none tracking-wide sm:text-6xl lg:text-7xl">
                {movie.title}
              </h1>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm md:justify-start">
                {year && (
                  <span className="rounded-full border border-white/10 px-3 py-1 text-zinc-300">
                    {year}
                  </span>
                )}
                {movie.vote_average ? (
                  <span className="rounded-full border border-white/10 px-3 py-1 text-zinc-300">
                    <span className="text-accent">★</span>{" "}
                    {movie.vote_average.toFixed(1)}
                  </span>
                ) : null}
              </div>
              <p className="mt-5 max-w-xl leading-relaxed text-zinc-300">
                {movie.overview || "Este filme ainda não tem sinopse em português."}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
                <PickButton
                  onClick={fetchRandomMovie}
                  loading={loading}
                  label="Sortear outro"
                />
                <SaveButton movie={movie} variant="full" />
                <button
                  onClick={() => openMovie(movie)}
                  className="rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold transition hover:border-white/40 active:scale-95"
                >
                  Ver detalhes
                </button>
              </div>
            </div>
          </div>
        ) : allMoviesShown ? (
          <div className="flex animate-fade-up flex-col items-center">
            <Image
              src="/poster.png"
              alt="Ícone de filme"
              width={160}
              height={213}
              className="h-auto w-28 opacity-90 sm:w-36"
            />
            <p className="mt-6 max-w-md font-display text-3xl tracking-wide text-zinc-200 sm:text-4xl">
              Ops, hoje não é dia de assistir filme. Bora codar! 🚀
            </p>
          </div>
        ) : (
          <div className="flex animate-fade-up flex-col items-center">
            <div className="mb-8 flex items-end gap-3" aria-hidden>
              {[-8, 0, 8].map((r, i) => (
                <div
                  key={r}
                  className={`flex items-center justify-center rounded-lg border border-white/10 bg-graphite-800 font-display text-5xl text-zinc-600 shadow-xl shadow-black/50 ${
                    i === 1 ? "h-44 w-28 sm:h-52 sm:w-32" : "h-36 w-24 sm:h-44 sm:w-28"
                  }`}
                  style={{ transform: `rotate(${r}deg)` }}
                >
                  ?
                </div>
              ))}
            </div>
            <h1 className="font-display text-5xl tracking-wide sm:text-6xl lg:text-7xl">
              Não sabe o que <span className="text-accent">assistir?</span>
            </h1>
            <p className="mt-4 max-w-md text-zinc-400">
              Deixe o CinePick escolher por você: um filme, uma sinopse e pronto.
            </p>
            {error && <p className="mt-4 text-accent">{error}</p>}
            <PickButton
              onClick={fetchRandomMovie}
              loading={loading}
              label="Encontrar filme"
              className="mt-8"
            />
          </div>
        )}
        <details className="mt-10 w-full max-w-xl rounded-xl border border-white/5 bg-graphite-900/60 p-4 text-left">
          <summary className="cursor-pointer select-none text-sm font-medium text-zinc-300">
            Filtros do sorteio
            {hasActiveFilters(filters) && (
              <span className="ml-2 text-accent">• ativos</span>
            )}
          </summary>
          <div className="mt-4">
            <MovieFilters value={filters} onChange={setFilters} />
          </div>
        </details>
        {(showMovie || allMoviesShown) && error && (
          <p className="mt-4 text-accent">{error}</p>
        )}
        {allMoviesShown && !showMovie && (
          <p className="mt-4 text-sm text-zinc-500">
            Você já viu todos os filmes sugeridos nesta sessão.
          </p>
        )}
      </div>
    </div>
  );
}

function PickButton({
  onClick,
  loading,
  label,
  className = "",
}: {
  onClick: () => void;
  loading: boolean;
  label: string;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-busy={loading}
      className={`inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-white shadow-lg shadow-accent/20 transition duration-200 hover:bg-accent-hover active:scale-95 ${className}`}
    >
      {loading ? "Carregando..." : label}
    </button>
  );
}
