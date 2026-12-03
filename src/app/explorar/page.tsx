import type { Metadata } from "next";
import PageHeading from "@/components/PageHeading";
import ExploreSection from "@/components/ExploreSection";

export const metadata: Metadata = { title: "Explorar · CinePick" };

export default function ExplorarPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeading
        eyebrow="Explorar"
        title="Em cartaz no TMDB"
        description="Navegue pelos filmes populares, mais bem avaliados e lançamentos."
      />
      <ExploreSection />
    </div>
  );
}
