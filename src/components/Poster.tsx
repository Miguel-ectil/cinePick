import Image from "next/image";
import { IMAGE_BASE } from "@/lib/tmdb";

type Props = {
  path: string | null;
  title: string;
  size?: "w342" | "w500";
  className?: string;
  priority?: boolean;
  sizes?: string;
};

/** Poster do TMDB com fallback visual quando o filme não tem imagem. */
export default function Poster({
  path,
  title,
  size = "w500",
  className = "",
  priority,
  sizes = "(max-width: 640px) 50vw, 240px",
}: Props) {
  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-lg bg-graphite-800 ${className}`}
    >
      {path ? (
        <Image
          src={`${IMAGE_BASE}/${size}${path}`}
          alt={`Poster de ${title}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center p-3 text-center text-xs text-zinc-500">
          {title}
        </div>
      )}
    </div>
  );
}
