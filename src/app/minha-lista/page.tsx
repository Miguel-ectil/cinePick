import type { Metadata } from "next";
import PageHeading from "@/components/PageHeading";
import WatchlistSection from "@/components/WatchlistSection";

export const metadata: Metadata = { title: "Minha lista · CinePick" };

export default function MinhaListaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeading
        eyebrow="Minha lista"
        title="Para assistir depois"
        description="Os filmes que você salvar ficarão reunidos aqui."
      />
      <div className="mt-8">
        <WatchlistSection />
      </div>
    </div>
  );
}
