import { createQuoteHandler } from '@/lib/quote/handler';
import { createRateLimiter } from '@/lib/quote/rateLimit';
import { sendToTelegram } from '@/lib/quote/telegram';

export const runtime = 'nodejs';

const handler = createQuoteHandler({
  send: (text) =>
    sendToTelegram(text, { token: process.env.TELEGRAM_BOT_TOKEN, chatId: process.env.TELEGRAM_CHAT_ID }),
  limiter: createRateLimiter({ max: 5, windowMs: 60_000 }),
  now: () => new Date(),
});

export async function POST(req: Request) {
  return handler(req);
}
