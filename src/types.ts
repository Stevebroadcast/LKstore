export type Locale = 'en' | 'fr' | 'ar';

export type LocalizedText = Record<Locale, string>;

// The store only sells bracelets. These are bracelet styles used for filtering.
export type Category = 'beaded' | 'chain' | 'cuff' | 'leather' | 'charm';

export interface Product {
  id: string;
  name: LocalizedText;
  category: Category;
  description: LocalizedText;
  // null = not yet provided by the client; UI shows "price on request"
  price: number | null;
  currency: string;
  images: string[]; // URLs or empty array = no photo yet
  materials: LocalizedText[];
  badge?: 'new' | 'best-seller' | null;
  featured?: boolean;
  stockStatus: 'in-stock' | 'made-to-order';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartLine {
  productId: string;
  quantity: number;
}
