import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Locale } from '@/types';
import { translations } from '@/i18n/translations';

const LANG_KEY = 'lkstore-language';
const LANG_DEFAULT_MIGRATION_KEY = 'lkstore-language-ar-default-v1';

interface LanguageContextValue {
  lang: Locale;
  setLang: (lang: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  dir: 'ltr' | 'rtl';
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function isLocale(value: string | null): value is Locale {
  return value === 'en' || value === 'fr' || value === 'ar';
}

function readStoredLang(): Locale {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (localStorage.getItem(LANG_DEFAULT_MIGRATION_KEY) !== 'true') {
      localStorage.setItem(LANG_DEFAULT_MIGRATION_KEY, 'true');
      if (stored === 'en') {
        localStorage.setItem(LANG_KEY, 'ar');
        return 'ar';
      }
    }
    if (isLocale(stored)) return stored;
  } catch {
    // ignore storage errors
  }
  return 'ar';
}

function translate(lang: Locale, key: string, vars?: Record<string, string | number>): string {
  const dict = translations[lang] ?? translations.en;
  const value = dict[key] ?? translations.en[key] ?? key;
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (match: string, name: string) =>
    name in vars ? String(vars[name]) : match
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Locale>(() => readStoredLang());
  const isRTL = lang === 'ar';

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
    const root = document.documentElement;
    root.lang = lang;
    root.dir = isRTL ? 'rtl' : 'ltr';
  }, [lang, isRTL]);

  const setLang = useCallback((next: Locale) => {
    setLangState(next);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ lang, setLang, t, dir: isRTL ? 'rtl' : 'ltr', isRTL }),
    [lang, setLang, t, isRTL]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
}
