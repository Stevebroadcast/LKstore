import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useStore } from '@/store/StoreContext';
import { CURRENCY, formatPrice, tr } from '@/data/products';
import { DELIVERY_FEE } from '../../shared/catalog';
import { GOVERNORATES } from '../../shared/governorates';
import { useLang } from '@/i18n/LanguageContext';
import { cartHasPricing, cartTotal } from '@/components/CartDrawer';

interface FormState {
  name: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  notes: string;
  // Honeypot: kept empty by real customers.
  company: string;
}

const initialForm: FormState = {
  name: '',
  phone: '',
  governorate: '',
  city: '',
  address: '',
  notes: '',
  company: '',
};

const inputClass =
  'h-12 w-full border border-ink-900/15 bg-white px-4 text-sm focus:border-forest-700 focus:outline-none';

interface OrderSuccess {
  ok: true;
  reference: string;
  total: number | null;
  duplicate?: boolean;
}

interface OrderFailure {
  ok: false;
  error: string;
  field?: string;
}

type OrderResponse = OrderSuccess | OrderFailure;

function errorKey(code: string): string {
  switch (code) {
    case 'invalid_name':
      return 'checkout.errors.name';
    case 'invalid_phone':
      return 'checkout.errors.phone';
    case 'invalid_governorate':
      return 'checkout.errors.governorate';
    case 'invalid_city':
      return 'checkout.errors.city';
    case 'invalid_address':
      return 'checkout.errors.address';
    case 'invalid_items':
    case 'unknown_product':
    case 'invalid_quantity':
    case 'too_many_items':
      return 'checkout.errors.items';
    case 'rate_limited':
      return 'checkout.errors.rate';
    case 'telegram_failed':
      return 'checkout.errors.telegram';
    case 'server_misconfigured':
      return 'checkout.errors.config';
    case 'spam':
      return 'checkout.errors.spam';
    case 'network_error':
      return 'checkout.errors.network';
    default:
      return 'checkout.errors.generic';
  }
}

