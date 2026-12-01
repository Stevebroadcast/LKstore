/** Server-only Telegram delivery. The bot token never reaches the browser. */

export class TelegramConfigError extends Error {
  constructor(message = 'Telegram environment variables are not configured') {
    super(message);
    this.name = 'TelegramConfigError';
  }
}

export class TelegramDeliveryError extends Error {
  constructor(message = 'Telegram delivery failed') {
    super(message);
    this.name = 'TelegramDeliveryError';
  }
}

const TELEGRAM_TIMEOUT_MS = 10_000;

export async function sendTelegramMessage(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    throw new TelegramConfigError();
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TELEGRAM_TIMEOUT_MS);

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
      signal: controller.signal,
    });

    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      // Telegram did not return JSON; fall through to the error below.
    }

    const ok =
      response.ok &&
      typeof payload === 'object' &&
      payload !== null &&
      (payload as { ok?: unknown }).ok === true;

    if (!ok) {
      const description =
        typeof payload === 'object' &&
        payload !== null &&
        typeof (payload as { description?: unknown }).description === 'string'
          ? (payload as { description: string }).description
          : `HTTP ${response.status}`;
      throw new TelegramDeliveryError(description.slice(0, 200));
    }
  } catch (error) {
    if (error instanceof TelegramDeliveryError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new TelegramDeliveryError('Telegram request timed out');
    }
    throw new TelegramDeliveryError(
      error instanceof Error ? error.message : 'Telegram request failed'
    );
  } finally {
    clearTimeout(timer);
  }
}
