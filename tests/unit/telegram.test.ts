import { describe, it, expect, vi } from 'vitest';
import { formatQuoteMessage, sendToTelegram } from '@/lib/quote/telegram';
import type { Quote } from '@/lib/quote/schema';

const q: Quote = { name: 'Ali', phone: '+998901234567', customerType: 'office', locale: 'ru', volume: '10 000', comment: '<b>x</b>' };
const now = new Date('2026-12-08T10:00:00Z');

describe('formatQuoteMessage', () => {
  it('contains the key fields', () => {
    const m = formatQuoteMessage(q, now);
    expect(m).toContain('Ali');
    expect(m).toContain('+998901234567');
    expect(m).toContain('Ofis');
    expect(m).toContain('RU');
    expect(m).toContain('10 000');
    expect(m).toContain('15:00');
  });
  it('keeps markup characters literally', () => {
    expect(formatQuoteMessage(q, now)).toContain('<b>x</b>');
  });
  it('stays within 4096 characters', () => {
    const long = { ...q, name: 'n'.repeat(100), comment: 'c'.repeat(1000), volume: 'v'.repeat(100) };
    expect(formatQuoteMessage(long, now).length).toBeLessThanOrEqual(4096);
  });
});

describe('sendToTelegram', () => {
  const env = { token: 'TKN', chatId: '-100' };

  it('returns config error without calling fetch when token missing', async () => {
    const f = vi.fn();
    expect(await sendToTelegram('hi', { chatId: '1' }, f)).toEqual({ ok: false, reason: 'config' });
    expect(await sendToTelegram('hi', { token: 't' }, f)).toEqual({ ok: false, reason: 'config' });
    expect(f).not.toHaveBeenCalled();
  });
  it('returns upstream on HTTP 500', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}', { status: 500 }));
    expect(await sendToTelegram('hi', env, f)).toEqual({ ok: false, reason: 'upstream' });
  });
  it('returns upstream when fetch throws', async () => {
    const f = vi.fn().mockRejectedValue(new Error('net'));
    expect(await sendToTelegram('hi', env, f)).toEqual({ ok: false, reason: 'upstream' });
  });
  it('posts to the bot API without parse_mode', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    expect(await sendToTelegram('hi', env, f)).toEqual({ ok: true });
    const [url, init] = f.mock.calls[0];
    expect(url).toBe('https://api.telegram.org/botTKN/sendMessage');
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({ chat_id: '-100', text: 'hi' });
    expect(body).not.toHaveProperty('parse_mode');
  });
});
