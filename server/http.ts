const BASE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
} as const;

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...BASE_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

export function errorJson(
  message: string,
  status = 400,
  extra: Record<string, unknown> = {},
): Response {
  return json({ error: message, ...extra }, status);
}

export type JsonBody = Record<string, unknown>;

export async function readJson(request: Request): Promise<JsonBody | Response> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return errorJson("Expected an application/json request body.", 415);
  }
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return errorJson("Expected a JSON object.", 400);
    }
    return parsed as JsonBody;
  } catch {
    return errorJson("Invalid JSON body.", 400);
  }
}

export const asString = (value: unknown): string => (typeof value === "string" ? value : "");

export const asTrimmed = (value: unknown, max = 500): string =>
  asString(value).replace(/\s+/g, " ").trim().slice(0, max);

export const asMultiline = (value: unknown, max = 4000): string =>
  asString(value).trim().slice(0, max);

export const asBool = (value: unknown): boolean =>
  value === true || value === 1 || value === "1" || value === "true";

export const asInt = (value: unknown, fallback = 0): number => {
  const parsed = typeof value === "number" ? value : Number.parseInt(asString(value), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/** Split a textarea into clean, non-empty lines. */
export const asLines = (value: unknown, max = 20): string[] =>
  asString(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, max);

export function isResponse(value: unknown): value is Response {
  return value instanceof Response;
}

export function pageParams(
  url: URL,
  defaultLimit = 20,
): { page: number; limit: number; offset: number } {
  const page = Math.max(1, Math.min(10_000, asInt(url.searchParams.get("page"), 1)));
  const limit = Math.max(1, Math.min(100, asInt(url.searchParams.get("limit"), defaultLimit)));
  return { page, limit, offset: (page - 1) * limit };
}
