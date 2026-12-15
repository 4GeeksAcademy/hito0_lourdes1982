import { apiRequest } from "./api-client";
import type { RecordCreate, RecordOut, RecordPatch } from "../types/api";

export interface RecordListParams {
  status?: string;
  stage?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export function getRecords(params: RecordListParams = {}): Promise<Response> {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      query.set(key, String(value));
    }
  }

  const search = query.size > 0 ? `?${query.toString()}` : "";
  return apiRequest(`/records${search}`);
}

export function getRecord(id: string): Promise<Response> {
  return apiRequest(`/records/${encodeURIComponent(id)}`);
}

export async function createRecord(record: RecordCreate): Promise<RecordOut> {
  const response = await apiRequest("/records", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });

  return (await response.json()) as RecordOut;
}

export async function replaceRecord(
  id: string,
  record: RecordCreate,
): Promise<RecordOut> {
  const response = await apiRequest(`/records/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });

  return (await response.json()) as RecordOut;
}

export async function updateRecord(
  id: string,
  patch: RecordPatch,
): Promise<RecordOut> {
  const response = await apiRequest(`/records/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });

  return (await response.json()) as RecordOut;
}