import { z } from 'zod';

/** Accepts common Uzbek formats and returns +998XXXXXXXXX, or null. */
export function normalizeUzPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`;
  return null;
}

export const CUSTOMER_TYPES = ['restaurant', 'office', 'wholesale', 'other'] as const;
export type CustomerType = (typeof CUSTOMER_TYPES)[number];

export const quoteSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .transform((v, ctx) => {
      const p = normalizeUzPhone(v);
      if (!p) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'phone' });
        return z.NEVER;
      }
      return p;
    }),
  customerType: z.enum(CUSTOMER_TYPES),
  volume: z.string().trim().max(100).optional(),
  comment: z.string().trim().max(1000).optional(),
  locale: z.enum(['uz', 'ru']),
  website: z.string().max(200).optional(),
});

export type Quote = z.infer<typeof quoteSchema>;
