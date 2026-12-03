const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const API_BASE = "https://api.themoviedb.org/3";

export type Movie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  vote_average?: number;
};

export type Genre = { id: number; name: string };

export type CastMember = {
  id: number;
  name: string;
  character?: string;
  profile_path: string | null;
};

export type MovieDetails = Movie & {
  original_title?: string;
  runtime?: number | null;
  genres: Genre[];
  cast: CastMember[];
  trailerKey: string | null;
};

export type MovieCategory = "popular" | "top_rated" | "now_playing";

/** Valores em texto; "" significa "sem filtro". */
export type MovieFilters = { genre: string; year: string; minRating: string };

export const EMPTY_FILTERS: MovieFilters = { genre: "", year: "", minRating: "" };

export type MoviePage = { results: Movie[]; page: number; totalPages: number };

export const IMAGE_BASE = "https://image.tmdb.org/t/p";

/** Erro com mensagem já pronta para ser exibida ao usuário. */
export class TmdbError extends Error {}

type Params = Record<string, string | number | undefined>;

async function request<T>(path: string, params: Params = {}): Promise<T> {
  if (!API_KEY) {
    throw new TmdbError(
      "Chave do TMDB não configurada. Defina NEXT_PUBLIC_TMDB_API_KEY no arquivo .env.local e reinicie o servidor.",
    );
  }

  const query = new URLSearchParams({ api_key: API_KEY, language: "pt-BR" });
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}?${query}`);
  } catch {
    throw new TmdbError("Não foi possível conectar ao TMDB. Verifique sua conexão.");
  }

  if (!response.ok) {
    throw new TmdbError(
      response.status === 401
        ? "O TMDB recusou a chave de API (401). Verifique NEXT_PUBLIC_TMDB_API_KEY."
        : `O TMDB retornou um erro (${response.status}). Tente novamente.`,
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new TmdbError("Resposta inválida do TMDB.");
  }
}

export function errorMessage(err: unknown, fallback: string): string {
  return err instanceof TmdbError ? err.message : fallback;
}

export function hasActiveFilters(f: MovieFilters): boolean {
  return Boolean(f.genre || f.year || f.minRating);
}

type RawPage = { results?: Movie[]; page?: number; total_pages?: number };

function toPage(raw: RawPage): MoviePage {
  return {
    results: raw.results ?? [],
    page: raw.page ?? 1,
    totalPages: raw.total_pages ?? 1,
  };
}

/**
 * Sem filtros usa os endpoints de categoria (populares, mais bem avaliados,
 * lançamentos). Com filtros usa /discover/movie, que é o endpoint oficial do
 * TMDB para filtrar por gênero, ano e nota; a categoria vira a ordenação.
 */
export async function fetchMoviesPage(
  category: MovieCategory,
  filters: MovieFilters = EMPTY_FILTERS,
  page = 1,
): Promise<MoviePage> {
  if (!hasActiveFilters(filters)) {
    return toPage(await request<RawPage>(`/movie/${category}`, { page }));
  }

  const params: Params = {
    page,
    with_genres: filters.genre,
    primary_release_year: filters.year,
    "vote_average.gte": filters.minRating,
  };
  // Evita que filmes com pouquíssimos votos dominem o filtro por nota.
  if (filters.minRating) params["vote_count.gte"] = 100;

  if (category === "popular") {
    params.sort_by = "popularity.desc";
  } else if (category === "top_rated") {
    params.sort_by = "vote_average.desc";
    params["vote_count.gte"] = 300;
  } else {
    params.sort_by = "primary_release_date.desc";
    params["primary_release_date.lte"] = new Date().toISOString().slice(0, 10);
    params["vote_count.gte"] = params["vote_count.gte"] ?? 1;
  }

  return toPage(await request<RawPage>("/discover/movie", params));
}

/** Lista usada no sorteio: filmes populares (endpoint original), filtrados se houver filtros. */
export async function fetchDiscoverMovies(
  filters: MovieFilters = EMPTY_FILTERS,
): Promise<Movie[]> {
  return (await fetchMoviesPage("popular", filters, 1)).results;
}

let genresPromise: Promise<Genre[]> | null = null;

/** Gêneros oficiais do TMDB (carregados uma vez por sessão). */
export function fetchGenres(): Promise<Genre[]> {
  if (!genresPromise) {
    genresPromise = request<{ genres?: Genre[] }>("/genre/movie/list")
      .then((data) => data.genres ?? [])
      .catch((err) => {
        genresPromise = null;
        throw err;
      });
  }
  return genresPromise;
}

type RawVideo = {
  key: string;
  site: string;
  type: string;
  official?: boolean;
  iso_639_1?: string;
};

type RawDetails = Movie & {
  original_title?: string;
  runtime?: number | null;
  genres?: Genre[];
  credits?: { cast?: CastMember[] };
  videos?: { results?: RawVideo[] };
};

function pickTrailer(videos: RawVideo[] = []): string | null {
  const trailers = videos.filter(
    (v) => v.site === "YouTube" && v.type === "Trailer",
  );
  const score = (v: RawVideo) =>
    (v.official ? 2 : 0) + (v.iso_639_1 === "pt" ? 1 : 0);
  trailers.sort((a, b) => score(b) - score(a));
  return trailers[0]?.key ?? null;
}

/** Detalhes, créditos e vídeos numa única chamada (append_to_response). */
export async function fetchMovieDetails(id: number): Promise<MovieDetails> {
  const d = await request<RawDetails>(`/movie/${id}`, {
    append_to_response: "credits,videos",
    include_video_language: "pt,en,null",
  });
  return {
    ...d,
    genres: d.genres ?? [],
    cast: (d.credits?.cast ?? []).slice(0, 10),
    trailerKey: pickTrailer(d.videos?.results),
  };
}

export function releaseYear(movie: Movie): string | null {
  return movie.release_date ? movie.release_date.slice(0, 4) : null;
}
