import { Link } from 'react-router-dom';
import { Facebook, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import Logo from '@/components/Logo';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useLang } from '@/i18n/LanguageContext';
import { CATEGORIES } from '@/data/products';
import { STORE, telLink, whatsappLink } from '@/config';

export default function Footer() {
  const { t } = useLang();

  return (
    <footer className="bg-ink-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-4">
          <div>
            <div className="[&_span]:text-white [&_svg]:text-white">
              <Logo />
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-300">{t('footer.brand')}</p>
            <div className="mt-6 flex gap-3">
              <a
                href={STORE.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label={t('footer.socialInstagram')}
                className="p-1 text-ink-300 transition-colors hover:text-white"
              >
                <Instagram className="h-5 w-5" strokeWidth={1.5} />
              </a>
              <a
                href={STORE.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label={t('footer.socialFacebook')}
                className="p-1 text-ink-300 transition-colors hover:text-white"
              >
                <Facebook className="h-5 w-5" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-ink-300">{t('footer.shopHeading')}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/shop" className="text-ink-100 hover:text-white">
                  {t('footer.allBracelets')}
                </Link>
              </li>
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <Link to={`/shop?category=${c.id}`} className="text-ink-100 hover:text-white">
                    {t(c.labelKey)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/custom" className="text-ink-100 hover:text-white">
                  {t('footer.custom')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-ink-300">{t('footer.infoHeading')}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-100">
              <li>
                <Link to="/shop" className="hover:text-white">
                  {t('nav.newArrivals')}
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-white">
                  {t('common.wishlist')}
                </Link>
              </li>
              <li>
                <Link to="/custom" className="hover:text-white">
                  {t('footer.custom')}
                </Link>
              </li>
              <li className="text-ink-400">{t('footer.shipping')}</li>
              <li className="text-ink-400">{t('footer.returns')}</li>
              <li className="text-ink-400">{t('footer.care')}</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-ink-300">{t('footer.contactHeading')}</h3>
            <ul className="mt-4 space-y-3 text-sm text-ink-100">
              <li>
                <a href={telLink} className="flex items-center gap-2.5 hover:text-white" dir="ltr">
                  <Phone className="h-4 w-4" strokeWidth={1.5} /> {STORE.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.5} /> {t('footer.whatsapp')}
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-ink-400">
                <MapPin className="h-4 w-4" strokeWidth={1.5} /> {t('footer.location')}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-ink-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} LKstore. {t('footer.rights')}
          </p>
          <p>{t('footer.legal')}</p>
          <LanguageSwitcher tone="onDark" />
        </div>
      </div>
    </footer>
  );
}
