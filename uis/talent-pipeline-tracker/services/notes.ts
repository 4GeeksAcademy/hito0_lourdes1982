import { apiRequest } from "./api-client";
import type { NoteCreate } from "../types/api";

export function getNotes(recordId: string): Promise<Response> {
  return apiRequest(`/records/${encodeURIComponent(recordId)}/notes`);
}

export function createNote(
  recordId: string,
  note: NoteCreate,
): Promise<Response> {
  return apiRequest(`/records/${encodeURIComponent(recordId)}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  });
}

export function deleteNote(
  recordId: string,
  noteId: string,
): Promise<Response> {
  return apiRequest(
    `/records/${encodeURIComponent(recordId)}/notes/${encodeURIComponent(noteId)}`,
    { method: "DELETE" },
  );
}