import { useRef, useState } from 'react';
import { Check, Loader2, Sparkles } from 'lucide-react';
import { CATEGORIES } from '@/data/products';
import { useLang } from '@/i18n/LanguageContext';
import {
  CUSTOM_CHARMS,
  CUSTOM_COLORS,
  CUSTOM_SIZES,
  MAX_ENGRAVING_LENGTH,
  type CustomCharm,
  type CustomColor,
  type CustomSize,
  type CustomStyle,
} from '../../shared/custom';

const COLOR_HEX: Record<CustomColor, string> = {
  sand: '#D8C3A5',
  sage: '#9CAF88',
  ivory: '#F1E9DC',
  noir: '#2A2A2A',
  terracotta: '#B86B4B',
  olive: '#6B7A4A',
  sky: '#A9C6D9',
  blush: '#D9A7A0',
};

const COLORS = CUSTOM_COLORS.map((key) => ({ key, hex: COLOR_HEX[key] }));
const SIZES = CUSTOM_SIZES;
const CHARMS = CUSTOM_CHARMS;

type RequestStatus = 'idle' | 'sending' | 'sent' | 'error';

export default function Custom() {
  const { t } = useLang();
  const [style, setStyle] = useState<CustomStyle>('beaded');
  const [color, setColor] = useState<CustomColor>('sand');
  const [size, setSize] = useState<CustomSize>('m');
  const [charm, setCharm] = useState<CustomCharm>('none');
  const [engraving, setEngraving] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState<RequestStatus>('idle');
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');

  const submittingRef = useRef(false);
  const startedAtRef = useRef(Date.now());

  const selectedColor = COLORS.find((c) => c.key === color) ?? COLORS[0];
  const styleLabel = t(CATEGORIES.find((c) => c.id === style)?.labelKey ?? 'category.beaded');

  const optionClass = (active: boolean) =>
    `border px-4 py-3 text-start text-xs uppercase tracking-[0.15em] transition-colors ${
      active
        ? 'border-forest-900 bg-forest-900 text-white'
        : 'border-ink-900/15 text-ink-900 hover:border-forest-700 hover:text-forest-700'
    }`;

  const errorMessage = (code?: string) => {
    switch (code) {
      case 'invalid_name':
        return t('checkout.errors.name');
      case 'invalid_phone':
        return t('checkout.errors.phone');
      case 'rate_limited':
        return t('checkout.errors.rate');
      case 'telegram_failed':
        return t('checkout.errors.telegram');
      case 'server_misconfigured':
        return t('checkout.errors.config');
      case 'spam':
        return t('checkout.errors.spam');
      default:
        return t('custom.requestError');
    }
  };

  const resetRequest = () => {
    setName('');
    setPhone('');
    setNotes('');
    setCompany('');
    setStatus('idle');
    setError('');
    setReference('');
    startedAtRef.current = Date.now();
  };

  const submitRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current) return;

    if (name.trim().length < 2 || phone.trim().length === 0) {
      setStatus('error');
      setError(t('custom.requestMissing'));
      return;
    }

    submittingRef.current = true;
    setStatus('sending');
    setError('');

    const idempotencyKey =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    try {
      const response = await fetch('/api/custom-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          style,
          color,
          size,
          charm,
          engraving,
          notes,
          company,
          startedAt: startedAtRef.current,
          idempotencyKey,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; reference?: string }
        | null;

      if (!response.ok || !payload?.ok) {
        setStatus('error');
        setError(errorMessage(payload?.error));
        return;
      }

      setReference(payload.reference ?? '');
      setStatus('sent');
    } catch {
      setStatus('error');
      setError(t('custom.requestError'));
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <header className="max-w-3xl">
          <p className="text-xs uppercase tracking-[0.3em] text-forest-700">{t('custom.eyebrow')}</p>
          <h1 className="mt-3 font-serif text-4xl text-ink-900 sm:text-5xl">{t('custom.title')}</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-400">{t('custom.intro')}</p>
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-5 lg:gap-16">
          {/* Configurator */}
          <div className="lg:col-span-3">
            {/* Style */}
            <section className="border-t border-ink-900/10 pt-8 first:border-t-0 first:pt-0">
              <h2 className="font-serif text-xl text-ink-900">{t('custom.stepStyle')}</h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2" role="group" aria-label={t('custom.stepStyle')}>
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setStyle(c.id)}
                    aria-pressed={style === c.id}
                    className={optionClass(style === c.id)}
                  >
                    {t(c.labelKey)}
                  </button>
                ))}
              </div>
            </section>

            {/* Colour */}
            <section className="mt-10 border-t border-ink-900/10 pt-8">
              <h2 className="font-serif text-xl text-ink-900">{t('custom.stepColor')}</h2>
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t('custom.stepColor')}>
                {COLORS.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setColor(c.key)}
                    aria-pressed={color === c.key}
                    className={`flex items-center gap-2 border p-2 pe-3 text-xs transition-colors ${
                      color === c.key
                        ? 'border-forest-900 text-ink-900 ring-1 ring-forest-900'
                        : 'border-ink-900/15 text-ink-400 hover:border-forest-700 hover:text-ink-900'
                    }`}
                  >
                    <span
                      className="h-5 w-5 border border-ink-900/10"
                      style={{ backgroundColor: c.hex }}
                      aria-hidden="true"
                    />
                    {t(`custom.color.${c.key}`)}
                  </button>
                ))}
              </div>
            </section>

            {/* Size */}
            <section className="mt-10 border-t border-ink-900/10 pt-8">
              <h2 className="font-serif text-xl text-ink-900">{t('custom.stepSize')}</h2>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label={t('custom.stepSize')}>
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    aria-pressed={size === s}
                    className={optionClass(size === s)}
                  >
                    {t(`custom.size.${s}`)}
                  </button>
                ))}
              </div>
            </section>

            {/* Charm & engraving */}
            <section className="mt-10 border-t border-ink-900/10 pt-8">
              <h2 className="font-serif text-xl text-ink-900">{t('custom.stepCharm')}</h2>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label={t('custom.stepCharm')}>
                {CHARMS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCharm(c)}
                    aria-pressed={charm === c}
                    className={optionClass(charm === c)}
                  >
                    {t(`custom.charm.${c}`)}
                  </button>
                ))}
              </div>
              <div className="mt-6">
                <label htmlFor="custom-engraving" className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-ink-400">
                  {t('custom.engraving')}
                </label>
                <input
                  id="custom-engraving"
                  type="text"
                  maxLength={MAX_ENGRAVING_LENGTH}
                  value={engraving}
                  onChange={(e) => setEngraving(e.target.value)}
                  placeholder={t('custom.engravingPlaceholder')}
                  className="h-12 w-full max-w-sm border border-ink-900/15 bg-white px-4 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>
            </section>
          </div>

          {/* Live summary */}
          <aside className="lg:col-span-2">
            <div className="border border-ink-900/10 p-6">
              <h2 className="font-serif text-xl text-ink-900">{t('custom.preview')}</h2>

              <div className="mt-6 flex aspect-square items-center justify-center bg-forest-50">
                <div className="relative flex h-36 w-36 items-center justify-center">
                  <span
                    className="absolute inset-0 rounded-full border-[12px]"
                    style={{ borderColor: selectedColor.hex }}
                    aria-hidden="true"
                  />
                  {charm !== 'none' && (
                    <span
                      className="absolute -bottom-3 flex h-8 w-8 items-center justify-center rounded-full border border-ink-900/10 bg-white text-forest-700"
                      aria-hidden="true"
                    >
                      <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                  )}
                </div>
              </div>

              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-400">{t('custom.previewStyle')}</dt>
                  <dd className="text-end">{styleLabel}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-400">{t('custom.previewColor')}</dt>
                  <dd className="flex items-center gap-2 text-end">
                    <span
                      className="h-3 w-3 border border-ink-900/10"
                      style={{ backgroundColor: selectedColor.hex }}
                      aria-hidden="true"
                    />
                    {t(`custom.color.${color}`)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-400">{t('custom.previewSize')}</dt>
                  <dd className="text-end">{t(`custom.size.${size}`)}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-400">{t('custom.previewCharm')}</dt>
                  <dd className="text-end">{t(`custom.charm.${charm}`)}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-400">{t('custom.previewEngraving')}</dt>
                  <dd className="text-end">{engraving.trim() || t('custom.previewNone')}</dd>
                </div>
              </dl>

              <div className="mt-6 flex items-center gap-2 border-t border-ink-900/10 pt-4 text-xs uppercase tracking-[0.15em] text-ink-400">
                <Check className="h-4 w-4 text-forest-700" strokeWidth={1.75} />
                {t('custom.priceNote')}
              </div>

              {status === 'sent' ? (
                <div className="mt-5 border-t border-ink-900/10 pt-5" role="status" aria-live="polite">
                  <p className="flex items-center gap-2 font-serif text-lg text-ink-900">
                    <Check className="h-5 w-5 text-forest-700" strokeWidth={1.75} />
                    {t('custom.requestSentTitle')}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-400">
                    {t('custom.requestSentBody')}
                  </p>
                  {reference && (
                    <p className="mt-3 text-xs uppercase tracking-[0.15em] text-forest-700">
                      {t('custom.requestRef', { ref: reference })}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={resetRequest}
                    className="mt-5 w-full border border-forest-900 px-6 py-3 text-xs uppercase tracking-[0.2em] text-forest-900 transition-colors hover:bg-forest-900 hover:text-white"
                  >
                    {t('custom.requestAnother')}
                  </button>
                </div>
              ) : (
                <form onSubmit={submitRequest} className="mt-5 border-t border-ink-900/10 pt-5" noValidate>
                  <h3 className="font-serif text-xl text-ink-900">{t('custom.requestTitle')}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-400">{t('custom.requestBody')}</p>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label
                        htmlFor="custom-name"
                        className="mb-1 block text-xs uppercase tracking-[0.15em] text-ink-400"
                      >
                        {t('checkout.fullName')} *
                      </label>
                      <input
                        id="custom-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (status === 'error') setStatus('idle');
                        }}
                        autoComplete="name"
                        className="h-12 w-full border border-ink-900/15 bg-white px-4 text-sm focus:border-forest-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="custom-phone"
                        className="mb-1 block text-xs uppercase tracking-[0.15em] text-ink-400"
                      >
                        {t('checkout.phone')} *
                      </label>
                      <input
                        id="custom-phone"
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (status === 'error') setStatus('idle');
                        }}
                        autoComplete="tel"
                        placeholder="+216 00 000 000"
                        dir="ltr"
                        className="h-12 w-full border border-ink-900/15 bg-white px-4 text-sm focus:border-forest-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="custom-notes"
                        className="mb-1 block text-xs uppercase tracking-[0.15em] text-ink-400"
                      >
                        {t('custom.requestNotes')}
                      </label>
                      <textarea
                        id="custom-notes"
                        rows={2}
                        maxLength={500}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full border border-ink-900/15 bg-white px-4 py-3 text-sm focus:border-forest-700 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Honeypot: hidden from customers without creating RTL overflow. */}
                  <div aria-hidden="true" className="sr-only">
                    <label htmlFor="custom-company">Company</label>
                    <input
                      id="custom-company"
                      tabIndex={-1}
                      autoComplete="off"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                    />
                  </div>

                  {status === 'error' && error && (
                    <p role="alert" className="mt-3 text-sm text-red-600">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="mt-4 flex w-full items-center justify-center gap-2 bg-forest-900 px-6 py-3.5 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-forest-700 disabled:opacity-60"
                  >
                    {status === 'sending' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> {t('custom.requestSending')}
                      </>
                    ) : (
                      t('custom.requestSubmit')
                    )}
                  </button>
                  <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-400">
                    {t('custom.note')}
                  </p>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Handmade story */}
      <section className="bg-forest-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-forest-700">{t('home.custom.eyebrow')}</p>
            <h2 className="mt-3 font-serif text-3xl text-ink-900 sm:text-4xl">{t('custom.handmadeTitle')}</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-400">{t('custom.handmadeBody')}</p>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {[
              { n: '01', title: t('custom.how1.title'), body: t('custom.how1.body') },
              { n: '02', title: t('custom.how2.title'), body: t('custom.how2.body') },
              { n: '03', title: t('custom.how3.title'), body: t('custom.how3.body') },
            ].map((step) => (
              <div key={step.n} className="border-t border-ink-900/15 pt-5">
                <span className="text-xs uppercase tracking-[0.2em] text-forest-700">{step.n}</span>
                <h3 className="mt-3 font-serif text-xl text-ink-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-400">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
