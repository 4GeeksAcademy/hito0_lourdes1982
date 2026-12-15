"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import candidatesFixture from "@/fixtures/candidates.json";
import type { RecordOut } from "@/types/api";
import { getRecords } from "@/services/records";
import { getStageLabel, getStatusLabel } from "@/utils/status-stage-labels";
import {
  RECORD_STAGE_VALUES,
  RECORD_STATUS_VALUES,
  RecordListControls,
  type FilterKey,
} from "@/components/records/record-list-controls";

type RemoteState =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "error"; message: string };

interface RecordPage {
  data: RecordOut[];
  total: number;
  page: number;
  limit: number;
}

const isLocalDemo =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_API_URL === "mock://tracker";
const fixtureRecords = candidatesFixture as RecordOut[];

function displayLabel(label: string | undefined, value: string | null | undefined) {
  return label ?? value ?? "Sin dato";
}

export function RecordList() {
  const [records, setRecords] = useState<RecordOut[]>(() => isLocalDemo ? fixtureRecords : []);
  const [remoteState, setRemoteState] = useState<RemoteState>(() =>
    isLocalDemo ? { kind: "ready" } : { kind: "loading" },
  );
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (isLocalDemo) return;

    let active = true;

    async function loadRecords() {
      try {
        async function readPage(page?: number, limit?: number): Promise<RecordPage> {
          const response = await getRecords(page === undefined ? {} : { page, limit });
          if (!response.ok) {
            throw new Error(`La solicitud respondió con HTTP ${response.status}.`);
          }
          return await response.json() as RecordPage;
        }

        const firstPage = await readPage();
        const allRecords = [...firstPage.data];
        const lastPage = Math.ceil(firstPage.total / firstPage.limit);

        for (let page = firstPage.page + 1; page <= lastPage; page += 1) {
          const nextPage = await readPage(page, firstPage.limit);
          allRecords.push(...nextPage.data);
        }

        if (active) {
          setRecords(allRecords);
          setRemoteState({ kind: "ready" });
        }
      } catch (error) {
        if (active) {
          setRemoteState({
            kind: "error",
            message: error instanceof Error
              ? error.message
              : "No se pudo cargar el listado de candidaturas.",
          });
        }
      }
    }

    void loadRecords();

    return () => {
      active = false;
    };
  }, []);

  const q = searchParams.get("q") ?? "";
  const statusParam = searchParams.get("status") ?? "";
  const stageParam = searchParams.get("stage") ?? "";
  const status = RECORD_STATUS_VALUES.includes(statusParam as (typeof RECORD_STATUS_VALUES)[number])
    ? statusParam
    : "";
  const stage = RECORD_STAGE_VALUES.includes(stageParam as (typeof RECORD_STAGE_VALUES)[number])
    ? stageParam
    : "";
  const query = q.trim().toLocaleLowerCase("es");
  const filteredCandidates = records.filter((candidate) => {
    const matchesQuery =
      !query ||
      candidate.full_name.toLocaleLowerCase("es").includes(query) ||
      candidate.email.toLocaleLowerCase("es").includes(query);

    return (
      matchesQuery &&
      (!status || candidate.status === status) &&
      (!stage || candidate.stage === stage)
    );
  });

  function updateFilter(key: FilterKey, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Candidaturas</p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Listado</h1>
        </div>
        {isLocalDemo && (
          <span className="border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase text-amber-900">
            Muestra local de demostración
          </span>
        )}
      </div>

      <RecordListControls
        values={{ q, status, stage }}
        onChange={updateFilter}
      />
      <p className="mt-5 text-sm text-zinc-600" aria-live="polite">
        {filteredCandidates.length} de {records.length} candidaturas
      </p>

      {remoteState.kind === "loading" ? (
        <p className="mt-8 text-sm text-zinc-600" role="status">Consultando candidaturas...</p>
      ) : remoteState.kind === "error" ? (
        <p className="mt-8 border-l-4 border-red-600 bg-red-50 px-5 py-4 text-sm text-red-900" role="alert">
          {remoteState.message}
        </p>
      ) : filteredCandidates.length === 0 ? (
        <p className="mt-8 border border-zinc-200 px-5 py-8 text-sm text-zinc-600" role="status">
          {records.length === 0
            ? "No hay candidaturas disponibles."
            : "No hay candidaturas que coincidan con la búsqueda y los filtros."}
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto border-y border-zinc-200">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase text-zinc-600">
              <tr>
                <th className="px-4 py-3 font-semibold" scope="col">Nombre</th>
                <th className="px-4 py-3 font-semibold" scope="col">Puesto</th>
                <th className="px-4 py-3 font-semibold" scope="col">Estado</th>
                <th className="px-4 py-3 font-semibold" scope="col">Etapa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {filteredCandidates.map((candidate) => (
                <tr className="bg-white" key={candidate.id}>
                  <th className="whitespace-nowrap px-4 py-3 font-medium text-zinc-950" scope="row">
                    <Link
                      className="underline decoration-zinc-300 underline-offset-4 hover:text-emerald-800"
                      href={`/candidates/${candidate.id}`}
                    >
                      {candidate.full_name}
                    </Link>
                  </th>
                  <td className="px-4 py-3 text-zinc-700">{candidate.position}</td>
                  <td className="px-4 py-3 text-zinc-700">
                    {displayLabel(getStatusLabel(candidate.status), candidate.status)}
                  </td>
                  <td className="px-4 py-3 text-zinc-700">
                    {displayLabel(getStageLabel(candidate.stage), candidate.stage)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}