import { describe, it, expect, vi } from 'vitest';
import { createQuoteHandler } from '@/lib/quote/handler';
import { createRateLimiter } from '@/lib/quote/rateLimit';

const body = { name: 'Ali', phone: '+998901234567', customerType: 'restaurant', locale: 'uz' };

function req(data: unknown, ip = '1.1.1.1') {
  return new Request('http://x/api/quote', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `${ip}, 10.0.0.1` },
    body: typeof data === 'string' ? data : JSON.stringify(data),
  });
}

function make(send = vi.fn().mockResolvedValue({ ok: true })) {
  const handler = createQuoteHandler({ send, limiter: createRateLimiter({ max: 5, windowMs: 60_000 }), now: () => new Date() });
  return { handler, send };
}

describe('POST /api/quote', () => {
  it('200 on valid body', async () => {
    const { handler, send } = make();
    const r = await handler(req(body));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expect(send).toHaveBeenCalledOnce();
  });
  it('400 with phone field on bad phone', async () => {
    const { handler } = make();
    const r = await handler(req({ ...body, phone: '12' }));
    expect(r.status).toBe(400);
    const j = await r.json();
    expect(j.error).toBe('invalid');
    expect(j.fields).toContain('phone');
  });
  it('400 on non-JSON body', async () => {
    const { handler } = make();
    expect((await handler(req('not json'))).status).toBe(400);
  });
  it('honeypot: 200 but nothing is sent', async () => {
    const { handler, send } = make();
    const r = await handler(req({ ...body, website: 'http://spam' }));
    expect(r.status).toBe(200);
    expect(send).not.toHaveBeenCalled();
  });
  it('429 on the 6th request from one IP within a minute', async () => {
    const { handler } = make();
    for (let i = 0; i < 5; i++) expect((await handler(req(body))).status).toBe(200);
    expect((await handler(req(body))).status).toBe(429);
    expect((await handler(req(body, '2.2.2.2'))).status).toBe(200);
  });
  it('502 when delivery fails', async () => {
    const { handler } = make(vi.fn().mockResolvedValue({ ok: false, reason: 'upstream' }));
    const r = await handler(req(body));
    expect(r.status).toBe(502);
    expect(await r.json()).toEqual({ error: 'delivery' });
  });
});

describe('createRateLimiter', () => {
  it('allows again after the window passes', () => {
    const allow = createRateLimiter({ max: 1, windowMs: 1000 });
    expect(allow('a', 0)).toBe(true);
    expect(allow('a', 500)).toBe(false);
    expect(allow('a', 1001)).toBe(true);
  });
});
