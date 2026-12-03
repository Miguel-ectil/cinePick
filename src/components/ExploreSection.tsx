"use client";
import { useEffect, useState } from "react";
import MovieGrid from "./MovieGrid";
import MovieFilters from "./MovieFilters";
import {
  EMPTY_FILTERS,
  errorMessage,
  fetchMoviesPage,
  hasActiveFilters,
  Movie,
  MovieCategory,
  MovieFilters as Filters,
} from "@/lib/tmdb";

const categories: { id: MovieCategory; label: string }[] = [
  { id: "popular", label: "Populares" },
  { id: "top_rated", label: "Mais bem avaliados" },
  { id: "now_playing", label: "Lançamentos" },
];

export default function ExploreSection() {
  const [category, setCategory] = useState<MovieCategory>("popular");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setMovies([]);
    fetchMoviesPage(category, filters, 1)
      .then((p) => {
        if (cancelled) return;
        setMovies(p.results);
        setPage(p.page);
        setTotalPages(p.totalPages);
      })
      .catch((err) => {
        if (!cancelled)
          setError(errorMessage(err, "Não foi possível carregar os filmes."));
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [category, filters]);

  async function loadMore() {
    setLoadingMore(true);
    setError("");
    try {
      const p = await fetchMoviesPage(category, filters, page + 1);
      setMovies((prev) => {
        const ids = new Set(prev.map((m) => m.id));
        return [...prev, ...p.results.filter((m) => !ids.has(m.id))];
      });
      setPage(p.page);
      setTotalPages(p.totalPages);
    } catch (err) {
      setError(errorMessage(err, "Não foi possível carregar mais filmes."));
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section className="mt-8">
      <div
        role="tablist"
        aria-label="Categorias"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {categories.map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            aria-selected={category === id}
            onClick={() => setCategory(id)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              category === id
                ? "border-accent bg-accent text-white"
                : "border-white/10 text-zinc-300 hover:border-white/30 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-white/5 bg-graphite-900/60 p-4">
        <MovieFilters value={filters} onChange={setFilters} />
      </div>

      <div className="mt-8" aria-live="polite">
        {error && <p className="mb-4 text-accent">{error}</p>}
        {loading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[2/3] animate-pulse rounded-lg bg-graphite-800"
              />
            ))}
          </div>
        )}
        {!loading && !error && movies.length === 0 && (
          <p className="text-zinc-400">
            Nenhum filme encontrado
            {hasActiveFilters(filters) ? " com esses filtros." : "."}
          </p>
        )}
        {movies.length > 0 && <MovieGrid movies={movies} />}
        {!loading && movies.length > 0 && page < totalPages && (
          <div className="mt-8 text-center">
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="rounded-lg border border-white/15 px-6 py-2.5 text-sm font-semibold transition hover:border-white/40 disabled:opacity-60"
            >
              {loadingMore ? "Carregando..." : "Carregar mais"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
