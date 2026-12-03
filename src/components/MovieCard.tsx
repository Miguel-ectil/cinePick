"use client";
import Poster from "./Poster";
import SaveButton from "./SaveButton";
import { useMovieLists } from "./MovieProvider";
import { Movie, releaseYear } from "@/lib/tmdb";

export default function MovieCard({
  movie,
  removeIcon,
}: {
  movie: Movie;
  removeIcon?: boolean;
}) {
  const { openMovie } = useMovieLists();
  const year = releaseYear(movie);
  const rating = movie.vote_average;

  return (
    <article className="group relative">
      <button
        onClick={() => openMovie(movie)}
        aria-label={`Ver detalhes de ${movie.title}`}
        className="block w-full text-left"
      >
        <div className="relative">
          <Poster
            path={movie.poster_path}
            title={movie.title}
            size="w342"
            className="shadow-lg shadow-black/40 ring-1 ring-white/5 transition duration-300 group-hover:-translate-y-1 group-hover:ring-accent/50"
          />
          {rating ? (
            <span className="absolute right-2 top-2 rounded-md bg-ink/80 px-1.5 py-0.5 text-xs font-semibold text-white backdrop-blur">
              <span className="text-accent">★</span> {rating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <h3 className="mt-2 line-clamp-1 text-sm font-medium text-zinc-100">
          {movie.title}
        </h3>
        {year && <p className="text-xs text-zinc-500">{year}</p>}
      </button>
      <SaveButton
        movie={movie}
        removeIcon={removeIcon}
        className="absolute left-2 top-2"
      />
    </article>
  );
}
