import { describe, it, expect } from 'vitest';
import { normalizeUzPhone, quoteSchema } from '@/lib/quote/schema';

describe('normalizeUzPhone', () => {
  it.each(['+998 90 123-45-67', '901234567', '998901234567', '+998901234567', '(90) 123 45 67'])('%s → +998901234567', (raw) => {
    expect(normalizeUzPhone(raw)).toBe('+998901234567');
  });
  it.each(['12345', '+7 900 000 00 00', '', 'abc', '9989012345678'])('%s → null', (raw) => {
    expect(normalizeUzPhone(raw)).toBeNull();
  });
});

const valid = { name: 'Ali', phone: '90 123 45 67', customerType: 'restaurant', locale: 'uz' };

describe('quoteSchema', () => {
  it('accepts a valid quote and normalizes phone', () => {
    const r = quoteSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.phone).toBe('+998901234567');
  });
  it('rejects empty name', () => {
    expect(quoteSchema.safeParse({ ...valid, name: '   ' }).success).toBe(false);
  });
  it('rejects name over 100 chars', () => {
    expect(quoteSchema.safeParse({ ...valid, name: 'a'.repeat(101) }).success).toBe(false);
  });
  it('rejects comment over 1000 chars', () => {
    expect(quoteSchema.safeParse({ ...valid, comment: 'a'.repeat(1001) }).success).toBe(false);
  });
  it('rejects unknown customerType', () => {
    expect(quoteSchema.safeParse({ ...valid, customerType: 'x' }).success).toBe(false);
  });
  it('rejects invalid phone with path phone', () => {
    const r = quoteSchema.safeParse({ ...valid, phone: '12345' });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].path).toEqual(['phone']);
  });
});
