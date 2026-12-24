import { Suspense } from "react";
import { RecordList } from "@/components/records/record-list";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl px-6 py-10">
          <p className="text-sm text-zinc-600" role="status">Cargando listado...</p>
        </main>
      }
    >
      <RecordList />
    </Suspense>
  );
}