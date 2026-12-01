import {
  bodySize,
  clientIp,
  isSameOrigin,
  readHeader,
  readJsonBody,
  type ApiRequest,
  type ApiResponse,
} from './_lib/http.js';
import { checkRateLimit, findDuplicate, rememberOrder } from './_lib/rateLimit.js';
import {
  sendTelegramMessage,
  TelegramConfigError,
  TelegramDeliveryError,
} from './_lib/telegram.js';
import { formatOrderMessage } from './_lib/format.js';
import { createOrderReference } from './_lib/reference.js';
import { validateOrder } from './_lib/validation.js';

const MAX_BODY_BYTES = 12_000;

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'method_not_allowed' });
    return;
  }

  if (!readHeader(req, 'content-type').toLowerCase().includes('application/json')) {
    res.status(415).json({ ok: false, error: 'unsupported_media_type' });
    return;
  }

  const origin = readHeader(req, 'origin');
  if (origin && !isSameOrigin(origin, readHeader(req, 'host'))) {
    res.status(403).json({ ok: false, error: 'forbidden_origin' });
    return;
  }

  if (bodySize(req.body) > MAX_BODY_BYTES) {
    res.status(413).json({ ok: false, error: 'payload_too_large' });
    return;
  }

  const body = readJsonBody(req.body);
  if (!body) {
    res.status(400).json({ ok: false, error: 'invalid_body' });
    return;
  }

  const idempotencyKey =
    typeof body.idempotencyKey === 'string' && body.idempotencyKey.length >= 8
      ? body.idempotencyKey.slice(0, 100)
      : null;

  // A retry after a network drop must not create a second Telegram order.
  if (idempotencyKey) {
    const existing = findDuplicate(idempotencyKey);
    if (existing) {
      res.status(200).json({
        ok: true,
        duplicate: true,
        reference: existing.reference,
        total: existing.total,
      });
      return;
    }
  }

  // Rate-limit new orders only; a cached retry is returned above.
  const limited = checkRateLimit(`order:${clientIp(req)}`);
  if (!limited.allowed) {
    res.setHeader('Retry-After', String(limited.retryAfterSeconds));
    res.status(429).json({ ok: false, error: 'rate_limited' });
    return;
  }

  const validation = validateOrder(body);
  if (!validation.ok) {
    res.status(400).json({
      ok: false,
      error: validation.error,
      field: validation.field,
    });
    return;
  }

  const reference = createOrderReference();

  try {
    await sendTelegramMessage(formatOrderMessage(validation.order, reference));
  } catch (error) {
    if (error instanceof TelegramConfigError) {
      // Never log the token or the full request.
      console.error('[order] Telegram environment variables are missing');
      res.status(500).json({ ok: false, error: 'server_misconfigured' });
      return;
    }
    if (error instanceof TelegramDeliveryError) {
      console.error('[order] Telegram delivery failed:', error.message);
      res.status(502).json({ ok: false, error: 'telegram_failed' });
      return;
    }
    console.error('[order] Unexpected failure');
    res.status(500).json({ ok: false, error: 'server_error' });
    return;
  }

  if (idempotencyKey) {
    rememberOrder(idempotencyKey, {
      reference,
      total: validation.order.total,
    });
  }

  // Success is returned only after Telegram confirmed the message.
  res.status(200).json({
    ok: true,
    reference,
    total: validation.order.total,
  });
}
