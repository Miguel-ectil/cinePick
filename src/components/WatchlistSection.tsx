"use client";
import EmptyState from "./EmptyState";
import MovieGrid from "./MovieGrid";
import { useMovieLists } from "./MovieProvider";

export default function WatchlistSection() {
  const { hydrated, watchlist } = useMovieLists();

  if (!hydrated) return <ListSkeleton />;
  if (watchlist.length === 0) {
    return (
      <EmptyState
        title="Sua lista está vazia"
        description="Salve filmes pelo ícone de marcador nos cards ou nos detalhes. Explore os lançamentos e os mais bem avaliados para começar."
        action={{ href: "/explorar", label: "Explorar filmes" }}
      />
    );
  }
  return (
    <>
      <p className="mb-4 text-sm text-zinc-500">
        {watchlist.length} {watchlist.length === 1 ? "filme salvo" : "filmes salvos"}
      </p>
      <MovieGrid movies={watchlist} removeIcon />
    </>
  );
}

export function ListSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-graphite-800" />
      ))}
    </div>
  );
}
