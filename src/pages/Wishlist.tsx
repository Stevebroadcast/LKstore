import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '@/store/StoreContext';
import { useLang } from '@/i18n/LanguageContext';
import ProductCard from '@/components/ProductCard';

export default function Wishlist() {
  const { wishlistItems } = useStore();
  const { t } = useLang();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header>
        <p className="text-xs uppercase tracking-[0.3em] text-forest-700">{t('wishlist.eyebrow')}</p>
        <h1 className="mt-3 font-serif text-4xl text-ink-900 sm:text-5xl">{t('wishlist.title')}</h1>
      </header>

      {wishlistItems.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <Heart className="h-8 w-8 text-ink-300" strokeWidth={1.25} />
          <p className="mt-4 max-w-sm text-sm text-ink-400">{t('wishlist.empty')}</p>
          <Link
            to="/shop"
            className="mt-8 border border-ink-900 px-8 py-4 text-xs uppercase tracking-[0.2em] hover:bg-ink-900 hover:text-white"
          >
            {t('wishlist.browse')}
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">
          {wishlistItems.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
