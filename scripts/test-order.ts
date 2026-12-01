/**
 * Real end-to-end test of the order endpoint.
 *
 * It loads .env.local, calls the actual /api/order handler with a valid order,
 * and only reports success if Telegram accepted the message. A real Telegram
 * message is sent to the configured chat.
 *
 * Run: npm run test:order
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function loadEnvFile(file: string): void {
  let contents = '';
  try {
    contents = readFileSync(file, 'utf8');
  } catch {
    return;
  }
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const value = match[2].replace(/^['"]|['"]$/g, '');
    if (!process.env[match[1]]) process.env[match[1]] = value;
  }
}

loadEnvFile(resolve(process.cwd(), '.env.local'));

const { default: handler } = await import('../api/order.js');

interface Captured {
  status?: number;
  body?: unknown;
}

function createResponse(captured: Captured) {
  return {
    status(code: number) {
      captured.status = code;
      return this;
    },
    json(payload: unknown) {
      captured.body = payload;
    },
    setHeader() {
      // no-op in the harness
    },
  };
}

const captured: Captured = {};

await handler(
  {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': '127.0.0.1',
    },
    body: {
      customer: {
        name: 'Test Client',
        phone: '+216 93 693 655',
        governorate: 'Sousse',
        city: 'Sousse',
        address: 'Rue de la Test, Sousse 4000',
        notes: 'AUTOMATED TEST — please ignore this order.',
      },
      items: [
        { id: 'lk-bd-001', quantity: 2 },
        { id: 'lk-ch-001', quantity: 1 },
      ],
      paymentMethod: 'cod',
      startedAt: Date.now() - 10_000,
      idempotencyKey: `test-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    },
    socket: { remoteAddress: '127.0.0.1' },
  },
  createResponse(captured)
);

console.log(JSON.stringify(captured, null, 2));

if (captured.status !== 200) {
  console.error('Order endpoint did not succeed. Telegram was not confirmed.');
  process.exitCode = 1;
} else {
  console.log('Telegram confirmed the order. Check the bot chat.');
}
