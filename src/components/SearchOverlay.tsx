import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { searchProducts, useStore } from '@/store/StoreContext';
import { CATEGORIES, tr } from '@/data/products';
import { useLang } from '@/i18n/LanguageContext';

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const { t, lang } = useLang();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  if (!searchOpen) return null;

  const results = query.trim() ? searchProducts(query, lang).slice(0, 6) : [];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm"
        onClick={() => setSearchOpen(false)}
      >
        <motion.div
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -24, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-white px-4 pb-8 pt-6 sm:px-6"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={t('common.search')}
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center gap-3 border-b border-ink-900/20 pb-3">
              <Search className="h-5 w-5 text-ink-400" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim()) {
                    setSearchOpen(false);
                    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
                  }
                }}
                placeholder={t('search.placeholder')}
                className="w-full bg-transparent text-lg focus:outline-none"
                aria-label={t('shop.searchLabel')}
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={t('search.close')}
                className="p-1 text-ink-400 hover:text-ink-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {query.trim() === '' ? (
              <div className="mt-6">
                <p className="text-xs uppercase tracking-[0.2em] text-ink-400">{t('search.browse')}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <Link
                      key={c.id}
                      to={`/shop?category=${c.id}`}
                      onClick={() => setSearchOpen(false)}
                      className="border border-ink-900/15 px-4 py-2 text-xs uppercase tracking-[0.15em] hover:border-forest-700 hover:text-forest-700"
                    >
                      {t(c.labelKey)}
                    </Link>
                  ))}
                </div>
              </div>
            ) : results.length > 0 ? (
              <ul className="mt-6 divide-y divide-ink-900/10">
                {results.map((p) => {
                  const category = CATEGORIES.find((c) => c.id === p.category);
                  return (
                    <li key={p.id}>
                      <Link
                        to={`/product/${p.id}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center justify-between py-3 text-sm hover:text-forest-700"
                      >
                        <span>{tr(p.name, lang)}</span>
                        <span className="text-xs uppercase tracking-[0.15em] text-ink-400">
                          {category ? t(category.labelKey) : ''}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-6 text-sm text-ink-400">{t('search.noMatches')}</p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
