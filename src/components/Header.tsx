import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, MessageCircle, Phone, Search, ShoppingBag, X } from 'lucide-react';
import Logo from '@/components/Logo';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useLang } from '@/i18n/LanguageContext';
import { useStore } from '@/store/StoreContext';
import { CATEGORIES } from '@/data/products';
import { STORE, telLink, whatsappLink } from '@/config';

const NAV_CATEGORIES = CATEGORIES.filter((c) =>
  ['beaded', 'chain', 'cuff'].includes(c.id)
);

export default function Header() {
  const { cartCount, wishlist, setSearchOpen, setCartOpen } = useStore();
  const { t } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs uppercase tracking-[0.18em] transition-colors hover:text-forest-700 ${
      isActive ? 'text-forest-700' : 'text-ink-900'
    }`;

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-forest-900 text-forest-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-3 px-4 py-2.5 sm:grid-cols-3 sm:px-6 lg:px-8">
          <LanguageSwitcher tone="onDark" className="justify-self-start" />
          <p className="hidden text-center text-[11px] uppercase tracking-[0.2em] sm:block">
            {t('topbar.shipping')}
          </p>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 justify-self-end text-[11px] uppercase tracking-[0.2em] transition-colors hover:text-white"
          >
            <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline" dir="ltr">
              {STORE.phoneDisplay}
            </span>
            <span className="sm:hidden">WhatsApp</span>
          </a>
        </div>
      </div>
      <div
        className={`border-b border-ink-900/10 bg-white transition-shadow ${
          scrolled ? 'shadow-sm' : ''
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t('common.close') : 'Menu'}
            className="p-1 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            <NavLink to="/shop" end className={navLinkClass}>
              {t('nav.shop')}
            </NavLink>
            {NAV_CATEGORIES.map((c) => (
              <NavLink key={c.id} to={`/shop?category=${c.id}`} className={navLinkClass}>
                {t(c.labelKey)}
              </NavLink>
            ))}
            <NavLink to="/custom" className={navLinkClass}>
              {t('nav.custom')}
            </NavLink>
          </nav>

          <div className="flex flex-1 justify-center md:flex-none">
            <Logo />
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t('common.search')}
              className="p-2 text-ink-900 hover:text-forest-700"
            >
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <Link
              to="/wishlist"
              aria-label={`${t('common.wishlist')} (${wishlist.length})`}
              className="relative p-2 text-ink-900 hover:text-forest-700"
            >
              <Heart className="h-5 w-5" strokeWidth={1.5} />
              {wishlist.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-forest-900 text-[9px] text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`${t('common.cart')} (${cartCount})`}
              className="relative p-2 text-ink-900 hover:text-forest-700"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-forest-900 text-[9px] text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-ink-900/10 bg-white md:hidden"
            aria-label="Mobile navigation"
          >
            <ul className="space-y-1 px-4 py-4">
              <li>
                <Link to="/shop" className="block py-2 text-sm uppercase tracking-[0.18em]">
                  {t('nav.shopAll')}
                </Link>
              </li>
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/shop?category=${c.id}`}
                    className="block py-2 text-sm uppercase tracking-[0.18em] hover:text-forest-700"
                  >
                    {t(c.labelKey)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/custom" className="block py-2 text-sm uppercase tracking-[0.18em] hover:text-forest-700">
                  {t('nav.custom')}
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="block py-2 text-sm uppercase tracking-[0.18em]">
                  {t('common.wishlist')}
                </Link>
              </li>
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-900/10 px-4 py-4">
              <LanguageSwitcher tone="onLight" fullLabels />
              <div className="flex items-center gap-4 text-xs text-ink-400">
                <a href={telLink} className="inline-flex items-center gap-1.5 hover:text-forest-700" dir="ltr">
                  <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {STORE.phoneDisplay}
                </a>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-forest-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {t('footer.whatsapp')}
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
