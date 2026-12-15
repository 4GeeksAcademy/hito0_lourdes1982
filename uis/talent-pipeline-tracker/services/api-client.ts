import candidates from "../fixtures/candidates.json";
import { createLocalApiMock } from "./api-mock";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
const localApiMock = createLocalApiMock(candidates, (request) => {
  console.info("[tracker-mock]", request);
});

export async function apiRequest(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  if (apiBaseUrl === "mock://tracker") {
    if (process.env.NODE_ENV !== "development") {
      throw new Error("The local Tracker mock is available only in development.");
    }

    return localApiMock(path, init);
  }

  const endpoint = `${apiBaseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
  const response = await fetch(endpoint, init);

  if (!response.ok) {
    throw new Error(`Tracker API request failed with status ${response.status}.`);
  }

  return response;
}
