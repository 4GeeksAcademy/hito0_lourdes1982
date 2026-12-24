import { Suspense } from "react";
import { CandidateDetail } from "@/components/candidates/candidate-detail";

interface CandidatePageProps {
  params: Promise<{ id: string }>;
}

async function CandidatePageContent({ params }: CandidatePageProps) {
  const { id } = await params;
  return <CandidateDetail id={id} />;
}

export default function CandidatePage({ params }: CandidatePageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-4xl px-6 py-10">
          <p className="text-sm text-zinc-600" role="status">Cargando candidatura...</p>
        </main>
      }
    >
      <CandidatePageContent params={params} />
    </Suspense>
  );
}