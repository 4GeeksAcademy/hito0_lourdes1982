"use client";

import Link from "next/link";
import type { RecordOut } from "@/types/api";
import { getStageLabel, getStatusLabel } from "@/utils/status-stage-labels";

function displayDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Sin dato";

  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}

export function CandidateInfo({
  candidate,
  isLocalDemo,
}: {
  candidate: RecordOut;
  isLocalDemo: boolean;
}) {
  return (
    <>
      <Link
        className="text-sm font-medium text-emerald-800 underline underline-offset-4"
        href="/"
      >
        Volver al listado
      </Link>
      <div className="mt-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">
            Candidatura
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">
            {candidate.full_name}
          </h1>
          <p className="mt-1 text-zinc-600">{candidate.position}</p>
        </div>
        {isLocalDemo && (
          <span className="border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase text-amber-900">
            Muestra local de demostración
          </span>
        )}
      </div>

      <dl className="mt-8 grid gap-x-8 sm:grid-cols-2">
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">ID</dt>
          <dd className="mt-1 break-all font-medium text-zinc-950">{candidate.id}</dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Email</dt>
          <dd className="mt-1 break-all font-medium text-zinc-950">{candidate.email}</dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Teléfono</dt>
          <dd className="mt-1 font-medium text-zinc-950">{candidate.phone}</dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Perfil de LinkedIn</dt>
          <dd className="mt-1 font-medium text-zinc-950">
            {candidate.linkedin_url ? (
              <a
                className="text-emerald-800 underline underline-offset-4"
                href={candidate.linkedin_url}
                rel="noreferrer"
                target="_blank"
              >
                Ver perfil
              </a>
            ) : (
              "No indicado"
            )}
          </dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">CV</dt>
          <dd className="mt-1 font-medium text-zinc-950">
            {candidate.cv_url ? (
              <a
                className="text-emerald-800 underline underline-offset-4"
                href={candidate.cv_url}
                rel="noreferrer"
                target="_blank"
              >
                Abrir CV
              </a>
            ) : (
              "No indicado"
            )}
          </dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Experiencia</dt>
          <dd className="mt-1 font-medium text-zinc-950">
            {candidate.experience_years} años
          </dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Fecha de candidatura</dt>
          <dd className="mt-1 font-medium text-zinc-950">
            {displayDate(candidate.applied_at)}
          </dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Última actualización</dt>
          <dd className="mt-1 font-medium text-zinc-950">
            {displayDate(candidate.updated_at)}
          </dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Notas registradas</dt>
          <dd className="mt-1 font-medium text-zinc-950">
            {candidate.notes_count}
          </dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Estado</dt>
          <dd className="mt-1 font-medium text-zinc-950">
            {getStatusLabel(candidate.status) ?? "Sin dato"}
          </dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Etapa</dt>
          <dd className="mt-1 font-medium text-zinc-950">
            {getStageLabel(candidate.stage) ?? "Sin dato"}
          </dd>
        </div>
      </dl>
    </>
  );
}