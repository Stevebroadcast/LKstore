import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { ALL_PRODUCTS, CATEGORIES, tr } from '@/data/products';
import type { Category } from '@/types';
import { useLang } from '@/i18n/LanguageContext';
import ProductCard from '@/components/ProductCard';

type SortKey = 'featured' | 'name' | 'style';

export default function Shop() {
  const { t, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const activeCategory = (params.get('category') as Category | null) ?? null;
  const query = params.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(query);
  const [sort, setSort] = useState<SortKey>('featured');

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    let list = ALL_PRODUCTS;
    if (activeCategory) list = list.filter((p) => p.category === activeCategory);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const category = CATEGORIES.find((c) => c.id === p.category);
        const categoryLabel = category ? t(category.labelKey) : '';
        return (
          tr(p.name, lang).toLowerCase().includes(q) ||
          categoryLabel.toLowerCase().includes(q) ||
          p.materials.some((m) => tr(m, lang).toLowerCase().includes(q))
        );
      });
    }
    switch (sort) {
      case 'name':
        return [...list].sort((a, b) => tr(a.name, lang).localeCompare(tr(b.name, lang)));
      case 'style':
        return [...list].sort((a, b) => {
          const ca = CATEGORIES.find((c) => c.id === a.category);
          const cb = CATEGORIES.find((c) => c.id === b.category);
          const la = ca ? t(ca.labelKey) : '';
          const lb = cb ? t(cb.labelKey) : '';
          return la.localeCompare(lb) || tr(a.name, lang).localeCompare(tr(b.name, lang));
        });
      default:
        return [...list].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false));
    }
  }, [activeCategory, query, sort, lang, t]);

  const activeLabel = activeCategory
    ? t(CATEGORIES.find((c) => c.id === activeCategory)?.labelKey ?? 'shop.all')
    : t('shop.all');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.3em] text-forest-700">{t('shop.eyebrow')}</p>
        <h1 className="mt-3 font-serif text-4xl text-ink-900 sm:text-5xl">{activeLabel}</h1>
        {query && (
          <p className="mt-3 text-sm text-ink-400">
            {t('shop.resultsFor')} "{query}" —{' '}
            <button type="button" onClick={() => setParam('q', null)} className="underline hover:text-forest-700">
              {t('shop.clear')}
            </button>
          </p>
        )}
      </header>

      {/* Toolbar */}
      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('shop.filterLabel')}>
          <button
            type="button"
            onClick={() => setParam('category', null)}
            className={`border px-4 py-2 text-xs uppercase tracking-[0.15em] transition-colors ${
              !activeCategory
                ? 'border-forest-900 bg-forest-900 text-white'
                : 'border-ink-900/15 text-ink-900 hover:border-forest-700 hover:text-forest-700'
            }`}
          >
            {t('shop.filterAll')}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setParam('category', c.id)}
              aria-pressed={activeCategory === c.id}
              className={`border px-4 py-2 text-xs uppercase tracking-[0.15em] transition-colors ${
                activeCategory === c.id
                  ? 'border-forest-900 bg-forest-900 text-white'
                  : 'border-ink-900/15 text-ink-900 hover:border-forest-700 hover:text-forest-700'
              }`}
            >
              {t(c.labelKey)}
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <div className="flex h-10 flex-1 items-center gap-2 border border-ink-900/15 px-3 sm:w-56 sm:flex-none">
            <Search className="h-4 w-4 text-ink-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setParam('q', searchInput.trim() || null);
              }}
              onBlur={() => setParam('q', searchInput.trim() || null)}
              placeholder={t('shop.searchPlaceholder')}
              aria-label={t('shop.searchLabel')}
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </div>
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400 rtl:left-auto rtl:right-3" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label={t('shop.sortLabel')}
              className="h-10 appearance-none border border-ink-900/15 bg-white pl-9 pr-8 text-sm focus:outline-none rtl:pl-8 rtl:pr-9"
            >
              <option value="featured">{t('shop.sortFeatured')}</option>
              <option value="name">{t('shop.sortName')}</option>
              <option value="style">{t('shop.sortStyle')}</option>
            </select>
          </div>
        </div>
      </div>

      <p className="mt-6 text-xs uppercase tracking-[0.2em] text-ink-400" aria-live="polite">
        {t(filtered.length === 1 ? 'shop.countOne' : 'shop.countOther', { count: filtered.length })}
      </p>

      {filtered.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-sm text-ink-400">{t('shop.empty')}</p>
          <button
            type="button"
            onClick={() => {
              setParam('q', null);
              setParam('category', null);
              setSearchInput('');
            }}
            className="mt-4 border border-ink-900 px-6 py-3 text-xs uppercase tracking-[0.2em] hover:bg-ink-900 hover:text-white"
          >
            {t('shop.clearFilters')}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">
          {filtered.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
