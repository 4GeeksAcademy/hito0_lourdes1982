"use client";

import { getStageLabel, getStatusLabel } from "@/utils/status-stage-labels";

export const RECORD_STATUS_VALUES = [
  "received",
  "in_progress",
  "selected",
  "discarded",
] as const;

export const RECORD_STAGE_VALUES = [
  "pending",
  "review",
  "personal_interview",
  "technical_interview",
  "offer_presented",
] as const;

export type FilterKey = "q" | "status" | "stage";

interface RecordListControlsProps {
  values: { q: string; status: string; stage: string };
  onChange: (key: FilterKey, value: string) => void;
}

export function RecordListControls({ values, onChange }: RecordListControlsProps) {
  return (
    <div className="mt-8 grid gap-4 border-y border-zinc-200 py-5 sm:grid-cols-3">
      <label className="grid gap-1.5 text-sm font-medium text-zinc-800">
        Buscar nombre o email
        <input
          className="min-h-11 border border-zinc-300 bg-white px-3 text-zinc-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          type="search"
          value={values.q}
          onChange={(event) => onChange("q", event.target.value)}
        />
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-zinc-800">
        Estado
        <select
          className="min-h-11 border border-zinc-300 bg-white px-3 text-zinc-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          value={values.status}
          onChange={(event) => onChange("status", event.target.value)}
        >
          <option value="">Todos los estados</option>
          {RECORD_STATUS_VALUES.map((value) => (
            <option key={value} value={value}>{getStatusLabel(value) ?? "Estado"}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-zinc-800">
        Etapa
        <select
          className="min-h-11 border border-zinc-300 bg-white px-3 text-zinc-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          value={values.stage}
          onChange={(event) => onChange("stage", event.target.value)}
        >
          <option value="">Todas las etapas</option>
          {RECORD_STAGE_VALUES.map((value) => (
            <option key={value} value={value}>{getStageLabel(value) ?? "Etapa"}</option>
          ))}
        </select>
      </label>
    </div>
  );
}