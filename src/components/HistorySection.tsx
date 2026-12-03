"use client";
import EmptyState from "./EmptyState";
import MovieGrid from "./MovieGrid";
import { useMovieLists } from "./MovieProvider";
import { ListSkeleton } from "./WatchlistSection";
import { HISTORY_LIMIT } from "@/lib/lists";

export default function HistorySection() {
  const { hydrated, history, clearHistory } = useMovieLists();

  if (!hydrated) return <ListSkeleton />;
  if (history.length === 0) {
    return (
      <EmptyState
        title="Nenhum filme sorteado ainda"
        description="Os filmes sorteados na página Descobrir aparecem aqui."
        action={{ href: "/", label: "Sortear um filme" }}
      />
    );
  }
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm text-zinc-500">
          {history.length} de no máximo {HISTORY_LIMIT} sorteios
        </p>
        <button
          onClick={() => {
            if (window.confirm("Limpar todo o histórico de sorteios?")) clearHistory();
          }}
          className="rounded-lg border border-white/15 px-4 py-2 text-sm transition hover:border-accent hover:text-accent"
        >
          Limpar histórico
        </button>
      </div>
      <MovieGrid movies={history} />
    </>
  );
}
