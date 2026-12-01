/**
 * Fixed options for the custom-bracelet configurator.
 *
 * The browser sends option IDs only; the API validates them against these
 * lists and uses the English labels below in the Telegram message. Keeping
 * one list means the storefront and the server can never disagree.
 */

export const CUSTOM_STYLES = ['beaded', 'chain', 'cuff', 'leather', 'charm'] as const;
export const CUSTOM_COLORS = [
  'sand',
  'sage',
  'ivory',
  'noir',
  'terracotta',
  'olive',
  'sky',
  'blush',
] as const;
export const CUSTOM_SIZES = ['s', 'm', 'l', 'adjustable'] as const;
export const CUSTOM_CHARMS = ['none', 'heart', 'star', 'evilEye', 'initial'] as const;

export type CustomStyle = (typeof CUSTOM_STYLES)[number];
export type CustomColor = (typeof CUSTOM_COLORS)[number];
export type CustomSize = (typeof CUSTOM_SIZES)[number];
export type CustomCharm = (typeof CUSTOM_CHARMS)[number];

export const MAX_ENGRAVING_LENGTH = 16;

export const CUSTOM_STYLE_LABELS: Record<CustomStyle, string> = {
  beaded: 'Beaded',
  chain: 'Chain',
  cuff: 'Cuff & Bangle',
  leather: 'Leather',
  charm: 'Charm',
};

export const CUSTOM_COLOR_LABELS: Record<CustomColor, string> = {
  sand: 'Sand',
  sage: 'Sage',
  ivory: 'Ivory',
  noir: 'Black',
  terracotta: 'Terracotta',
  olive: 'Olive',
  sky: 'Sky blue',
  blush: 'Blush',
};

export const CUSTOM_SIZE_LABELS: Record<CustomSize, string> = {
  s: 'Small (15 cm)',
  m: 'Medium (17 cm)',
  l: 'Large (19 cm)',
  adjustable: 'Adjustable',
};

export const CUSTOM_CHARM_LABELS: Record<CustomCharm, string> = {
  none: 'No charm',
  heart: 'Heart',
  star: 'Star',
  evilEye: 'Evil eye',
  initial: 'Initial disc',
};
