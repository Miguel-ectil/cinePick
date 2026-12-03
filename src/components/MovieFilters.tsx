"use client";
import { useEffect, useState } from "react";
import {
  EMPTY_FILTERS,
  errorMessage,
  fetchGenres,
  Genre,
  hasActiveFilters,
  MovieFilters as Filters,
} from "@/lib/tmdb";

const RATINGS = ["5", "6", "7", "8"];
const selectClass =
  "w-full rounded-lg border border-white/10 bg-graphite-800 px-3 py-2 text-sm text-zinc-200 outline-none transition focus:border-accent disabled:opacity-50";

export default function MovieFilters({
  value,
  onChange,
}: {
  value: Filters;
  onChange: (filters: Filters) => void;
}) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchGenres()
      .then((g) => !cancelled && setGenres(g))
      .catch(
        (err) =>
          !cancelled &&
          setError(errorMessage(err, "Não foi possível carregar os gêneros.")),
      );
    return () => {
      cancelled = true;
    };
  }, []);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1899 }, (_, i) => currentYear - i);
  const set = (patch: Partial<Filters>) => onChange({ ...value, ...patch });

  return (
    <div className="w-full text-left">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="text-xs text-zinc-500">
          Gênero
          <select
            className={`${selectClass} mt-1`}
            value={value.genre}
            disabled={genres.length === 0}
            onChange={(e) => set({ genre: e.target.value })}
          >
            <option value="">Todos</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-zinc-500">
          Ano de lançamento
          <select
            className={`${selectClass} mt-1`}
            value={value.year}
            onChange={(e) => set({ year: e.target.value })}
          >
            <option value="">Qualquer</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-zinc-500">
          Avaliação mínima
          <select
            className={`${selectClass} mt-1`}
            value={value.minRating}
            onChange={(e) => set({ minRating: e.target.value })}
          >
            <option value="">Qualquer</option>
            {RATINGS.map((r) => (
              <option key={r} value={r}>
                {r}+ ★
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-xs">
        <span className="text-accent">{error}</span>
        {hasActiveFilters(value) && (
          <button
            onClick={() => onChange(EMPTY_FILTERS)}
            className="text-zinc-400 underline-offset-2 hover:text-white hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </div>
    </div>
  );
}
