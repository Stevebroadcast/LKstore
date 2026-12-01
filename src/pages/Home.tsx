import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Hand, Palette, Sparkles } from 'lucide-react';
import { ALL_PRODUCTS, CATEGORIES } from '@/data/products';
import { useLang } from '@/i18n/LanguageContext';
import ProductCard from '@/components/ProductCard';

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6 },
};

function SectionHeading({ eyebrow, title, link }: { eyebrow: string; title: string; link?: string }) {
  const { t } = useLang();
  return (
    <div className="flex items-end justify-between gap-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-forest-700">{eyebrow}</p>
        <h2 className="mt-3 font-serif text-3xl text-ink-900 sm:text-4xl">{title}</h2>
      </div>
      {link && (
        <Link
          to={link}
          className="group hidden items-center gap-2 text-xs uppercase tracking-[0.2em] text-ink-900 hover:text-forest-700 sm:inline-flex"
        >
          {t('common.viewAll')}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

function CategoryTile({
  id,
  label,
  blurb,
  index,
}: {
  id: string;
  label: string;
  blurb: string;
  index: number;
}) {
  const { t } = useLang();
  return (
    <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: index * 0.06 }}>
      <Link
        to={`/shop?category=${id}`}
        className="group flex aspect-[4/5] flex-col justify-between bg-forest-50 p-6 transition-colors hover:bg-forest-900"
      >
        <span className="text-xs uppercase tracking-[0.2em] text-forest-700 group-hover:text-forest-100">
          0{index + 1}
        </span>
        <div>
          <h3 className="font-serif text-2xl text-ink-900 transition-colors group-hover:text-white">{label}</h3>
          <p className="mt-2 text-sm text-ink-400 transition-colors group-hover:text-forest-100/80">{blurb}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-forest-700 group-hover:text-white">
            {t('common.explore')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Home() {
  const { t } = useLang();
  const newArrivals = ALL_PRODUCTS.slice(0, 4);
  const bestSellers = ALL_PRODUCTS.filter((p) => p.stockStatus === 'in-stock').slice(0, 4);
  const featured = ALL_PRODUCTS.filter((p) => p.featured).slice(0, 4);

  const customFeatures = [
    { icon: Hand, title: t('home.custom.f1.title'), body: t('home.custom.f1.body') },
    { icon: Palette, title: t('home.custom.f2.title'), body: t('home.custom.f2.body') },
    { icon: Sparkles, title: t('home.custom.f3.title'), body: t('home.custom.f3.body') },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative bg-forest-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-xs uppercase tracking-[0.3em] text-forest-100/70">{t('home.hero.eyebrow')}</p>
            <h1 className="mt-6 font-serif text-4xl leading-[1.1] sm:text-5xl lg:text-6xl">
              {t('home.hero.title1')}
              <br />
              {t('home.hero.title2')}
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-forest-100/80">
              {t('home.hero.subtitle')}
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="bg-white px-8 py-4 text-xs uppercase tracking-[0.2em] text-ink-900 transition-colors hover:bg-forest-50"
              >
                {t('home.hero.shop')}
              </Link>
              <Link
                to="/custom"
                className="border border-forest-100/40 px-8 py-4 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-white"
              >
                {t('home.hero.custom')}
              </Link>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="aspect-[4/3] overflow-hidden bg-forest-950 lg:aspect-auto lg:h-[480px]"
          >
            <div className="flex h-full w-full items-center justify-center">
              <p className="max-w-xs text-center text-xs uppercase tracking-[0.25em] text-forest-100/60">
                {t('home.hero.caption')}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={t('home.categories.eyebrow')}
            title={t('home.categories.title')}
            link="/shop"
          />
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-6">
            {CATEGORIES.map((c, i) => (
              <CategoryTile
                key={c.id}
                id={c.id}
                label={t(c.labelKey)}
                blurb={t(c.blurbKey)}
                index={i}
              />
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="bg-forest-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={t('home.new.eyebrow')} title={t('home.new.title')} link="/shop" />
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">
            {newArrivals.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Brand intro */}
      <section className="bg-white py-20 sm:py-24">
        <motion.div {...fadeUp} className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.3em] text-forest-700">{t('home.brand.eyebrow')}</p>
          <h2 className="mt-3 font-serif text-3xl text-ink-900 sm:text-4xl">{t('home.brand.title')}</h2>
          <p className="mt-6 text-base leading-relaxed text-ink-400">{t('home.brand.body')}</p>
          <Link
            to="/shop"
            className="mt-8 inline-flex items-center gap-2 border border-ink-900 px-8 py-4 text-xs uppercase tracking-[0.2em] text-ink-900 transition-colors hover:bg-ink-900 hover:text-white"
          >
            {t('home.brand.cta')}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </motion.div>
      </section>

      {/* Best sellers */}
      <section className="bg-forest-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={t('home.best.eyebrow')} title={t('home.best.title')} link="/shop" />
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">
            {bestSellers.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Custom bracelets */}
      <section className="bg-ink-900 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div {...fadeUp}>
            <p className="text-xs uppercase tracking-[0.3em] text-forest-100/70">{t('home.custom.eyebrow')}</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-5xl">{t('home.custom.title')}</h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ink-300">{t('home.custom.body')}</p>

            <div className="mt-12 grid gap-8 text-left sm:grid-cols-3">
              {customFeatures.map((f) => (
                <div key={f.title} className="border-t border-white/15 pt-5">
                  <f.icon className="h-5 w-5 text-forest-100/70" strokeWidth={1.5} />
                  <h3 className="mt-4 font-serif text-xl">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-300">{f.body}</p>
                </div>
              ))}
            </div>

            <Link
              to="/custom"
              className="mt-10 inline-block bg-white px-8 py-4 text-xs uppercase tracking-[0.2em] text-ink-900 transition-colors hover:bg-forest-50"
            >
              {t('home.custom.cta')}
            </Link>
            <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-forest-100/50">
              {t('home.custom.note')}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Featured edit */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={t('home.featured.eyebrow')}
            title={t('home.featured.title')}
            link="/shop"
          />
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
