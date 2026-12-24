"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import candidatesFixture from "@/fixtures/candidates.json";
import { getRecord } from "@/services/records";
import type { RecordOut } from "@/types/api";
import { CandidateInfo } from "@/components/candidates/candidate-info";
import { CandidateProgress } from "@/components/candidates/candidate-progress";
import { NotesPanel } from "@/components/candidates/notes-panel";

type RemoteState =
  | { kind: "loading" }
  | { kind: "ready"; record: RecordOut }
  | { kind: "error"; message: string };

const isLocalDemo =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_API_URL === "mock://tracker";

const candidates = candidatesFixture as RecordOut[];

export function CandidateDetail({ id }: { id: string }) {
  const [remoteResult, setRemoteResult] = useState<{ id: string; state: RemoteState }>({
    id,
    state: { kind: "loading" },
  });
  const [savedCandidate, setSavedCandidate] = useState<RecordOut | null>(null);

  const remoteState =
    remoteResult.id === id
      ? remoteResult.state
      : { kind: "loading" as const };
  const fixtureCandidate = isLocalDemo
    ? candidates.find((record) => record.id === id)
    : undefined;
  const loadedCandidate =
    remoteState.kind === "ready" ? remoteState.record : undefined;
  const baseCandidate = isLocalDemo ? fixtureCandidate : loadedCandidate;
  const candidate =
    savedCandidate?.id === id ? savedCandidate : baseCandidate;

  function handleSaved(record: RecordOut) {
    setSavedCandidate(record);
  }

  useEffect(() => {
    if (isLocalDemo) return;

    let active = true;

    async function loadRecord() {
      try {
        const response = await getRecord(id);
        if (!active) return;

        if (!response.ok) {
          setRemoteResult({
            id,
            state: {
              kind: "error",
              message: `La solicitud respondió con HTTP ${response.status}.`,
            },
          });
          return;
        }

        const record = (await response.json()) as RecordOut;
        if (active) setRemoteResult({ id, state: { kind: "ready", record } });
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

  if (!isLocalDemo && remoteState.kind !== "ready") {
    return (
      <main className="mx-auto w-full max-w-4xl px-6 py-10">
        <Link
          className="text-sm font-medium text-emerald-800 underline underline-offset-4"
          href="/"
        >
          Volver al listado
        </Link>
        <p className="mt-8 text-sm font-medium uppercase tracking-wide text-emerald-700">
          Candidaturas
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Detalle</h1>
        {remoteState.kind === "loading" && (
          <p className="mt-8 text-sm text-zinc-600" role="status">
            Consultando candidatura...
          </p>
        )}
        {remoteState.kind === "error" && (
          <p
            className="mt-8 border-l-4 border-red-600 bg-red-50 px-5 py-4 text-sm text-red-900"
            role="alert"
          >
            {remoteState.message}
          </p>
        )}
      </main>
    );
  }

  if (!candidate) {
    return (
      <main className="mx-auto w-full max-w-4xl px-6 py-10">
        <Link
          className="text-sm font-medium text-emerald-800 underline underline-offset-4"
          href="/"
        >
          Volver al listado
        </Link>
        <p
          className="mt-8 border-l-4 border-zinc-400 bg-zinc-50 px-5 py-4 text-sm text-zinc-700"
          role="status"
        >
          No se encontró esta candidatura en la muestra local.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-10">
      <div key={id}>
        <CandidateInfo candidate={candidate} isLocalDemo={isLocalDemo} />

        {isLocalDemo ? (
          <p className="mt-8 border-l-4 border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            Las notas solo están disponibles con la API real.
          </p>
        ) : (
          <NotesPanel recordId={id} />
        )}

        <CandidateProgress
          candidate={candidate}
          onSaved={handleSaved}
        />
      </div>
    </main>
  );
}