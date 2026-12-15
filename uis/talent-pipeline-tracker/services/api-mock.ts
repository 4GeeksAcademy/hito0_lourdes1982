import type {
  NoteCreate,
  RecordCreate,
  RecordOut,
  RecordPatch,
} from "../types/api";

export interface LocalMockRequestLog {
  method: string;
  route: string;
  contentType: string | null;
  payloadFields: string[];
  status: number;
}

class MockRequestError extends Error {
  constructor(readonly status: number) {
    super("The request does not match the local mock contract.");
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyFields(
  value: Record<string, unknown>,
  requiredFields: string[],
  optionalFields: string[] = [],
): boolean {
  const allowedFields = new Set([...requiredFields, ...optionalFields]);
  return (
    requiredFields.every((field) => Object.hasOwn(value, field)) &&
    Object.keys(value).every((field) => allowedFields.has(field))
  );
}

function parseRecordCreate(value: unknown): RecordCreate {
  if (
    !isObject(value) ||
    !hasOnlyFields(
      value,
      ["full_name", "email", "phone", "position", "experience_years"],
      ["linkedin_url", "cv_url"],
    ) ||
    typeof value.full_name !== "string" ||
    typeof value.email !== "string" ||
    typeof value.phone !== "string" ||
    typeof value.position !== "string" ||
    typeof value.experience_years !== "number" ||
    (value.linkedin_url !== undefined &&
      value.linkedin_url !== null &&
      typeof value.linkedin_url !== "string") ||
    (value.cv_url !== undefined &&
      value.cv_url !== null &&
      typeof value.cv_url !== "string")
  ) {
    throw new MockRequestError(400);
  }

  return {
    full_name: value.full_name as string,
    email: value.email as string,
    phone: value.phone as string,
    position: value.position as string,
    experience_years: value.experience_years as number,
    ...(value.linkedin_url === undefined
      ? {}
      : { linkedin_url: value.linkedin_url as string | null }),
    ...(value.cv_url === undefined
      ? {}
      : { cv_url: value.cv_url as string | null }),
  };
}

function parseRecordPatch(value: unknown): RecordPatch {
  if (
    !isObject(value) ||
    !hasOnlyFields(value, [], ["status", "stage"]) ||
    (value.status !== undefined &&
      value.status !== null &&
      typeof value.status !== "string") ||
    (value.stage !== undefined &&
      value.stage !== null &&
      typeof value.stage !== "string")
  ) {
    throw new MockRequestError(400);
  }

  return value as RecordPatch;
}

function parseNoteCreate(value: unknown): NoteCreate {
  if (
    !isObject(value) ||
    !hasOnlyFields(value, ["content"]) ||
    typeof value.content !== "string" ||
    value.content.trim() === ""
  ) {
    throw new MockRequestError(400);
  }

  return { content: value.content as string };
}

function jsonResponse(value: RecordOut): Response {
  return new Response(JSON.stringify(value), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

export function createLocalApiMock(
  seedRecords: RecordOut[],
  onRequest?: (request: LocalMockRequestLog) => void,
): (path: string, init?: RequestInit) => Promise<Response> {
  if (seedRecords.length === 0) {
    throw new Error("The local Tracker mock requires a RecordOut fixture.");
  }

  const records = new Map(
    seedRecords.map((record) => [record.id, { ...record }]),
  );
  let createdRecordCount = 0;

  return async (path, init = {}) => {
    const method = (init.method ?? "GET").toUpperCase();
    const pathname = new URL(path, "http://local-mock").pathname;
    const recordRoute = pathname.match(/^\/records\/([^/]+)$/);
    const noteRoute = pathname.match(/^\/records\/([^/]+)\/notes$/);
    const deleteNoteRoute = pathname.match(
      /^\/records\/([^/]+)\/notes\/([^/]+)$/,
    );
    const route = deleteNoteRoute
      ? "/records/:id/notes/:note_id"
      : noteRoute
        ? "/records/:id/notes"
        : recordRoute
          ? "/records/:id"
          : pathname;
    const contentType = new Headers(init.headers).get("content-type");
    let payload: unknown;
    let payloadFields: string[] = [];

    const respond = (status: number, body: RecordOut | null = null) => {
      onRequest?.({ method, route, contentType, payloadFields, status });
      if (body !== null) {
        return jsonResponse(body);
      }
      return new Response(null, { status });
    };

    try {
      const needsJsonBody = ["POST", "PUT", "PATCH"].includes(method);
      if (needsJsonBody) {
        if (contentType?.split(";")[0].trim().toLowerCase() !== "application/json") {
          throw new MockRequestError(415);
        }
        if (typeof init.body !== "string") {
          throw new MockRequestError(400);
        }

        try {
          payload = JSON.parse(init.body) as unknown;
        } catch {
          throw new MockRequestError(400);
        }
        if (isObject(payload)) {
          payloadFields = Object.keys(payload).sort();
        }
      } else if (init.body !== undefined) {
        throw new MockRequestError(400);
      }

      if (method === "POST" && pathname === "/records") {
        const record = parseRecordCreate(payload);
        const template = seedRecords[0];
        const createdRecord: RecordOut = {
          ...template,
          ...record,
          id: `local-candidate-${String(++createdRecordCount).padStart(3, "0")}`,
          notes_count: 0,
        };
        records.set(createdRecord.id, createdRecord);
        return respond(200, createdRecord);
      }

      if (recordRoute && ["PUT", "PATCH"].includes(method)) {
        const recordId = decodeURIComponent(recordRoute[1]);
        const currentRecord = records.get(recordId);
        if (!currentRecord) {
          return respond(404);
        }

        let updatedRecord: RecordOut;
        if (method === "PUT") {
          updatedRecord = {
            ...currentRecord,
            ...parseRecordCreate(payload),
            id: recordId,
          };
        } else {
          const patch = parseRecordPatch(payload);
          updatedRecord = {
            ...currentRecord,
            ...(typeof patch.status === "string"
              ? { status: patch.status }
              : {}),
            ...(typeof patch.stage === "string"
              ? { stage: patch.stage }
              : {}),
            id: recordId,
          };
        }
        records.set(recordId, updatedRecord);
        return respond(200, updatedRecord);
      }

      if (noteRoute && method === "POST") {
        parseNoteCreate(payload);
        if (!records.has(decodeURIComponent(noteRoute[1]))) {
          return respond(404);
        }

        return respond(200);
      }

      if (deleteNoteRoute && method === "DELETE") {
        if (!records.has(decodeURIComponent(deleteNoteRoute[1]))) {
          return respond(404);
        }

        return respond(204);
      }

      return respond(404);
    } catch (error) {
      return respond(error instanceof MockRequestError ? error.status : 500);
    }
  };
}