"use client";

import { useState } from "react";
import { updateRecord } from "@/services/records";
import type { RecordOut, RecordPatch } from "@/types/api";
import { getStageLabel, getStatusLabel } from "@/utils/status-stage-labels";
import {
  RECORD_STAGE_VALUES,
  RECORD_STATUS_VALUES,
} from "@/components/records/record-list-controls";

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "success" }
  | { kind: "error"; message: string };

export function CandidateProgress({
  candidate,
  onSaved,
}: {
  candidate: RecordOut;
  onSaved: (record: RecordOut) => void;
}) {
  const [draftState, setDraftState] = useState<{
    id: string;
    status: string;
    stage: string;
  } | null>(null);
  const [saveResult, setSaveResult] = useState<{
    id: string;
    state: SaveState;
  }>({ id: candidate.id, state: { kind: "idle" } });

  const draft = draftState?.id === candidate.id ? draftState : null;
  const selectedStatus = draft?.status ?? candidate.status ?? "";
  const selectedStage = draft?.stage ?? candidate.stage ?? "";
  const saveState =
    saveResult.id === candidate.id
      ? saveResult.state
      : { kind: "idle" as const };

  function updateDraft(field: "status" | "stage", value: string) {
    setDraftState((current) => {
      const currentDraft =
        current?.id === candidate.id
          ? current
          : { id: candidate.id, status: candidate.status, stage: candidate.stage };
      return { ...currentDraft, [field]: value };
    });
    setSaveResult({ id: candidate.id, state: { kind: "idle" } });
  }

  async function saveStatusAndStage() {
    const patch: RecordPatch = {};
    if (selectedStatus !== candidate.status) patch.status = selectedStatus;
    if (selectedStage !== candidate.stage) patch.stage = selectedStage;
    if (Object.keys(patch).length === 0) return;

    setSaveResult({ id: candidate.id, state: { kind: "saving" } });

    try {
      const updatedCandidate = await updateRecord(candidate.id, patch);
      onSaved(updatedCandidate);
      setDraftState({
        id: candidate.id,
        status: updatedCandidate.status,
        stage: updatedCandidate.stage,
      });
      setSaveResult({ id: candidate.id, state: { kind: "success" } });
    } catch {
      setSaveResult({
        id: candidate.id,
        state: {
          kind: "error",
          message:
            "No se pudieron guardar los cambios. Revisa la conexión e inténtalo de nuevo.",
        },
      });
    }
  }

  return (
    <section
      className="mt-8 border-t border-zinc-200 pt-6"
      aria-labelledby="candidate-progress-heading"
    >
      <h2
        className="text-lg font-semibold text-zinc-950"
        id="candidate-progress-heading"
      >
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
              <option key={value} value={value}>
                {getStatusLabel(value) ?? "Estado"}
              </option>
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
              <option key={value} value={value}>
                {getStageLabel(value) ?? "Etapa"}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          className="min-h-11 bg-emerald-800 px-4 font-medium text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-zinc-300"
          disabled={
            saveState.kind === "saving" ||
            (selectedStatus === candidate.status &&
              selectedStage === candidate.stage)
          }
          onClick={saveStatusAndStage}
          type="button"
        >
          {saveState.kind === "saving" ? "Guardando..." : "Guardar cambios"}
        </button>
        {saveState.kind === "success" && (
          <p className="text-sm text-emerald-800" role="status">
            Cambios guardados.
          </p>
        )}
        {saveState.kind === "error" && (
          <p className="text-sm text-red-800" role="alert">
            {saveState.message}
          </p>
        )}
      </div>
    </section>
  );
}