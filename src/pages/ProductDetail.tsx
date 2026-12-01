import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Heart, ImageOff, Minus, Plus, ShoppingBag } from 'lucide-react';
import { ALL_PRODUCTS, CATEGORIES, formatPrice, getProduct, tr } from '@/data/products';
import { useLang } from '@/i18n/LanguageContext';
import { useStore } from '@/store/StoreContext';
import ProductCard from '@/components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const product = id ? getProduct(id) : undefined;
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const { t, lang } = useLang();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-serif text-3xl">{t('product.notFound')}</h1>
        <p className="mt-4 text-sm text-ink-400">{t('product.notFoundBody')}</p>
        <Link
          to="/shop"
          className="mt-8 inline-block border border-ink-900 px-8 py-4 text-xs uppercase tracking-[0.2em] hover:bg-ink-900 hover:text-white"
        >
          {t('product.backToShop')}
        </Link>
      </div>
    );
  }

  const name = tr(product.name, lang);
  const category = CATEGORIES.find((c) => c.id === product.category);
  const wishlisted = isWishlisted(product.id);
  const related = ALL_PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);
  const gallery = product.images.length > 0 ? product.images : [];

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <button
        type="button"
        onClick={() => window.history.back()}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-ink-400 hover:text-ink-900"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {t('product.back')}
      </button>

      <div className="mt-8 grid gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Gallery */}
        <div>
          <div className="relative aspect-square bg-forest-50">
            {gallery.length > 0 ? (
              <img src={gallery[activeImage]} alt={name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-forest-700">
                <ImageOff className="h-10 w-10" strokeWidth={1.25} />
                <span className="text-xs uppercase tracking-[0.2em]">{t('common.photoComingSoon')}</span>
              </div>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="mt-4 flex gap-3">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`${name} ${i + 1}`}
                  className={`aspect-square w-20 overflow-hidden border-2 ${
                    activeImage === i ? 'border-forest-900' : 'border-transparent'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-xs uppercase tracking-[0.3em] text-forest-700">
            {category ? t(category.labelKey) : ''}
          </p>
          <h1 className="mt-4 font-serif text-3xl text-ink-900 sm:text-4xl">{name}</h1>
          <p className="mt-4 text-xl text-forest-700">{formatPrice(product.price, product.currency, lang)}</p>

          <p className="mt-6 max-w-lg text-sm leading-relaxed text-ink-400">{tr(product.description, lang)}</p>

          <dl className="mt-8 space-y-2 border-t border-ink-900/10 pt-6 text-sm">
            <div className="flex gap-4">
              <dt className="w-28 shrink-0 text-ink-400">{t('product.materials')}</dt>
              <dd>{product.materials.map((m) => tr(m, lang)).join(', ')}</dd>
            </div>
            <div className="flex gap-4">
              <dt className="w-28 shrink-0 text-ink-400">{t('product.availability')}</dt>
              <dd>
                {product.stockStatus === 'in-stock' ? t('common.inStock') : t('common.madeToOrder')}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-stretch gap-4">
            <div className="flex items-center border border-ink-900/15">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label={t('product.decrease')}
                className="flex h-12 w-12 items-center justify-center hover:bg-ink-900/5"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-sm" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label={t('product.increase')}
                className="flex h-12 w-12 items-center justify-center hover:bg-ink-900/5"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              className="flex flex-1 items-center justify-center gap-2 bg-forest-900 px-8 py-4 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-forest-700"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" /> {t('common.added')}
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" /> {t('common.addToCart')}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wishlisted ? t('product.wishlistRemove') : t('product.wishlistAdd')}
              aria-pressed={wishlisted}
              className={`flex h-12 w-12 items-center justify-center border transition-colors ${
                wishlisted ? 'border-forest-900 text-forest-900' : 'border-ink-900/15 text-ink-400 hover:text-ink-900'
              }`}
            >
              <Heart className="h-5 w-5" fill={wishlisted ? '#123B2A' : 'none'} strokeWidth={1.5} />
            </button>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-ink-400">{t('product.policy')}</p>
        </motion.div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-serif text-2xl text-ink-900 sm:text-3xl">{t('product.related')}</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
