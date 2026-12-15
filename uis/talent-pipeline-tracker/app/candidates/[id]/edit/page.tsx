import { Suspense } from "react";
import { CandidateEditForm } from "@/components/candidates/candidate-edit-form";

interface CandidateEditPageProps {
  params: Promise<{ id: string }>;
}

async function CandidateEditPageContent({ params }: CandidateEditPageProps) {
  const { id } = await params;
  return <CandidateEditForm id={id} />;
}

export default function CandidateEditPage({ params }: CandidateEditPageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-4xl px-6 py-10">
          <p className="text-sm text-zinc-600" role="status">Cargando candidatura...</p>
        </main>
      }
    >
      <CandidateEditPageContent params={params} />
    </Suspense>
  );
}