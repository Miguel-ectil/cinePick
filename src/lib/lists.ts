import { Movie } from "./tmdb";

export const HISTORY_LIMIT = 50;
export const WATCHLIST_KEY = "cinepick:watchlist";
export const HISTORY_KEY = "cinepick:history";

/** Guarda só o necessário para exibir o card sem nova chamada à API. */
export function toSummary(m: Movie): Movie {
  return {
    id: m.id,
    title: m.title,
    overview: m.overview,
    poster_path: m.poster_path,
    backdrop_path: m.backdrop_path,
    release_date: m.release_date,
    vote_average: m.vote_average,
  };
}

export function addToList(list: Movie[], movie: Movie): Movie[] {
  return list.some((m) => m.id === movie.id) ? list : [toSummary(movie), ...list];
}

export function removeFromList(list: Movie[], id: number): Movie[] {
  return list.filter((m) => m.id !== id);
}

/** Registra no topo; ignora repetição consecutiva e respeita o limite. */
export function pushHistory(
  list: Movie[],
  movie: Movie,
  limit = HISTORY_LIMIT,
): Movie[] {
  if (list[0]?.id === movie.id) return list;
  return [toSummary(movie), ...list].slice(0, limit);
}

export function parseStoredMovies(raw: string | null): Movie[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const seen = new Set<number>();
    return data.filter((m): m is Movie => {
      const ok =
        m && typeof m.id === "number" && typeof m.title === "string" && !seen.has(m.id);
      if (ok) seen.add(m.id);
      return Boolean(ok);
    });
  } catch {
    return [];
  }
}
