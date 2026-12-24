"use client";

import { useEffect, useState } from "react";
import { getNotes, createNote, deleteNote } from "@/services/notes";
import type { NoteCreate } from "@/types/api";

/* Tipo local basado en la respuesta observada de la API; no forma parte del contrato OpenAPI. */
interface NoteOut {
  id: string;
  content: string;
}

type NotesState =
  | { kind: "loading" }
  | { kind: "ready"; notes: NoteOut[] }
  | { kind: "error"; message: string };

type CreateState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "error"; message: string };

type DeleteState =
  | { kind: "idle" }
  | { kind: "deleting" }
  | { kind: "error"; message: string };

interface NotesPanelProps {
  recordId: string;
}

export function NotesPanel({ recordId }: NotesPanelProps) {
  const [state, setState] = useState<NotesState>({ kind: "loading" });
  const [createState, setCreateState] = useState<CreateState>({ kind: "idle" });
  const [deleteState, setDeleteState] = useState<DeleteState>({ kind: "idle" });
  const [newContent, setNewContent] = useState("");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setState({ kind: "loading" });

      try {
        const response = await getNotes(recordId);

        if (!active) return;

        if (!response.ok) {
          setState({
            kind: "error",
            message: `Error al consultar notas (HTTP ${response.status}).`,
          });
          return;
        }

        const body = (await response.json()) as unknown;
        const notes = Array.isArray(body)
          ? (body as NoteOut[])
          : Array.isArray((body as Record<string, unknown>).data)
            ? (body as Record<string, unknown>).data as NoteOut[]
            : [];

        if (active) setState({ kind: "ready", notes });
      } catch {
        if (active) {
          setState({
            kind: "error",
            message: "No se pudieron cargar las notas. Revisa la conexión.",
          });
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [recordId, refreshTrigger]);

  async function handleCreate() {
    const trimmed = newContent.trim();
    if (!trimmed) return;

    setCreateState({ kind: "saving" });

    try {
      const payload: NoteCreate = { content: trimmed };
      const response = await createNote(recordId, payload);

      if (!response.ok) {
        setCreateState({
          kind: "error",
          message: `Error al crear la nota (HTTP ${response.status}).`,
        });
        return;
      }

      setNewContent("");
      setCreateState({ kind: "idle" });
      setRefreshTrigger((n) => n + 1);
    } catch {
      setCreateState({
        kind: "error",
        message: "No se pudo crear la nota. Revisa la conexión.",
      });
    }
  }

  async function handleDelete(noteId: string) {
    setDeleteState({ kind: "deleting" });

    try {
      const response = await deleteNote(recordId, noteId);

      if (!response.ok) {
        setDeleteState({
          kind: "error",
          message: `Error al eliminar la nota (HTTP ${response.status}).`,
        });
        return;
      }

      setDeleteState({ kind: "idle" });
      setRefreshTrigger((n) => n + 1);
    } catch {
      setDeleteState({
        kind: "error",
        message: "No se pudo eliminar la nota. Revisa la conexión.",
      });
    }
  }

  return (
    <section className="mt-8 border-t border-zinc-200 pt-6" aria-labelledby="notes-heading">
      <h2 className="text-lg font-semibold text-zinc-950" id="notes-heading">
        Notas
      </h2>

      {state.kind === "loading" && (
        <p className="mt-4 text-sm text-zinc-600" role="status">Cargando notas...</p>
      )}

      {state.kind === "error" && (
        <p className="mt-4 border-l-4 border-red-600 bg-red-50 px-5 py-4 text-sm text-red-900" role="alert">
          {state.message}
        </p>
      )}

      {state.kind === "ready" && state.notes.length === 0 && (
        <p className="mt-4 text-sm text-zinc-600">No hay notas registradas para esta candidatura.</p>
      )}

      {state.kind === "ready" && state.notes.length > 0 && (
        <ul className="mt-4 space-y-4">
          {state.notes.map((note) => (
            <li
              key={note.id}
              className="flex items-start justify-between gap-4 border border-zinc-200 bg-white px-5 py-4"
            >
              <span className="text-sm text-zinc-800">{note.content}</span>
              <button
                className="shrink-0 text-sm font-medium text-red-700 underline underline-offset-4 hover:text-red-900 disabled:cursor-not-allowed disabled:text-zinc-400"
                disabled={deleteState.kind === "deleting"}
                onClick={() => handleDelete(note.id)}
                type="button"
              >
                {deleteState.kind === "deleting" ? "Eliminando..." : "Eliminar"}
              </button>
            </li>
          ))}
        </ul>
      )}

      {deleteState.kind === "error" && (
        <p className="mt-3 border-l-4 border-red-600 bg-red-50 px-5 py-3 text-sm text-red-900" role="alert">
          {deleteState.message}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <label className="grid gap-1.5 text-sm font-medium text-zinc-800">
          Nueva nota
          <textarea
            className="min-h-[88px] border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
            disabled={createState.kind === "saving"}
            placeholder="Escribe el contenido de la nota..."
            value={newContent}
            onChange={(event) => {
              setNewContent(event.target.value);
              if (createState.kind === "error") setCreateState({ kind: "idle" });
            }}
          />
        </label>
        <div className="flex flex-wrap items-center gap-4">
          <button
            className="min-h-11 bg-emerald-800 px-4 font-medium text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-zinc-300"
            disabled={createState.kind === "saving" || newContent.trim().length === 0}
            onClick={handleCreate}
            type="button"
          >
            {createState.kind === "saving" ? "Guardando..." : "Añadir nota"}
          </button>
          {createState.kind === "error" && (
            <p className="text-sm text-red-800" role="alert">{createState.message}</p>
          )}
        </div>
      </div>
    </section>
  );
}
