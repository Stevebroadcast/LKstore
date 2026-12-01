import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ImageOff } from 'lucide-react';
import type { Product } from '@/types';
import { CATEGORIES, formatPrice, tr } from '@/data/products';
import { useLang } from '@/i18n/LanguageContext';
import { useStore } from '@/store/StoreContext';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const { t, lang } = useLang();
  const wishlisted = isWishlisted(product.id);
  const name = tr(product.name, lang);
  const category = CATEGORIES.find((c) => c.id === product.category);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.3) }}
      className="group"
    >
      <div className="relative overflow-hidden bg-forest-50 aspect-square">
        <Link to={`/product/${product.id}`} aria-label={name}>
          {product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-forest-700">
              <ImageOff className="h-7 w-7" strokeWidth={1.25} />
              <span className="text-xs uppercase tracking-[0.2em]">{t('common.photoComingSoon')}</span>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? t('product.wishlistRemove') : t('product.wishlistAdd')}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-900 opacity-0 shadow-sm transition-opacity duration-300 focus-visible:opacity-100 group-hover:opacity-100"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill={wishlisted ? '#123B2A' : 'none'}
            stroke="currentColor"
            strokeWidth={1.6}
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />
          </svg>
        </button>
        {product.stockStatus === 'made-to-order' && (
          <span className="absolute left-3 top-3 bg-ink-900 px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-white">
            {t('common.madeToOrder')}
          </span>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium tracking-wide text-ink-900">
            <Link to={`/product/${product.id}`} className="hover:text-forest-700">
              {name}
            </Link>
          </h3>
          <p className="mt-1 text-xs uppercase tracking-[0.15em] text-ink-400">
            {category ? t(category.labelKey) : ''}
          </p>
        </div>
        <span className="text-sm font-medium text-forest-700">
          {formatPrice(product.price, product.currency, lang)}
        </span>
      </div>
      <button
        type="button"
        onClick={() => addToCart(product)}
        className="mt-3 w-full border border-ink-900 py-2.5 text-xs uppercase tracking-[0.2em] text-ink-900 transition-colors duration-300 hover:bg-ink-900 hover:text-white focus-visible:bg-ink-900 focus-visible:text-white"
      >
        {t('common.addToCart')}
      </button>
    </motion.div>
  );
}
