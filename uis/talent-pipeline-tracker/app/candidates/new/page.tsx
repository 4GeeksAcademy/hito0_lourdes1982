"use client";

import Link from "next/link";
import { CandidateForm } from "@/components/candidates/candidate-form";
import { createRecord } from "@/services/records";

export default function NewCandidatePage() {
  return (
    <section className="min-h-full bg-[linear-gradient(135deg,#f3f6f1_0%,#ffffff_55%,#f2f5f6_100%)]">
      <div className="mx-auto grid max-w-6xl gap-9 px-5 py-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-14 md:py-14">
        <div>
          <Link
            className="text-sm font-medium text-emerald-900 underline-offset-4 hover:underline"
            href="/"
          >
            Volver a candidaturas
          </Link>
          <p className="mt-12 text-xs font-semibold uppercase text-emerald-900">
            People &amp; Talent
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-zinc-950 sm:text-4xl">
            Nueva candidatura
          </h1>
          <p className="mt-3 text-sm text-zinc-600">
            Asistente de Dirección | Medellín
          </p>
        </div>

        <CandidateForm onSubmit={createRecord} />
      </div>
    </section>
  );
}