/**
 * Trusted catalog shared by the storefront and the Vercel functions.
 *
 * The browser may only send product IDs and quantities to /api/order.
 * This file is the only source of prices used to validate an order, so a
 * crafted request can never change the amount that is sent to Telegram.
 *
 * `price: null` means the final price has not been confirmed yet. In that
 * case the order is still delivered to Telegram with "Price on request"
 * instead of an invented number. Put the real TND price here and totals
 * are calculated automatically (the storefront reads the same values).
 */

export interface CatalogEntry {
  id: string;
  name: string;
  price: number | null;
}

export const CURRENCY = 'TND';

/** Delivery fee in TND. 0 = free delivery, which is what the site promises today. */
export const DELIVERY_FEE = 0;

export const MAX_LINE_ITEMS = 20;
export const MAX_QUANTITY_PER_ITEM = 10;

export const CATALOG: Record<string, CatalogEntry> = {
  'lk-bd-001': { id: 'lk-bd-001', name: 'Amber Bead Bracelet', price: null },
  'lk-bd-002': { id: 'lk-bd-002', name: 'Pearl & Gold Bracelet', price: null },
  'lk-ch-001': { id: 'lk-ch-001', name: 'Curb Chain Bracelet', price: null },
  'lk-ch-002': { id: 'lk-ch-002', name: 'Rope Chain Bracelet', price: null },
  'lk-cf-001': { id: 'lk-cf-001', name: 'Hammered Cuff', price: null },
  'lk-cf-002': { id: 'lk-cf-002', name: 'Open Bangle', price: null },
  'lk-lt-001': { id: 'lk-lt-001', name: 'Braided Leather Bracelet', price: null },
  'lk-lt-002': { id: 'lk-lt-002', name: 'Woven Leather Wrap', price: null },
  'lk-cr-001': { id: 'lk-cr-001', name: 'Evil Eye Charm Bracelet', price: null },
  'lk-cr-002': { id: 'lk-cr-002', name: 'Initial Charm Bracelet', price: null },
};
