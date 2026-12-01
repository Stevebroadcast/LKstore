import type { Category, Locale, LocalizedText, Product } from '@/types';
import { STORE } from '@/config';
import { translations } from '@/i18n/translations';
import { CATALOG as TRUSTED_CATALOG } from '../../shared/catalog';

// LKstore sells handmade bracelets only.
// Product names, descriptions and materials are provided in English, French and Arabic.
// Prices are left as null until the client provides the final price list; the UI
// then shows a translated "price on request" label instead of inventing a number.

export const CATEGORIES: { id: Category; labelKey: string; blurbKey: string }[] = [
  { id: 'beaded', labelKey: 'category.beaded', blurbKey: 'category.beaded.blurb' },
  { id: 'chain', labelKey: 'category.chain', blurbKey: 'category.chain.blurb' },
  { id: 'cuff', labelKey: 'category.cuff', blurbKey: 'category.cuff.blurb' },
  { id: 'leather', labelKey: 'category.leather', blurbKey: 'category.leather.blurb' },
  { id: 'charm', labelKey: 'category.charm', blurbKey: 'category.charm.blurb' },
];

export const CURRENCY = STORE.currency;

const L = (en: string, fr: string, ar: string): LocalizedText => ({ en, fr, ar });

export function tr(text: LocalizedText, lang: Locale): string {
  return text[lang] ?? text.en;
}