function createIdempotencyKey(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fall through to the timestamp key below.
  }
  return `lk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function Checkout() {
  const { cartItems, clearCart } = useStore();
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialForm);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorCode, setErrorCode] = useState('');
  const [reference, setReference] = useState<string | null>(null);
  const [submittedTotal, setSubmittedTotal] = useState<number | null>(null);

  const submittingRef = useRef(false);
  const startedAtRef = useRef(Date.now());
  const idempotencyKeyRef = useRef(createIdempotencyKey());

  const hasPricing = cartHasPricing(cartItems);
  const total = cartTotal(cartItems);
  const grandTotal = hasPricing ? total + DELIVERY_FEE : null;

  const set =
    (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || cartItems.length === 0) return;
    submittingRef.current = true;
    setStatus('loading');
    setErrorCode('');

    try {
      const response = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: form.name.trim(),
            phone: form.phone.trim(),
            governorate: form.governorate,
            city: form.city.trim(),
            address: form.address.trim(),
            notes: form.notes.trim(),
          },
          items: cartItems.map(({ product, quantity }) => ({
            id: product.id,
            quantity,
          })),
          paymentMethod: 'cod',
          company: form.company,
          startedAt: startedAtRef.current,
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });

      const data = (await response.json().catch(() => null)) as OrderResponse | null;

      if (!response.ok || !data || data.ok !== true) {
        setStatus('error');
        setErrorCode(data && data.ok === false ? data.error : 'server_error');
        return;
      }

      setReference(data.reference);
      setSubmittedTotal(typeof data.total === 'number' ? data.total : null);
      // The cart is cleared only after Telegram confirmed the order.
      clearCart();
      setStatus('idle');
    } catch {
      setStatus('error');
      setErrorCode('network_error');
    } finally {
      submittingRef.current = false;
    }
  };

  // Confirmation view
  if (reference) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <CheckCircle2 className="mx-auto h-12 w-12 text-forest-700" strokeWidth={1.25} />
        <h1 className="mt-6 font-serif text-3xl sm:text-4xl">{t('checkout.received')}</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-400">
          {t('checkout.thanks', { ref: reference })}
        </p>
        {submittedTotal !== null ? (
          <p className="mt-2 text-sm text-ink-400">
            {t('checkout.total')}: {formatPrice(submittedTotal, CURRENCY, lang)}
          </p>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-ink-400">{t('checkout.totalNote')}</p>
        )}
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-10 border border-ink-900 px-8 py-4 text-xs uppercase tracking-[0.2em] hover:bg-ink-900 hover:text-white"
        >
          {t('checkout.continue')}
        </button>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-serif text-3xl">{t('checkout.emptyTitle')}</h1>
        <p className="mt-4 text-sm text-ink-400">{t('checkout.emptyBody')}</p>
        <Link
          to="/shop"
          className="mt-8 inline-block border border-ink-900 px-8 py-4 text-xs uppercase tracking-[0.2em] hover:bg-ink-900 hover:text-white"
        >
          {t('checkout.browse')}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.3em] text-forest-700">{t('checkout.eyebrow')}</p>
        <h1 className="mt-3 font-serif text-4xl text-ink-900 sm:text-5xl">{t('checkout.title')}</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-400">{t('checkout.intro')}</p>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-5 lg:gap-16">
        <form onSubmit={submit} className="relative lg:col-span-3">
          <h2 className="font-serif text-xl">{t('checkout.contact')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="co-name" className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-ink-400">
                {t('checkout.fullName')} *
              </label>
              <input
                id="co-name"
                required
                value={form.name}
                onChange={set('name')}
                className={inputClass}
                autoComplete="name"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="co-phone" className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-ink-400">
                {t('checkout.phone')} *
              </label>
              <input
                id="co-phone"
                type="tel"
                inputMode="tel"
                required
                value={form.phone}
                onChange={set('phone')}
                className={inputClass}
                autoComplete="tel"
                placeholder="+216 00 000 000"
                dir="ltr"
              />
            </div>
          </div>

          <h2 className="mt-10 font-serif text-xl">{t('checkout.shippingAddress')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="co-gov" className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-ink-400">
                {t('checkout.governorate')} *
              </label>
              <select
                id="co-gov"
                required
                value={form.governorate}
                onChange={set('governorate')}
                className={inputClass}
                autoComplete="address-level1"
              >
                <option value="" disabled>
                  {t('checkout.selectGovernorate')}
                </option>
                {GOVERNORATES.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g[lang]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="co-city" className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-ink-400">
                {t('checkout.city')} *
              </label>
              <input
                id="co-city"
                required
                value={form.city}
                onChange={set('city')}
                className={inputClass}
                autoComplete="address-level2"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="co-address" className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-ink-400">
                {t('checkout.address')} *
              </label>
              <textarea
                id="co-address"
                required
                rows={3}
                value={form.address}
                onChange={set('address')}
                className="w-full border border-ink-900/15 bg-white px-4 py-3 text-sm focus:border-forest-700 focus:outline-none"
                autoComplete="street-address"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="co-notes" className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-ink-400">
                {t('checkout.notes')}
              </label>
              <textarea
                id="co-notes"
                rows={3}
                value={form.notes}
                onChange={set('notes')}
                className="w-full border border-ink-900/15 bg-white px-4 py-3 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 border border-ink-900/10 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.15em] text-ink-400">{t('checkout.payment')}</p>
            <p className="mt-1 text-sm">{t('checkout.cod')}</p>
          </div>

          {/* Honeypot: hidden from customers and screen readers without
              creating horizontal overflow in RTL layouts. */}
          <div aria-hidden="true" className="sr-only">
            <label htmlFor="co-company">Company</label>
            <input
              id="co-company"
              tabIndex={-1}
              autoComplete="off"
              value={form.company}
              onChange={set('company')}
            />
          </div>

          {status === 'error' && (
            <p role="alert" className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {t(errorKey(errorCode))}
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="mt-8 flex w-full items-center justify-center gap-2 bg-forest-900 py-4 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-forest-700 disabled:opacity-60"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> {t('checkout.submitting')}
              </>
            ) : (
              t('checkout.placeOrder')
            )}
          </button>
        </form>

        {/* Order summary */}
        <aside className="lg:col-span-2">
          <div className="border border-ink-900/10 p-6 lg:sticky lg:top-32">
            <h2 className="font-serif text-xl">{t('checkout.summary')}</h2>
            <ul className="mt-6 divide-y divide-ink-900/10">
              {cartItems.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-start justify-between gap-4 py-4 text-sm">
                  <div>
                    <p className="font-medium">{tr(product.name, lang)}</p>
                    <p className="mt-1 text-xs text-ink-400">
                      {t('checkout.qty')} {quantity}
                    </p>
                  </div>
                  <span>
                    {formatPrice(
                      product.price === null ? null : product.price * quantity,
                      product.currency,
                      lang
                    )}
                  </span>
                </li>
              ))}
            </ul>
            {hasPricing ? (
              <dl className="mt-4 space-y-2 border-t border-ink-900/10 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt>{t('checkout.subtotal')}</dt>
                  <dd>{formatPrice(total, CURRENCY, lang)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>{t('checkout.delivery')}</dt>
                  <dd>{DELIVERY_FEE === 0 ? t('checkout.free') : formatPrice(DELIVERY_FEE, CURRENCY, lang)}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-ink-900/10 pt-2 font-medium">
                  <dt>{t('checkout.total')}</dt>
                  <dd>{formatPrice(grandTotal, CURRENCY, lang)}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 border-t border-ink-900/10 pt-4 text-xs leading-relaxed text-ink-400">
                {t('checkout.totalNote')}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
