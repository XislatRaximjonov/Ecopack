# Unumdorlik o'lchovlari

Sana: 2026-12-08. Production build (`next build && next start`), lokal server.

## JS byudjeti (`npm run check:bundle`)

| O'lchov | Natija (gzip) | Byudjet |
|---|---|---|
| Birinchi yuklanadigan JS (3D'siz) | 136.2 KB | 150 KB |
| 3D chunk'lari bilan birga | 388.0 KB | 450 KB |

## LCP

Sharoit: Playwright Chromium, "Pixel 5" emulyatsiyasi, kesh o'chirilgan.
Tarmoq Lighthouse mobil "Slow 4G" darajasida: RTT 150 ms, yuklab olish 1.6 Mbit/s, yuborish 750 Kbit/s. CPU 4 barobar sekinlashtirilgan.

| Sahifa | 1 | 2 | 3 |
|---|---|---|---|
| `/uz` | 576 ms | 524 ms | 524 ms |
| `/ru` | 516 ms | 524 ms | 540 ms |

Natija: barcha o'lchovlar 2500 ms chegarasidan past.

- LCP elementi: hero sarlavhasi (`h1`). U serverda tayyorlangan HTML.
- 3D sahna LCP'ga ta'sir qilmaydi, chunki u dynamic import bilan keyin yuklanadi.

**Cheklovlar:**

- Server lokal mashinada ishladi. Haqiqiy hostingda TTFB va CDN masofasi qo'shiladi.
- Real qurilmalarda Vercel Speed Insights yoki CrUX bilan qayta tekshirish tavsiya etiladi.
