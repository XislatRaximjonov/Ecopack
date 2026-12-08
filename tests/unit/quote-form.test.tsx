import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderIntl } from '../utils/intl';
import { QuoteForm } from '@/components/quote/QuoteForm';

afterEach(() => vi.unstubAllGlobals());

function respond(status: number, body: unknown) {
  return vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

async function fill() {
  const u = userEvent.setup();
  await u.type(screen.getByLabelText(/Ismingiz/), 'Ali');
  await u.type(screen.getByLabelText(/Telefon/), '90 123 45 67');
  await u.selectOptions(screen.getByLabelText(/Kompaniya turi/), 'restaurant');
  return u;
}

describe('QuoteForm', () => {
  it('marks phone invalid on 400 with phone field', async () => {
    vi.stubGlobal('fetch', respond(400, { error: 'invalid', fields: ['phone'] }));
    renderIntl(<QuoteForm />);
    const u = await fill();
    await u.click(screen.getByRole('button', { name: "Narx so'rash" }));
    const phone = screen.getByLabelText(/Telefon/);
    await waitFor(() => expect(phone).toHaveAttribute('aria-invalid', 'true'));
    expect(screen.getByText(/Telefon raqami noto'g'ri/)).toBeInTheDocument();
  });

  it('shows alert with phone on 502 and keeps the data', async () => {
    vi.stubGlobal('fetch', respond(502, { error: 'delivery' }));
    renderIntl(<QuoteForm phone="+998712000000" />);
    const u = await fill();
    await u.click(screen.getByRole('button', { name: "Narx so'rash" }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('+998712000000');
    expect(screen.getByLabelText(/Ismingiz/)).toHaveValue('Ali');
  });

  it('shows success and clears the form on 200', async () => {
    const f = respond(200, { ok: true });
    vi.stubGlobal('fetch', f);
    renderIntl(<QuoteForm />);
    const u = await fill();
    await u.click(screen.getByRole('button', { name: "Narx so'rash" }));
    expect(await screen.findByText(/So'rovingiz qabul qilindi/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Ismingiz/)).toHaveValue('');
    const sent = JSON.parse(f.mock.calls[0][1].body);
    expect(sent).toMatchObject({ name: 'Ali', phone: '90 123 45 67', customerType: 'restaurant', locale: 'uz' });
  });

  it('disables submit while sending and sends once on double click', async () => {
    let resolve!: (r: Response) => void;
    const f = vi.fn().mockReturnValue(new Promise<Response>((r) => (resolve = r)));
    vi.stubGlobal('fetch', f);
    renderIntl(<QuoteForm />);
    const u = await fill();
    const btn = screen.getByRole('button', { name: "Narx so'rash" });
    await u.dblClick(btn);
    expect(screen.getByRole('button', { name: /Yuborilmoqda/ })).toBeDisabled();
    expect(f).toHaveBeenCalledTimes(1);
    resolve(new Response('{"ok":true}', { status: 200 }));
  });

  it('hides the honeypot from people and assistive tech', () => {
    const { container } = renderIntl(<QuoteForm />);
    const hp = container.querySelector('input[name="website"]')!;
    expect(hp.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(hp).toHaveAttribute('tabindex', '-1');
  });
});
