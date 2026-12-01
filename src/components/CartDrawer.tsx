import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '@/store/StoreContext';
import { CURRENCY, formatPrice, tr } from '@/data/products';
import { useLang } from '@/i18n/LanguageContext';
import type { Product } from '@/types';

export function cartHasPricing(items: { product: Product }[]): boolean {
  return items.length > 0 && items.every((i) => i.product.price !== null);
}

export function cartTotal(items: { product: Product; quantity: number }[]): number {
  return items.reduce((sum, i) => sum + (i.product.price ?? 0) * i.quantity, 0);
}

export default function CartDrawer() {
  const { cartItems, cartOpen, setCartOpen, updateQuantity, removeFromCart } = useStore();
  const { t, lang } = useLang();
  const navigate = useNavigate();

  const hasPricing = cartHasPricing(cartItems);
  const total = cartTotal(cartItems);
  const count = cartItems.reduce((n, i) => n + i.quantity, 0);

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm"
          onClick={() => setCartOpen(false)}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white"
            role="dialog"
            aria-modal="true"
            aria-label={t('cart.title')}
          >
            <div className="flex items-center justify-between border-b border-ink-900/10 px-6 py-5">
              <h2 className="font-serif text-xl">
                {t('cart.title')} ({count})
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={t('common.close')}
                className="p-1 text-ink-400 hover:text-ink-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <ShoppingBag className="h-8 w-8 text-ink-300" strokeWidth={1.25} />
                <p className="text-sm text-ink-400">{t('cart.empty')}</p>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/shop');
                  }}
                  className="border border-ink-900 px-6 py-3 text-xs uppercase tracking-[0.2em] hover:bg-ink-900 hover:text-white"
                >
                  {t('cart.continue')}
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-ink-900/10 overflow-y-auto px-6">
                  {cartItems.map(({ product, quantity }) => {
                    const name = tr(product.name, lang);
                    return (
                      <li key={product.id} className="flex gap-4 py-5">
                        <Link
                          to={`/product/${product.id}`}
                          onClick={() => setCartOpen(false)}
                          className="h-20 w-20 shrink-0 bg-forest-50"
                          aria-label={name}
                        >
                          {product.images[0] ? (
                            <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center text-[9px] uppercase tracking-widest text-forest-700">
                              LK
                            </span>
                          )}
                        </Link>
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${product.id}`}
                              onClick={() => setCartOpen(false)}
                              className="text-sm font-medium hover:text-forest-700"
                            >
                              {name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              aria-label={`${t('cart.remove')} ${name}`}
                              className="p-0.5 text-ink-300 hover:text-ink-900"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-ink-400">
                            {formatPrice(product.price, product.currency, lang)}
                          </p>
                          <div className="mt-auto flex items-center border border-ink-900/15">
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, quantity - 1)}
                              aria-label={t('cart.decrease')}
                              className="flex h-8 w-8 items-center justify-center hover:bg-ink-900/5"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-10 text-center text-sm" aria-live="polite">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, quantity + 1)}
                              aria-label={t('cart.increase')}
                              className="flex h-8 w-8 items-center justify-center hover:bg-ink-900/5"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="border-t border-ink-900/10 px-6 py-5">
                  {hasPricing ? (
                    <div className="flex items-center justify-between text-sm">
                      <span>{t('cart.subtotal')}</span>
                      <span className="font-medium">{formatPrice(total, CURRENCY, lang)}</span>
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed text-ink-400">{t('cart.pricingNote')}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/checkout');
                    }}
                    className="mt-4 w-full bg-forest-900 py-3.5 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-forest-700"
                  >
                    {t('cart.checkout')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="mt-2 w-full py-2 text-xs uppercase tracking-[0.2em] text-ink-400 hover:text-ink-900"
                  >
                    {t('cart.continue')}
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
