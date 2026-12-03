"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import MovieDetailsModal from "./MovieDetailsModal";
import {
  addToList,
  HISTORY_KEY,
  parseStoredMovies,
  pushHistory,
  removeFromList,
  WATCHLIST_KEY,
} from "@/lib/lists";
import { Movie } from "@/lib/tmdb";

type MovieLists = {
  /** false até o localStorage ser lido no navegador (evita divergência na hidratação). */
  hydrated: boolean;
  watchlist: Movie[];
  history: Movie[];
  isSaved: (id: number) => boolean;
  toggleSaved: (movie: Movie) => void;
  removeFromWatchlist: (id: number) => void;
  recordPick: (movie: Movie) => void;
  clearHistory: () => void;
  openMovie: (movie: Movie) => void;
};

const Ctx = createContext<MovieLists | null>(null);

export function useMovieLists(): MovieLists {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useMovieLists precisa estar dentro de MovieProvider");
  return ctx;
}

function persist(key: string, movies: Movie[]) {
  try {
    const next = JSON.stringify(movies);
    if (localStorage.getItem(key) !== next) localStorage.setItem(key, next);
  } catch {
    // armazenamento indisponível ou cheio: a lista segue funcionando em memória
  }
}

export default function MovieProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [history, setHistory] = useState<Movie[]>([]);
  const [selected, setSelected] = useState<Movie | null>(null);

  useEffect(() => {
    const load = () => {
      setWatchlist(parseStoredMovies(localStorage.getItem(WATCHLIST_KEY)));
      setHistory(parseStoredMovies(localStorage.getItem(HISTORY_KEY)));
    };
    load();
    setHydrated(true);
    // mantém outras abas sincronizadas
    const onStorage = (e: StorageEvent) => {
      if (e.key === WATCHLIST_KEY || e.key === HISTORY_KEY) load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (hydrated) persist(WATCHLIST_KEY, watchlist);
  }, [watchlist, hydrated]);

  useEffect(() => {
    if (hydrated) persist(HISTORY_KEY, history);
  }, [history, hydrated]);

  const savedIds = useMemo(() => new Set(watchlist.map((m) => m.id)), [watchlist]);

  const value = useMemo<MovieLists>(
    () => ({
      hydrated,
      watchlist,
      history,
      isSaved: (id) => savedIds.has(id),
      toggleSaved: (movie) =>
        setWatchlist((list) =>
          list.some((m) => m.id === movie.id)
            ? removeFromList(list, movie.id)
            : addToList(list, movie),
        ),
      removeFromWatchlist: (id) => setWatchlist((list) => removeFromList(list, id)),
      recordPick: (movie) => setHistory((list) => pushHistory(list, movie)),
      clearHistory: () => setHistory([]),
      openMovie: setSelected,
    }),
    [hydrated, watchlist, history, savedIds],
  );

  const close = useCallback(() => setSelected(null), []);

  return (
    <Ctx.Provider value={value}>
      {children}
      {selected && <MovieDetailsModal movie={selected} onClose={close} />}
    </Ctx.Provider>
  );
}
