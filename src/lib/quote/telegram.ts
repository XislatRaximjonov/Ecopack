import type { CustomerType, Quote } from './schema';

const TYPE_LABEL: Record<CustomerType, string> = {
  restaurant: 'Restoran',
  office: 'Ofis',
  wholesale: 'Ulgurji',
  other: 'Boshqa',
};

const MAX = 4096;

function tashkentTime(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(d).replace(',', '');
}

/** Plain text (sent without parse_mode), so user input needs no escaping. */
export function formatQuoteMessage(q: Quote, now: Date): string {
  const lines = [
    "Yangi so'rov — EcoPack sayti",
    `Ism: ${q.name}`,
    `Telefon: ${q.phone}`,
    `Turi: ${TYPE_LABEL[q.customerType]}`,
    q.volume ? `Hajm: ${q.volume}` : null,
    q.comment ? `Izoh: ${q.comment}` : null,
    `Til: ${q.locale.toUpperCase()}`,
    `Vaqt: ${tashkentTime(now)} (Toshkent)`,
  ].filter(Boolean);
  const text = lines.join('\n');
  return text.length <= MAX ? text : `${text.slice(0, MAX - 1)}…`;
}

export type SendResult = { ok: true } | { ok: false; reason: 'config' | 'upstream' };

export async function sendToTelegram(
  text: string,
  env: { token?: string; chatId?: string },
  fetchImpl: typeof fetch = fetch,
): Promise<SendResult> {
  if (!env.token || !env.chatId) return { ok: false, reason: 'config' };
  try {
    const res = await fetchImpl(`https://api.telegram.org/bot${env.token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: env.chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? { ok: true } : { ok: false, reason: 'upstream' };
  } catch {
    return { ok: false, reason: 'upstream' };
  }
}
