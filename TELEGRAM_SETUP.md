# Telegram order notifications — LKstore

Every checkout submission is validated on the server, priced from a trusted
catalog, and sent to your Telegram bot. The cart is cleared **only after
Telegram confirms delivery**. Custom-bracelet design requests use the same
Telegram pipeline. No database, no Supabase, no paid service.

---

## 1. How it works

```
Customer fills checkout
        │
        ▼
POST /api/order  (Vercel Serverless Function)
        │
        ├─ POST only + JSON only + same-origin check
        ├─ honeypot, minimum fill time, in-memory rate limit
        ├─ validates name, phone, governorate, city, address, notes
        ├─ validates product IDs + quantities (1–10, max 20 lines)
        ├─ recalculates every price from shared/catalog.ts
        ├─ formats the order
        └─ Telegram sendMessage
                  │
                  ├─ ok: true  → 200 { ok, reference, total } → cart cleared
                  └─ failure   → 4xx/5xx → cart kept, error shown

Custom bracelet page
        │
        ▼
POST /api/custom-request
        ├─ same checks + validates style/colour/size/charm/engraving
        └─ Telegram sendMessage → 200 only after confirmation
```

Prices sent by the browser are **never** used. The API only accepts product
IDs and quantities.

---

## 2. Files added or changed

| File | Purpose |
|---|---|
| `api/order.ts` | `POST /api/order` — the order endpoint |
| `api/custom-request.ts` | `POST /api/custom-request` — custom design requests |
| `api/_lib/telegram.ts` | Telegram `sendMessage`, token stays server-side |
| `api/_lib/validation.ts` | Field, governorate, phone and cart validation |
| `api/_lib/custom.ts` | Custom design validation + Telegram formatting |
| `api/_lib/format.ts` | Telegram message formatting |
| `api/_lib/rateLimit.ts` | Best-effort rate limit + idempotency (in memory) |
| `api/_lib/reference.ts` | Order reference generation (`LKXXXXXX`-style) |
| `api/_lib/http.ts` | Small request/response helpers |
| `shared/catalog.ts` | **Trusted product names and prices** + delivery fee |
| `shared/custom.ts` | Trusted custom-bracelet options and labels |
| `shared/governorates.ts` | 24 governorates with EN/FR/AR labels |
| `src/pages/Checkout.tsx` | New checkout form wired to `/api/order` |
| `src/pages/Custom.tsx` | Configurator wired to `/api/custom-request` |
| `src/data/products.ts` | Reads prices from `shared/catalog.ts` |
| `src/i18n/translations.ts` | Checkout and custom labels in EN/FR/AR |
| `vite.config.ts` | Dev-only bridge so `npm run dev` serves `/api/*` |
| `vercel.json` | SPA routing + function duration |
| `tsconfig.api.json` | Type-checking for the API |
| `scripts/test-order.ts` | Sends a real test order to Telegram |
| `.env.example` | Variable names only |
| `.env.local` | Your local secrets (gitignored) |

Removed: `src/lib/supabase.ts`, the `supabase/` folder, the
`@supabase/supabase-js` dependency, the newsletter signup (`/api/subscribe`)
and the WhatsApp ordering buttons.

---

## 3. Telegram credentials

`.env.local` already contains:

```
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=7286416221
```

Important details:

- The bot is **@lkstore_orders_bot** (“LKstore Orders”).
- `9200875082` (the number before the `:` in the token) is the **bot's own ID**.
  It cannot receive messages. The real chat ID is `7286416221`, taken from the
  `getUpdates` response after a message was sent to the bot.
- To find a chat ID again: send a message to the bot, then open
  `https://api.telegram.org/bot<TOKEN>/getUpdates` and read `message.chat.id`.

### Rotate the token

The token was shared in plain text in the chat, so treat it as compromised:

1. Open **@BotFather** → `/mybots` → select your bot → **API Token** →
   **Revoke current token**.
2. Put the new token in `.env.local` (locally) and in Vercel (step 5).
3. No code changes are needed.

Never commit `.env.local`. It is already listed in `.gitignore`.

---

## 4. Local testing

```bash
npm install
npm run dev          # http://127.0.0.1:5173 — frontend + /api functions
```

Then either:

- Open the store, add a bracelet, go to `/checkout`, fill the form and submit.
- Or open `/custom`, choose a design, fill in your name and phone, and send it.
- Or run the automated test, which sends a real Telegram message:

