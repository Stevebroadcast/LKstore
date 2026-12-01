import { randomBytes } from 'node:crypto';

// Unambiguous characters only (no 0/O/1/I) so references are easy to read out.
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function createOrderReference(): string {
  const bytes = randomBytes(6);
  let suffix = '';
  for (const byte of bytes) suffix += ALPHABET[byte % ALPHABET.length];
  return `LK${suffix}`;
}
