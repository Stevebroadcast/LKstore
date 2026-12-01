export const STORE = {
  phoneDisplay: '+216 93 693 655',
  phoneRaw: '+21693693655',
  whatsappNumber: '21693693655',
  instagram: 'https://www.instagram.com/lkstore7777?bqrl=dDZidDZvb3MzdmUy',
  facebook: 'https://www.facebook.com/share/1MCHZdA5YK/',
  currency: 'TND',
} as const;

export const telLink = `tel:${STORE.phoneRaw}`;

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${STORE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
