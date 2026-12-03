import MovieCard from "./MovieCard";
import { Movie } from "@/lib/tmdb";

export default function MovieGrid({
  movies,
  removeIcon,
}: {
  movies: Movie[];
  removeIcon?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {movies.map((movie, i) => (
        <div
          key={movie.id}
          className="animate-fade-up"
          style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
        >
          <MovieCard movie={movie} removeIcon={removeIcon} />
        </div>
      ))}
    </div>
  );
}
