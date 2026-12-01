import {
  CUSTOM_CHARMS,
  CUSTOM_CHARM_LABELS,
  CUSTOM_COLORS,
  CUSTOM_COLOR_LABELS,
  CUSTOM_SIZES,
  CUSTOM_SIZE_LABELS,
  CUSTOM_STYLES,
  CUSTOM_STYLE_LABELS,
  MAX_ENGRAVING_LENGTH,
  type CustomCharm,
  type CustomColor,
  type CustomSize,
  type CustomStyle,
} from '../../shared/custom.js';
import {
  hasControlChars,
  normalizeName,
  normalizeNotes,
  normalizePhone,
} from './validation.js';

export interface CustomRequest {
  name: string;
  phone: string;
  style: CustomStyle;
  color: CustomColor;
  size: CustomSize;
  charm: CustomCharm;
  engraving: string;
  notes: string;
}

export type CustomValidationResult =
  | { ok: true; request: CustomRequest }
  | { ok: false; error: string; field?: string };

function fail(error: string, field?: string): CustomValidationResult {
  return { ok: false, error, field };
}

function isOneOf<T extends string>(allowed: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

export function validateCustomRequest(body: Record<string, unknown>): CustomValidationResult {
  // Hidden honeypot: real customers never fill this field.
  if (typeof body.company === 'string' && body.company.trim() !== '') {
    return fail('spam');
  }

  // A real customer cannot fill and submit the form in under 1.2 seconds.
  if (typeof body.startedAt === 'number') {
    const elapsed = Date.now() - body.startedAt;
    if (elapsed >= 0 && elapsed < 1200) return fail('spam');
  }

  const name = normalizeName(body.name);
  if (!name) return fail('invalid_name', 'name');

  const phone = normalizePhone(body.phone);
  if (!phone) return fail('invalid_phone', 'phone');

  if (!isOneOf(CUSTOM_STYLES, body.style)) {
    return fail('invalid_style', 'style');
  }
  if (!isOneOf(CUSTOM_COLORS, body.color)) {
    return fail('invalid_color', 'color');
  }
  if (!isOneOf(CUSTOM_SIZES, body.size)) {
    return fail('invalid_size', 'size');
  }
  if (!isOneOf(CUSTOM_CHARMS, body.charm)) {
    return fail('invalid_charm', 'charm');
  }

  const engravingRaw = body.engraving ?? '';
  if (typeof engravingRaw !== 'string') {
    return fail('invalid_engraving', 'engraving');
  }
  const engraving = engravingRaw.replace(/\s+/g, ' ').trim();
  if (
    engraving.length > MAX_ENGRAVING_LENGTH ||
    /[\r\n]/.test(engraving) ||
    hasControlChars(engraving)
  ) {
    return fail('invalid_engraving', 'engraving');
  }

  const notes = normalizeNotes(body.notes);
  if (notes === null) return fail('invalid_notes', 'notes');

  return {
    ok: true,
    request: {
      name,
      phone,
      style: body.style,
      color: body.color,
      size: body.size,
      charm: body.charm,
      engraving,
      notes,
    },
  };
}

function singleLine(value: string): string {
  return value.replace(/\s*\n\s*/g, ', ');
}

export function formatCustomRequestMessage(request: CustomRequest, reference: string): string {
  const lines: string[] = [];

  lines.push('🟢 NEW CUSTOM BRACELET — LKSTORE');
  lines.push('');
  lines.push(`Request: #${reference}`);
  lines.push('');
  lines.push('CUSTOMER DETAILS');
  lines.push(`Name: ${request.name}`);
  lines.push(`Phone: ${request.phone}`);
  lines.push('');
  lines.push('DESIGN');
  lines.push(`Style: ${CUSTOM_STYLE_LABELS[request.style]}`);
  lines.push(`Colour: ${CUSTOM_COLOR_LABELS[request.color]}`);
  lines.push(`Size: ${CUSTOM_SIZE_LABELS[request.size]}`);
  lines.push(`Charm: ${CUSTOM_CHARM_LABELS[request.charm]}`);
  lines.push(`Engraving: ${request.engraving || 'None'}`);
  if (request.notes) {
    lines.push('');
    lines.push(`Notes: ${singleLine(request.notes)}`);
  }
  lines.push('');
  lines.push('Status: New Request');

  return lines.join('\n');
}
