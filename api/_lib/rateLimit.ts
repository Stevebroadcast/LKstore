/**
 * Best-effort spam and duplicate protection without a database.
 *
 * Vercel functions are stateless and may run in several instances at once,
 * so these counters live in memory and reset on a cold start. They stop
 * casual abuse and double-submits, not a determined distributed attacker.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 6;
const DEDUPE_TTL_MS = 15 * 60 * 1000;

interface DuplicateRecord {
  reference: string;
  total: number | null;
  at: number;
}

const hits = new Map<string, number[]>();
const duplicates = new Map<string, DuplicateRecord>();

function prune(now: number): void {
  for (const [key, times] of hits) {
    const recent = times.filter((t) => now - t < WINDOW_MS);
    if (recent.length === 0) hits.delete(key);
    else hits.set(key, recent);
  }
  for (const [key, record] of duplicates) {
    if (now - record.at > DEDUPE_TTL_MS) duplicates.delete(key);
  }
}

export function checkRateLimit(
  key: string,
  now = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  prune(now);
  const recent = hits.get(key) ?? [];
  if (recent.length >= MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSeconds };
  }
  recent.push(now);
  hits.set(key, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function findDuplicate(key: string, now = Date.now()): DuplicateRecord | null {
  const record = duplicates.get(key);
  if (!record) return null;
  if (now - record.at > DEDUPE_TTL_MS) {
    duplicates.delete(key);
    return null;
  }
  return record;
}

export function rememberOrder(
  key: string,
  record: { reference: string; total: number | null },
  now = Date.now()
): void {
  duplicates.set(key, { ...record, at: now });
}
