import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ALL_PRODUCTS, CATEGORIES, getProduct, tr } from '@/data/products';
import { translations } from '@/i18n/translations';
import type { CartItem, CartLine, Locale, Product } from '@/types';

interface StoreContextValue {
  cart: CartLine[];
  cartItems: CartItem[];
  cartCount: number;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  wishlistItems: Product[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = 'lkstore-cart';
const WISHLIST_KEY = 'lkstore-wishlist';

function loadLines(key: string): CartLine[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l) => typeof l?.productId === 'string' && Number.isFinite(l?.quantity)
    );
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>(() => loadLines(CART_KEY));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadLines(WISHLIST_KEY).map((l) => l.productId)
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist.map((id) => ({ productId: id, quantity: 1 }))));
  }, [wishlist]);

  const cartItems: CartItem[] = useMemo(
    () =>
      cart
        .map((line) => {
          const product = getProduct(line.productId);
          return product ? { product, quantity: line.quantity } : null;
        })
        .filter((v): v is CartItem => v !== null),
    [cart]
  );

  const wishlistItems: Product[] = useMemo(
    () => wishlist.map((id) => getProduct(id)).filter((p): p is Product => Boolean(p)),
    [wishlist]
  );

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        return prev.map((l) =>
          l.productId === product.id ? { ...l, quantity: l.quantity + quantity } : l
        );
      }
      return [...prev, { productId: product.id, quantity }];
    });
    setCartOpen(true);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setCart((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.productId !== productId)
        : prev.map((l) => (l.productId === productId ? { ...l, quantity } : l))
    );
  };

  const removeFromCart = (productId: string) =>
    setCart((prev) => prev.filter((l) => l.productId !== productId));

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) =>
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartItems,
        cartCount: cart.reduce((n, l) => n + l.quantity, 0),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        wishlist,
        wishlistItems,
        toggleWishlist,
        isWishlisted,
        searchOpen,
        setSearchOpen,
        cartOpen,
        setCartOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export function searchProducts(query: string, lang: Locale = 'en'): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return ALL_PRODUCTS.filter((p) => {
    const category = CATEGORIES.find((c) => c.id === p.category);
    const categoryLabel = category ? translations[lang]?.[category.labelKey] ?? '' : '';
    return (
      tr(p.name, lang).toLowerCase().includes(q) ||
      categoryLabel.toLowerCase().includes(q) ||
      p.materials.some((m) => tr(m, lang).toLowerCase().includes(q))
    );
  });
}
