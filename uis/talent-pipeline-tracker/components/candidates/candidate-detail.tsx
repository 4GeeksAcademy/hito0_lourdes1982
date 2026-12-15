"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import candidatesFixture from "@/fixtures/candidates.json";
import { getRecord, updateRecord } from "@/services/records";
import type { RecordOut, RecordPatch } from "@/types/api";
import { getStageLabel, getStatusLabel } from "@/utils/status-stage-labels";
import {
  RECORD_STAGE_VALUES,
  RECORD_STATUS_VALUES,
} from "@/components/records/record-list-controls";
import { NotesPanel } from "@/components/candidates/notes-panel";

type RemoteState =
  | { kind: "loading" }
  | { kind: "ready"; record: RecordOut }
  | { kind: "error"; message: string };

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "success" }
  | { kind: "error"; message: string };

const isLocalDemo =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_API_URL === "mock://tracker";

const candidates = candidatesFixture as RecordOut[];

function displayDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Sin dato";

  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}

export function CandidateDetail({ id }: { id: string }) {
  const [remoteResult, setRemoteResult] = useState<{ id: string; state: RemoteState }>({
    id,
    state: { kind: "loading" },
  });
  const [savedCandidate, setSavedCandidate] = useState<{ id: string; record: RecordOut } | null>(null);
  const [draftState, setDraftState] = useState<{
    id: string;
    status: string;
    stage: string;
  } | null>(null);
  const [saveResult, setSaveResult] = useState<{ id: string; state: SaveState }>({
    id,
    state: { kind: "idle" },
  });
  const remoteState = remoteResult.id === id ? remoteResult.state : { kind: "loading" as const };
  const fixtureCandidate = isLocalDemo
    ? candidates.find((record) => record.id === id)
    : undefined;
  const loadedCandidate = remoteState.kind === "ready" ? remoteState.record : undefined;
  const baseCandidate = isLocalDemo ? fixtureCandidate : loadedCandidate;
  const candidate = savedCandidate?.id === id ? savedCandidate.record : baseCandidate;
  const draft = draftState?.id === id ? draftState : null;
  const selectedStatus = draft?.status ?? candidate?.status ?? "";
  const selectedStage = draft?.stage ?? candidate?.stage ?? "";
  const saveState = saveResult.id === id ? saveResult.state : { kind: "idle" as const };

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

        const record = await response.json() as RecordOut;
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

  function updateDraft(field: "status" | "stage", value: string) {
    if (!candidate) return;

    setDraftState((current) => {
      const currentDraft = current?.id === id
        ? current
        : { id, status: candidate.status, stage: candidate.stage };
      return { ...currentDraft, [field]: value };
    });
    setSaveResult({ id, state: { kind: "idle" } });
  }

  async function saveStatusAndStage() {
    if (!candidate) return;

    const patch: RecordPatch = {};
    if (selectedStatus !== candidate.status) patch.status = selectedStatus;
    if (selectedStage !== candidate.stage) patch.stage = selectedStage;
    if (Object.keys(patch).length === 0) return;

    setSaveResult({ id, state: { kind: "saving" } });

    try {
      const updatedCandidate = await updateRecord(id, patch);
      setSavedCandidate({ id, record: updatedCandidate });
      setDraftState({ id, status: updatedCandidate.status, stage: updatedCandidate.stage });
      setSaveResult({ id, state: { kind: "success" } });
    } catch {
      setSaveResult({
        id,
        state: {
          kind: "error",
          message: "No se pudieron guardar los cambios. Revisa la conexión e inténtalo de nuevo.",
        },
      });
    }
  }

  if (!isLocalDemo && remoteState.kind !== "ready") {
    return (
      <main className="mx-auto w-full max-w-4xl px-6 py-10">
        <Link className="text-sm font-medium text-emerald-800 underline underline-offset-4" href="/">
          Volver al listado
        </Link>
        <p className="mt-8 text-sm font-medium uppercase tracking-wide text-emerald-700">Candidaturas</p>
        <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Detalle</h1>
        {remoteState.kind === "loading" && (
          <p className="mt-8 text-sm text-zinc-600" role="status">Consultando candidatura...</p>
        )}
        {remoteState.kind === "error" && (
          <p className="mt-8 border-l-4 border-red-600 bg-red-50 px-5 py-4 text-sm text-red-900" role="alert">
            {remoteState.message}
          </p>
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
    <main className="mx-auto w-full max-w-4xl px-6 py-10">
      <Link className="text-sm font-medium text-emerald-800 underline underline-offset-4" href="/">
        Volver al listado
      </Link>
      <div className="mt-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Candidatura</p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">{candidate.full_name}</h1>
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
              <a className="text-emerald-800 underline underline-offset-4" href={candidate.linkedin_url} rel="noreferrer" target="_blank">
                Ver perfil
              </a>
            ) : "No indicado"}
          </dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">CV</dt>
          <dd className="mt-1 font-medium text-zinc-950">
            {candidate.cv_url ? (
              <a className="text-emerald-800 underline underline-offset-4" href={candidate.cv_url} rel="noreferrer" target="_blank">
                Abrir CV
              </a>
            ) : "No indicado"}
          </dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Experiencia</dt>
          <dd className="mt-1 font-medium text-zinc-950">{candidate.experience_years} años</dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Fecha de candidatura</dt>
          <dd className="mt-1 font-medium text-zinc-950">{displayDate(candidate.applied_at)}</dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Última actualización</dt>
          <dd className="mt-1 font-medium text-zinc-950">{displayDate(candidate.updated_at)}</dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Notas registradas</dt>
          <dd className="mt-1 font-medium text-zinc-950">{candidate.notes_count}</dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Estado</dt>
          <dd className="mt-1 font-medium text-zinc-950">{getStatusLabel(candidate.status) ?? "Sin dato"}</dd>
        </div>
        <div className="border-t border-zinc-200 py-4">
          <dt className="text-sm text-zinc-500">Etapa</dt>
          <dd className="mt-1 font-medium text-zinc-950">{getStageLabel(candidate.stage) ?? "Sin dato"}</dd>
        </div>
      </dl>

      {isLocalDemo ? (
        <p className="mt-8 border-l-4 border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          Las notas solo están disponibles con la API real.
        </p>
      ) : (
        <NotesPanel recordId={id} />
      )}

      <section className="mt-8 border-t border-zinc-200 pt-6" aria-labelledby="candidate-progress-heading">
        <h2 className="text-lg font-semibold text-zinc-950" id="candidate-progress-heading">
          Seguimiento del proceso
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium text-zinc-800">
            Estado
            <select
              className="min-h-11 border border-zinc-300 bg-white px-3 text-zinc-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
              value={selectedStatus}
              onChange={(event) => updateDraft("status", event.target.value)}
            >
              {RECORD_STATUS_VALUES.map((value) => (
                <option key={value} value={value}>{getStatusLabel(value) ?? "Estado"}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-zinc-800">
            Etapa
            <select
              className="min-h-11 border border-zinc-300 bg-white px-3 text-zinc-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
              value={selectedStage}
              onChange={(event) => updateDraft("stage", event.target.value)}
            >
              {RECORD_STAGE_VALUES.map((value) => (
                <option key={value} value={value}>{getStageLabel(value) ?? "Etapa"}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            className="min-h-11 bg-emerald-800 px-4 font-medium text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-zinc-300"
            disabled={saveState.kind === "saving" || (selectedStatus === candidate.status && selectedStage === candidate.stage)}
            onClick={saveStatusAndStage}
            type="button"
          >
            {saveState.kind === "saving" ? "Guardando..." : "Guardar cambios"}
          </button>
          {saveState.kind === "success" && (
            <p className="text-sm text-emerald-800" role="status">Cambios guardados.</p>
          )}
          {saveState.kind === "error" && (
            <p className="text-sm text-red-800" role="alert">{saveState.message}</p>
          )}
        </div>
      </section>
    </main>
  );
}