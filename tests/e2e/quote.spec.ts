import { test, expect } from '@playwright/test';

test('nav quote link brings the form into view', async ({ page }) => {
  await page.goto('/uz');
  await page.getByRole('navigation').getByRole('link', { name: "Narx so'rash" }).click();
  await expect(page.getByLabel(/Ismingiz/)).toBeInViewport();
});

test('submitting shows success (API mocked)', async ({ page }) => {
  await page.route('**/api/quote', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
  await page.goto('/ru');
  await page.getByLabel(/Ваше имя/).fill('Иван');
  await page.getByLabel(/Телефон/).fill('901234567');
  await page.getByLabel(/Тип компании/).selectOption('office');
  await page.getByRole('button', { name: 'Узнать цену' }).click();
  await expect(page.getByText(/Заявка принята/)).toBeVisible();
});

test('real API rejects a bad phone with 400', async ({ request }) => {
  const r = await request.post('/api/quote', {
    data: { name: 'A', phone: '12', customerType: 'office', locale: 'uz' },
    headers: { 'x-forwarded-for': '9.9.9.9' },
  });
  expect(r.status()).toBe(400);
});
