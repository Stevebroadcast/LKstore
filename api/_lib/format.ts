import { CURRENCY } from '../../shared/catalog.js';
import type { ValidatedOrder } from './validation.js';

function money(value: number | null): string {
  if (value === null) return 'Price on request';
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(2);
  return `${formatted} ${CURRENCY}`;
}

function singleLine(value: string): string {
  return value.replace(/\s*\n\s*/g, ', ');
}

export function formatOrderMessage(order: ValidatedOrder, reference: string): string {
  const { customer, items } = order;
  const lines: string[] = [];

  lines.push('🟢 NEW ORDER — LKSTORE');
  lines.push('');
  lines.push(`Order: #${reference}`);
  lines.push('');
  lines.push('CUSTOMER DETAILS');
  lines.push(`Name: ${customer.name}`);
  lines.push(`Phone: ${customer.phone}`);
  lines.push(`Governorate: ${customer.governorate}`);
  lines.push(`City: ${customer.city}`);
  lines.push(`Address: ${singleLine(customer.address)}`);
  if (customer.notes) {
    lines.push(`Notes: ${singleLine(customer.notes)}`);
  }
  lines.push('');
  lines.push('ORDER DETAILS');
  for (const item of items) {
    lines.push(`- ${item.name} × ${item.quantity} — ${money(item.lineTotal)}`);
  }
  lines.push('');
  lines.push(`Subtotal: ${money(order.subtotal)}`);
  lines.push(`Delivery: ${order.delivery === 0 ? 'Free' : money(order.delivery)}`);
  lines.push(`TOTAL: ${money(order.total)}`);
  lines.push('');
  lines.push('Payment: Cash on Delivery');
  lines.push('Status: New Order');

  return lines.join('\n');
}
