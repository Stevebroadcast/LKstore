/**
 * The 24 Tunisian governorates, shared by the checkout form and server
 * validation. `value` is what the API stores and validates; the other keys
 * are display labels.
 */
export const GOVERNORATES = [
  { value: 'Ariana', en: 'Ariana', fr: 'Ariana', ar: 'أريانة' },
  { value: 'Béja', en: 'Béja', fr: 'Béja', ar: 'باجة' },
  { value: 'Ben Arous', en: 'Ben Arous', fr: 'Ben Arous', ar: 'بن عروس' },
  { value: 'Bizerte', en: 'Bizerte', fr: 'Bizerte', ar: 'بنزرت' },
  { value: 'Gabès', en: 'Gabès', fr: 'Gabès', ar: 'قابس' },
  { value: 'Gafsa', en: 'Gafsa', fr: 'Gafsa', ar: 'قفصة' },
  { value: 'Jendouba', en: 'Jendouba', fr: 'Jendouba', ar: 'جندوبة' },
  { value: 'Kairouan', en: 'Kairouan', fr: 'Kairouan', ar: 'القيروان' },
  { value: 'Kasserine', en: 'Kasserine', fr: 'Kasserine', ar: 'القصرين' },
  { value: 'Kébili', en: 'Kébili', fr: 'Kébili', ar: 'قبلي' },
  { value: 'Le Kef', en: 'Le Kef', fr: 'Le Kef', ar: 'الكاف' },
  { value: 'Mahdia', en: 'Mahdia', fr: 'Mahdia', ar: 'المهدية' },
  { value: 'La Manouba', en: 'La Manouba', fr: 'La Manouba', ar: 'منوبة' },
  { value: 'Médenine', en: 'Médenine', fr: 'Médenine', ar: 'مدنين' },
  { value: 'Monastir', en: 'Monastir', fr: 'Monastir', ar: 'المنستير' },
  { value: 'Nabeul', en: 'Nabeul', fr: 'Nabeul', ar: 'نابل' },
  { value: 'Sfax', en: 'Sfax', fr: 'Sfax', ar: 'صفاقس' },
  { value: 'Sidi Bouzid', en: 'Sidi Bouzid', fr: 'Sidi Bouzid', ar: 'سيدي بوزيد' },
  { value: 'Siliana', en: 'Siliana', fr: 'Siliana', ar: 'سليانة' },
  { value: 'Sousse', en: 'Sousse', fr: 'Sousse', ar: 'سوسة' },
  { value: 'Tataouine', en: 'Tataouine', fr: 'Tataouine', ar: 'تطاوين' },
  { value: 'Tozeur', en: 'Tozeur', fr: 'Tozeur', ar: 'توزر' },
  { value: 'Tunis', en: 'Tunis', fr: 'Tunis', ar: 'تونس' },
  { value: 'Zaghouan', en: 'Zaghouan', fr: 'Zaghouan', ar: 'زغوان' },
] as const;

export type Governorate = (typeof GOVERNORATES)[number]['value'];
