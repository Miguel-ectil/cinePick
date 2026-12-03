import type { Metadata } from "next";
import PageHeading from "@/components/PageHeading";
import HistorySection from "@/components/HistorySection";

export const metadata: Metadata = { title: "Histórico · CinePick" };

export default function HistoricoPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeading
        eyebrow="Histórico"
        title="Filmes sorteados"
        description="Os últimos filmes que o CinePick escolheu para você."
      />
      <div className="mt-8">
        <HistorySection />
      </div>
    </div>
  );
}
