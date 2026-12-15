"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import candidatesFixture from "@/fixtures/candidates.json";
import { CandidateForm } from "@/components/candidates/candidate-form";
import { getRecord, replaceRecord } from "@/services/records";
import type { RecordOut } from "@/types/api";

type RemoteState =
  | { kind: "loading" }
  | { kind: "ready"; record: RecordOut }
  | { kind: "error"; message: string };

const isLocalDemo =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_API_URL === "mock://tracker";

const candidates = candidatesFixture as RecordOut[];

export function CandidateEditForm({ id }: { id: string }) {
  const [remoteResult, setRemoteResult] = useState<{ id: string; state: RemoteState }>({
    id,
    state: { kind: "loading" },
  });
  const remoteState = remoteResult.id === id ? remoteResult.state : { kind: "loading" as const };
  const candidate = isLocalDemo ? candidates.find((record) => record.id === id) : undefined;

  useEffect(() => {
    if (isLocalDemo) return;

    let active = true;

    async function loadRecord() {
      try {
        const response = await getRecord(id);
        if (!active) return;

        if (response.ok) {
          const record = (await response.json()) as RecordOut;
          if (active) setRemoteResult({ id, state: { kind: "ready", record } });
        } else {
          if (active) {
            setRemoteResult({
              id,
              state: {
                kind: "error",
                message: `La solicitud respondió con HTTP ${response.status}.`,
              },
            });
          }
        }
      } catch {
        if (active) {
          setRemoteResult({
            id,
            state: {
              kind: "error",
              message: "No se pudo conectar con el servicio de candidaturas.",
            },
          });
        }
      }
    }

    void loadRecord();
    return () => {
      active = false;
    };
  }, [id]);

  if (!isLocalDemo) {
    const loadedRecord = remoteState.kind === "ready" ? remoteState.record : undefined;

    return (
      <main className="mx-auto w-full max-w-4xl px-6 py-10">
        <Link className="text-sm font-medium text-emerald-800 underline underline-offset-4" href={`/candidates/${id}`}>
          Volver al detalle
        </Link>
        <p className="mt-8 text-sm font-medium uppercase tracking-wide text-emerald-700">Candidaturas</p>
        <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Editar candidatura</h1>
        {remoteState.kind === "loading" && (
          <p className="mt-8 text-sm text-zinc-600" role="status">Consultando candidatura...</p>
        )}
        {remoteState.kind === "error" && (
          <p className="mt-8 border-l-4 border-red-600 bg-red-50 px-5 py-4 text-sm text-red-900" role="alert">
            {remoteState.message}
          </p>
        )}
        {loadedRecord && (
          <CandidateForm
            initialValues={loadedRecord}
            onSubmit={(record) => replaceRecord(id, record)}
            submitLabel="Guardar cambios"
            successTitle="Candidatura actualizada"
            successAction={(
              <Link
                className="mt-7 inline-flex min-h-11 items-center rounded-md bg-emerald-900 px-5 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900"
                href={`/candidates/${id}`}
              >
                Volver al detalle
              </Link>
            )}
          />
        )}
      </main>
    );
  }

  if (!candidate) {
    return (
      <main className="mx-auto w-full max-w-4xl px-6 py-10">
        <Link className="text-sm font-medium text-emerald-800 underline underline-offset-4" href="/">
          Volver al listado
        </Link>
        <p className="mt-8 border-l-4 border-zinc-400 bg-zinc-50 px-5 py-4 text-sm text-zinc-700" role="status">
          No se encontró esta candidatura en la muestra local.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link className="text-sm font-medium text-emerald-800 underline underline-offset-4" href={`/candidates/${id}`}>
            Volver al detalle
          </Link>
          <p className="mt-8 text-sm font-medium uppercase tracking-wide text-emerald-700">Candidaturas</p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Editar candidatura</h1>
        </div>
        <span className="border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase text-amber-900">
          Muestra local de demostración
        </span>
      </div>
      <CandidateForm
        initialValues={candidate}
        onSubmit={(record) => replaceRecord(id, record)}
        submitLabel="Guardar cambios"
        successTitle="Candidatura actualizada"
        successAction={(
          <Link
            className="mt-7 inline-flex min-h-11 items-center rounded-md bg-emerald-900 px-5 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900"
            href={`/candidates/${id}`}
          >
            Volver al detalle
          </Link>
        )}
      />
    </main>
  );
}