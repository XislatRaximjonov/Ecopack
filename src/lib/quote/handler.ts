import { quoteSchema } from './schema';
import { formatQuoteMessage, type SendResult } from './telegram';

type Deps = {
  send: (text: string) => Promise<SendResult>;
  limiter: (key: string, now: number) => boolean;
  now: () => Date;
};

const json = (data: unknown, status: number) => Response.json(data, { status });

export function createQuoteHandler({ send, limiter, now }: Deps) {
  return async function handle(req: Request): Promise<Response> {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (!limiter(ip, now().getTime())) return json({ error: 'rate' }, 429);

    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      return json({ error: 'invalid', fields: [] }, 400);
    }

    if (raw && typeof raw === 'object' && 'website' in raw && (raw as { website?: unknown }).website) {
      return json({ ok: true }, 200);
    }

    const parsed = quoteSchema.safeParse(raw);
    if (!parsed.success) {
      const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? '')).filter(Boolean))];
      return json({ error: 'invalid', fields }, 400);
    }

    const result = await send(formatQuoteMessage(parsed.data, now()));
    if (!result.ok) {
      console.error('[quote] delivery failed:', result.reason);
      return json({ error: 'delivery' }, 502);
    }
    return json({ ok: true }, 200);
  };
}
