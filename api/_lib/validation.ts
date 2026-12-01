import {
  CATALOG,
  DELIVERY_FEE,
  MAX_LINE_ITEMS,
  MAX_QUANTITY_PER_ITEM,
} from '../../shared/catalog.js';
import { GOVERNORATES } from '../../shared/governorates.js';

export interface OrderCustomer {
  name: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  notes: string;
}

export interface OrderLine {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
}

export interface ValidatedOrder {
  customer: OrderCustomer;
  items: OrderLine[];
  paymentMethod: 'cod';
  subtotal: number | null;
  delivery: number | null;
  total: number | null;
}

export type ValidationResult =
  | { ok: true; order: ValidatedOrder }
  | { ok: false; error: string; field?: string };

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'’.\- ]{0,79}$/u;
const CITY_RE = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}'’.\- ]{0,79}$/u;

export function hasControlChars(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (
      code <= 8 ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      code === 127
    ) {
      return true;
    }
  }
  return false;
}

function fail(error: string, field?: string): ValidationResult {
  return { ok: false, error, field };
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function normalizeName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const value = raw.replace(/\s+/g, ' ').trim();
  if (value.length < 2 || value.length > 80) return null;
  return NAME_RE.test(value) ? value : null;
}

export function normalizePhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/[\s().-]/g, '');
  const match = cleaned.match(/^(?:\+|00)?(?:216)?([24597]\d{7})$/);
  return match ? `+216${match[1]}` : null;
}

function normalizeGovernorate(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (value.length === 0 || value.length > 60) return null;
  const plain = (text: string) =>
    text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const match = GOVERNORATES.find((g) => plain(g.value) === plain(value));
  return match ? match.value : null;
}

function normalizeCity(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const value = raw.replace(/\s+/g, ' ').trim();
  if (value.length < 2 || value.length > 80) return null;
  return CITY_RE.test(value) ? value : null;
}

function normalizeAddress(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const value = raw.replace(/\r\n/g, '\n').trim();
  if (value.length < 5 || value.length > 300) return null;
  if (hasControlChars(value)) return null;
  return value;
}

export function normalizeNotes(raw: unknown): string | null {
  if (raw === undefined || raw === null || raw === '') return '';
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (value.length > 500) return null;
  if (hasControlChars(value)) return null;
  return value;
}

export function validateOrder(body: Record<string, unknown>): ValidationResult {
  // Hidden honeypot: real customers never fill this field.
  if (typeof body.company === 'string' && body.company.trim() !== '') {
    return fail('spam');
  }

  // A real customer cannot fill and submit the form in under 1.2 seconds.
  if (typeof body.startedAt === 'number') {
    const elapsed = Date.now() - body.startedAt;
    if (elapsed >= 0 && elapsed < 1200) return fail('spam');
  }

  if (body.paymentMethod !== 'cod') {
    return fail('invalid_payment', 'paymentMethod');
  }

  const customerRaw = body.customer;
  if (typeof customerRaw !== 'object' || customerRaw === null || Array.isArray(customerRaw)) {
    return fail('invalid_customer', 'customer');
  }
  const customer = customerRaw as Record<string, unknown>;

  const name = normalizeName(customer.name);
  if (!name) return fail('invalid_name', 'name');

  const phone = normalizePhone(customer.phone);
  if (!phone) return fail('invalid_phone', 'phone');

  const governorate = normalizeGovernorate(customer.governorate);
  if (!governorate) return fail('invalid_governorate', 'governorate');

  const city = normalizeCity(customer.city);
  if (!city) return fail('invalid_city', 'city');

  const address = normalizeAddress(customer.address);
  if (!address) return fail('invalid_address', 'address');

  const notes = normalizeNotes(customer.notes);
  if (notes === null) return fail('invalid_notes', 'notes');

  const itemsRaw = body.items;
  if (!Array.isArray(itemsRaw) || itemsRaw.length === 0) {
    return fail('invalid_items', 'items');
  }
  if (itemsRaw.length > MAX_LINE_ITEMS) {
    return fail('too_many_items', 'items');
  }

  // Merge repeated IDs so the quantity cap cannot be bypassed by splitting a line.
  const merged = new Map<string, number>();
  for (const line of itemsRaw) {
    if (typeof line !== 'object' || line === null || Array.isArray(line)) {
      return fail('invalid_items', 'items');
    }
    const { id, quantity } = line as { id?: unknown; quantity?: unknown };
    if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(CATALOG, id)) {
      return fail('unknown_product', 'items');
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity)) {
      return fail('invalid_quantity', 'items');
    }
    if (quantity < 1 || quantity > MAX_QUANTITY_PER_ITEM) {
      return fail('invalid_quantity', 'items');
    }
    merged.set(id, (merged.get(id) ?? 0) + quantity);
  }

  const items: OrderLine[] = [];
  for (const [id, quantity] of merged) {
    if (quantity > MAX_QUANTITY_PER_ITEM) {
      return fail('invalid_quantity', 'items');
    }
    const entry = CATALOG[id];
    const unitPrice = entry.price;
    items.push({
      id,
      name: entry.name,
      quantity,
      unitPrice,
      lineTotal: unitPrice === null ? null : round2(unitPrice * quantity),
    });
  }

  const fullyPriced = items.every((item) => item.unitPrice !== null);
  const subtotal = fullyPriced
    ? round2(items.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0))
    : null;
  const delivery = subtotal === null ? null : DELIVERY_FEE;
  const total = subtotal === null ? null : round2(subtotal + (delivery ?? 0));

  return {
    ok: true,
    order: {
      customer: { name, phone, governorate, city, address, notes },
      items,
      paymentMethod: 'cod',
      subtotal,
      delivery,
      total,
    },
  };
}
