import { useLang } from '@/i18n/LanguageContext';
import { LOCALES } from '@/i18n/translations';
import type { Locale } from '@/types';

interface LanguageSwitcherProps {
  tone?: 'onDark' | 'onLight';
  className?: string;
  fullLabels?: boolean;
}

export default function LanguageSwitcher({
  tone = 'onLight',
  className = '',
  fullLabels = false,
}: LanguageSwitcherProps) {
  const { lang, setLang, t } = useLang();

  const base = fullLabels ? 'text-[11px]' : 'text-[11px]';
  const active = tone === 'onDark' ? 'text-white' : 'text-forest-700';
  const idle =
    tone === 'onDark'
      ? 'text-forest-100/60 hover:text-white'
      : 'text-ink-400 hover:text-ink-900';
  const separator = tone === 'onDark' ? 'text-forest-100/30' : 'text-ink-200';

  return (
    <div
      className={`flex items-center gap-1.5 uppercase tracking-[0.2em] ${base} ${className}`}
      role="group"
      aria-label={t('common.language')}
    >
      {LOCALES.map((locale: { code: Locale; short: string; label: string }, i) => (
        <span key={locale.code} className="inline-flex items-center gap-1.5">
          {i > 0 && <span aria-hidden="true" className={separator}>/</span>}
          <button
            type="button"
            onClick={() => setLang(locale.code)}
            aria-pressed={lang === locale.code}
            className={`transition-colors ${lang === locale.code ? active : idle}`}
          >
            {fullLabels ? locale.label : locale.short}
          </button>
        </span>
      ))}
    </div>
  );
}