const BASE_PRODUCTS: Product[] = [
  {
    id: 'lk-bd-001',
    name: L('Amber Bead Bracelet', "Bracelet perles d'ambre", 'سوار خرز العنبر'),
    category: 'beaded',
    description: L(
      'Warm amber-toned beads strung by hand on a strong elastic cord. A soft, everyday bracelet that works alone or stacked.',
      'Des perles aux tons ambre enfilées à la main sur un cordon élastique résistant. Un bracelet doux pour tous les jours, à porter seul ou superposé.',
      'خرز دافئ بلون العنبر مصفوف يدويًا على حبل مطاطي متين. سوار ناعم لكل يوم، يُلبس وحده أو مع أساور أخرى.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [L('Natural stone', 'Pierre naturelle', 'حجر طبيعي'), L('Elastic cord', 'Cordon élastique', 'حبل مطاطي')],
    badge: 'new',
    featured: true,
    stockStatus: 'in-stock',
  },
  {
    id: 'lk-bd-002',
    name: L('Pearl & Gold Bracelet', 'Bracelet perles et or', 'سوار اللؤلؤ والذهب'),
    category: 'beaded',
    description: L(
      'Freshwater pearls with a single gold-filled accent bead. Delicate, luminous and easy to wear from morning to evening.',
      "Des perles d'eau douce avec une perle dorée en accent. Délicat, lumineux et facile à porter du matin au soir.",
      'لؤلؤ طبيعي مع خرزة ذهبية مميزة. رقيق ومضيء وسهل الارتداء من الصباح إلى المساء.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [
      L('Freshwater pearl', "Perle d'eau douce", 'لؤلؤ طبيعي'),
      L('Gold-filled brass', 'Laiton plaqué or', 'نحاس مطلي بالذهب'),
    ],
    badge: 'best-seller',
    featured: true,
    stockStatus: 'made-to-order',
  },
  {
    id: 'lk-ch-001',
    name: L('Curb Chain Bracelet', 'Bracelet chaîne curbe', 'سوار سلسلة'),
    category: 'chain',
    description: L(
      'A fine curb chain with a secure lobster clasp, made to be worn every day and layered with your other pieces.',
      'Une fine chaîne curbe avec un fermoir mousqueton sécurisé, à porter chaque jour et à superposer avec vos autres pièces.',
      'سلسلة رفيعة بإغلاق محكم، مصممة للارتداء كل يوم وتنسيقها مع قطعك الأخرى.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [L('Stainless steel', 'Acier inoxydable', 'فولاذ مقاوم للصدأ')],
    badge: 'new',
    featured: true,
    stockStatus: 'in-stock',
  },
  {
    id: 'lk-ch-002',
    name: L('Rope Chain Bracelet', 'Bracelet chaîne corde', 'سوار سلسلة مجدولة'),
    category: 'chain',
    description: L(
      'A twisted rope chain in sterling silver, catching the light from every angle. A quiet, classic bracelet.',
      'Une chaîne corde torsadée en argent 925 qui accroche la lumière sous tous les angles. Un bracelet classique et discret.',
      'سلسلة مجدولة من الفضة الإسترلينية تعكس الضوء من كل زاوية. سوار كلاسيكي هادئ.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [L('Sterling silver', 'Argent 925', 'فضة إسترلينية')],
    badge: null,
    featured: false,
    stockStatus: 'in-stock',
  },
  {
    id: 'lk-cf-001',
    name: L('Hammered Cuff', 'Jonc martelé', 'سوار مطروق'),
    category: 'cuff',
    description: L(
      'A sculptural open cuff, hammered by hand for a soft, uneven shine. Adjusts gently to your wrist.',
      "Un jonc ouvert sculptural, martelé à la main pour un éclat doux et irrégulier. S'ajuste délicatement à votre poignet.",
      'سوار مفتوح منحوت، مطروق يدويًا للحصول على لمعان ناعم غير منتظم. يتكيف بلطف مع معصمك.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [
      L('Brass', 'Laiton', 'نحاس'),
      L('Hand-hammered finish', 'Finition martelée main', 'لمسة مطروقة يدويًا'),
    ],
    badge: 'best-seller',
    featured: true,
    stockStatus: 'made-to-order',
  },
  {
    id: 'lk-cf-002',
    name: L('Open Bangle', 'Bracelet jonc ouvert', 'سوار مفتوح'),
    category: 'cuff',
    description: L(
      'A clean, minimalist bangle with an open profile. Wear it alone for a quiet statement or stack it with beaded pieces.',
      'Un jonc minimaliste au profil ouvert. À porter seul pour une allure discrète ou à superposer avec des pièces en perles.',
      'سوار بسيط بفتحة أنيقة. ارتديه وحده لإطلالة هادئة أو نسّقيه مع قطع الخرز.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [L('Stainless steel', 'Acier inoxydable', 'فولاذ مقاوم للصدأ')],
    badge: null,
    featured: false,
    stockStatus: 'in-stock',
  },
  {
    id: 'lk-lt-001',
    name: L('Braided Leather Bracelet', 'Bracelet cuir tressé', 'سوار جلد مضفور'),
    category: 'leather',
    description: L(
      'Three strands of full-grain leather braided by hand and closed with a stainless steel clasp. Casual, sturdy and made for every day.',
      'Trois brins de cuir pleine fleur tressés à la main et fermés par un fermoir en acier inoxydable. Décontracté, solide et fait pour tous les jours.',
      'ثلاثة خيوط من الجلد الطبيعي مضفورة يدويًا بإغلاق من الفولاذ المقاوم للصدأ. كاجوال ومتين ومصنوع لكل يوم.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [
      L('Full-grain leather', 'Cuir pleine fleur', 'جلد طبيعي'),
      L('Stainless steel clasp', 'Fermoir en acier inoxydable', 'إغلاق من الفولاذ المقاوم للصدأ'),
    ],
    badge: null,
    featured: false,
    stockStatus: 'in-stock',
  },
  {
    id: 'lk-lt-002',
    name: L('Woven Leather Wrap', 'Bracelet cuir tissé', 'سوار جلد منسوج'),
    category: 'leather',
    description: L(
      'A soft woven leather wrap that sits flat on the wrist. Finished by hand with an adjustable closure.',
      'Un bracelet en cuir tissé souple qui repose à plat sur le poignet. Fini à la main avec une fermeture réglable.',
      'سوار جلد منسوج ناعم يستقر بشكل مسطح على المعصم. منتهى يدويًا بإغلاق قابل للتعديل.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [L('Full-grain leather', 'Cuir pleine fleur', 'جلد طبيعي')],
    badge: null,
    featured: false,
    stockStatus: 'made-to-order',
  },
  {
    id: 'lk-cr-001',
    name: L('Evil Eye Charm Bracelet', 'Bracelet breloque œil protecteur', 'سوار تعليقة عين الحسد'),
    category: 'charm',
    description: L(
      'A fine chain with a hand-set evil eye charm, a small talisman for every day. Gift it or keep it close.',
      'Une fine chaîne avec une breloque œil protecteur sertie à la main, un petit talisman pour tous les jours. À offrir ou à garder près de soi.',
      'سلسلة رفيعة مع تعليقة عين الحسد المثبتة يدويًا، تميمة صغيرة لكل يوم. أهدها أو احتفظ بها قريبة.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [
      L('Glass charm', 'Breloque en verre', 'تعليقة زجاجية'),
      L('Gold-filled brass', 'Laiton plaqué or', 'نحاس مطلي بالذهب'),
    ],
    badge: null,
    featured: false,
    stockStatus: 'in-stock',
  },
  {
    id: 'lk-cr-002',
    name: L('Initial Charm Bracelet', 'Bracelet breloque initiale', 'سوار تعليقة الحرف'),
    category: 'charm',
    description: L(
      'A delicate chain with an engraved initial disc — make it yours or gift it with a personal message.',
      'Une chaîne délicate avec une médaille initiale gravée — personnalisez-la ou offrez-la avec un message personnel.',
      'سلسلة رقيقة مع قرص حرف منقوش — اجعله لك أو أهدِه مع رسالة شخصية.'
    ),
    price: null,
    currency: CURRENCY,
    images: [],
    materials: [L('Sterling silver', 'Argent 925', 'فضة إسترلينية')],
    badge: null,
    featured: false,
    stockStatus: 'made-to-order',
  },
];

// Prices are owned by shared/catalog.ts. The storefront and the order API read
// the same file, so a price can never disagree between the page and Telegram.
// Set the real TND price there once and both pick it up automatically.
export const ALL_PRODUCTS: Product[] = BASE_PRODUCTS.map((product) => ({
  ...product,
  price: TRUSTED_CATALOG[product.id]?.price ?? product.price,
}));

export function getProduct(id: string): Product | undefined {
  return ALL_PRODUCTS.find((p) => p.id === id);
}

export function formatPrice(
  price: number | null,
  currency: string,
  lang: Locale = 'en'
): string {
  if (price === null) {
    return translations[lang]?.['common.priceOnRequest'] ?? translations.en['common.priceOnRequest'];
  }
  const locale = lang === 'ar' ? 'ar-TN-u-nu-latn' : lang === 'fr' ? 'fr-TN' : 'en-IE';
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(price);
}