```bash
npm run test:order
```

Expected output:

```json
{
  "status": 200,
  "body": { "ok": true, "reference": "LKXXXXXX", "total": null }
}
Telegram confirmed the order. Check the bot chat.
```

`total: null` is expected while prices are “on request”. Once prices are set in
`shared/catalog.ts`, the total becomes a number automatically.

The custom page sends a different message (`🟢 NEW CUSTOM BRACELET — LKSTORE`)
with the selected style, colour, size, charm and engraving. It is confirmed the
same way: the success panel appears only after Telegram accepts the message.

Other useful commands:

```bash
npm run typecheck    # frontend + API
npm run lint
npm run build
```

---

## 5. Deploy to Vercel

1. Push the project to GitHub/GitLab, or run `npx vercel` from this folder.
2. In **Vercel → Project → Settings → Environment Variables**, add both
   variables for **Production**, **Preview** and **Development**:

   | Name | Value |
   |---|---|
   | `TELEGRAM_BOT_TOKEN` | your bot token |
   | `TELEGRAM_CHAT_ID` | `7286416221` |

3. Vercel detects Vite automatically:
   - Build command: `npm run build`
   - Output directory: `dist`
   - `api/` is deployed as Serverless Functions automatically.
4. `vercel.json` rewrites all non-API routes to `index.html`, so `/shop`,
   `/checkout`, `/custom` and `/product/...` work on refresh.
5. Deploy, then place one real order on the production URL and confirm the
   message arrives in Telegram.

The variables are read only in `api/` and are **not** prefixed with `VITE_`, so
Vite never exposes them to the browser.

---

## 6. Prices and delivery

Everything is in `shared/catalog.ts`:

```ts
export const DELIVERY_FEE = 0; // 0 = free delivery

export const CATALOG = {
  'lk-bd-001': { id: 'lk-bd-001', name: 'Amber Bead Bracelet', price: null },
  // ...
};
```

- `price: null` → the site shows “Price on request” and the Telegram message
  shows `Price on request` / `TOTAL: Price on request`.
- Set a number (TND) → the storefront, checkout totals and Telegram message all
  use it. For example `price: 55`.
- Set `DELIVERY_FEE = 8` to charge 8 TND delivery. Remember to update the
  “free delivery” copy in the three languages if you do.

Because the storefront and the API import the same file, they cannot disagree.

---

## 7. Security and limits

- Bot token and chat ID live only in environment variables.
- POST-only, JSON-only, same-origin check.
- Name, phone, governorate, city, address and notes are validated and length-limited.
- Custom requests validate the style, colour, size and charm against
  `shared/custom.ts`; engraving is limited to 16 characters.
- Product IDs must exist in `shared/catalog.ts`; quantities are integers 1–10;
  at most 20 lines; duplicate IDs are merged before the quantity check.
- Client prices/totals are ignored entirely.
- Honeypot field, minimum form-fill time, per-IP rate limit (6 requests / 10 min)
  and a client idempotency key.
- No database means:
  - order references are **not persisted** (they exist in Telegram and on the
    success screen only);
  - rate limits and duplicate protection are **per server instance** and reset
    on a cold start — effective against double clicks and casual spam, not a
    determined distributed attack.

---

## 8. Error codes returned by the API

| Status | `error` | Meaning |
|---|---|---|
| 400 | `invalid_name` | Missing/short/invalid name |
| 400 | `invalid_phone` | Not a valid Tunisian number |
| 400 | `invalid_governorate` | Not one of the 24 governorates |
| 400 | `invalid_city` | Missing/invalid city |
| 400 | `invalid_address` | Address shorter than 5 characters |
| 400 | `invalid_items` / `unknown_product` / `invalid_quantity` | Cart problem |
| 400 | `invalid_style` / `invalid_color` / `invalid_size` / `invalid_charm` | Custom design option problem |
| 400 | `invalid_engraving` | Engraving over 16 characters or invalid |
| 400 | `spam` | Honeypot filled or form submitted too fast |
| 405 | `method_not_allowed` | Not a POST |
| 413 | `payload_too_large` | Request body too large |
| 415 | `unsupported_media_type` | Not `application/json` |
| 429 | `rate_limited` | Too many attempts from one IP |
| 500 | `server_misconfigured` | Missing env variables |
| 502 | `telegram_failed` | Telegram rejected the message |

The checkout and custom page translate these into EN/FR/AR messages and keep
the customer's input intact when delivery fails.
