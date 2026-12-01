/**
 * Minimal request/response types for Vercel Serverless Functions.
 * Declared locally so the API does not need extra runtime dependencies.
 */

export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(payload: unknown): void;
  setHeader(name: string, value: string): void;
}

export function readHeader(req: ApiRequest, name: string): string {
  const value = req.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export function clientIp(req: ApiRequest): string {
  const forwarded = readHeader(req, 'x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress ?? 'unknown';
}

export function isSameOrigin(origin: string, host: string): boolean {
  try {
    const url = new URL(origin);
    if (host && url.host === host) return true;
    return url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

/** Parse a JSON body, accepting either a pre-parsed object or a raw string. */
export function readJsonBody(body: unknown): Record<string, unknown> | null {
  let parsed: unknown = body;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return null;
    }
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null;
  return parsed as Record<string, unknown>;
}

export function bodySize(body: unknown): number {
  if (typeof body === 'string') return body.length;
  try {
    return JSON.stringify(body ?? null)?.length ?? 0;
  } catch {
    return Number.MAX_SAFE_INTEGER;
  }
}
