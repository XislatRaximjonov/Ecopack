# EcoPack veb-sayti — amalga oshirish rejasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bitta sahifali, ikki tilli (uz/ru) EcoPack sayti. Sayt scroll orqali 3D hikoya qiladi (granula → paket → logo → yetkazib berish) va "Narx so'rash" formasi orqali so'rovlarni Telegram botga yuboradi.

**Architecture:** Next.js App Router sahifasi barcha matnni serverda render qiladi, shuning uchun sahifa 3D'siz ham to'liq ishlaydi. Bitta GSAP ScrollTrigger scroll progressini (0..1) store'ga yozadi. Birinchi ekrandan keyin dangasa (lazy) yuklanadigan R3F `<Canvas>` shu progressga qarab kamera va sahnalarni boshqaradi. Qurilma darajasi (high / low / static) 3D qanchalik og'ir bo'lishini yoki umuman bo'lmasligini belgilaydi.

**Tech Stack:** Node 20, Next.js 15 (App Router, TypeScript strict), React 19, next-intl 4, three + @react-three/fiber 9 + @react-three/drei 10, gsap 3 (ScrollTrigger), zustand 5, zod 3, detect-gpu 5, Vitest + @testing-library/react, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-ecopack-website-design.md` (vizual namunalar: https://claude.ai/artifact/CTJjwhmJ8U6PGocWTjDfSe)

## Global Constraints

- Ranglar: fon `#FFFFFF`, siyoh `#0E2A2E`, aksent `#1F9D63`, panel `#DFF1F0`, ikkilamchi matn `#3D5A5E`, chiziqlar `#8CCFC9` / `#E3EEEF`. Shrift: Manrope 400/500/700/800, `latin` + `cyrillic`.
- Tillar: `uz` (asosiy) va `ru`; manzillar `/uz`, `/ru`. Barcha matn `messages/{uz,ru}.json` fayllaridan olinadi, komponentlarda matn qattiq yozilmaydi.
- Mahsulotlar, aloqa, raqamlar va seriya ma'lumotlari faqat `src/config/site.ts` faylidan olinadi. Qiymat bo'lmasa, element render qilinmaydi; to'qilgan qiymat qo'yilmaydi.
- Haqiqiy kompaniyalarning logolari ishlatilmaydi; logo lahzasida faqat umumiy namunalar.
- Tutun chiqarayotgan mo'ri yoki ifloslik tasviri bo'lmaydi.
- LCP < 2,5 s (mobil 4G). Boshlang'ich JS (3D'siz) ≤ 150 KB gzip, three bilan jami ≤ 450 KB gzip. Tashqi 3D model fayllari yo'q.
- `prefers-reduced-motion` yoki WebGL yo'q bo'lsa, 3D o'rniga statik variant ko'rsatiladi.
- Telegram tokeni va chat ID faqat server env'da saqlanadi: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. Brauzer bundle'iga tushmaydi.
- "Narx so'rash" tugmasi menyuda doim ko'rinib turadi.
- Ssenariy oraliqlari (progress 0..1): kirish 0–0.10, sifat 0.10–0.20, ishlab chiqarish 0.20–0.35, kesish 0.35–0.45, logo 0.45–0.60, mahsulotlar 0.60–0.72, ekologiya 0.72–0.85, yakun 0.85–1.00.

## Review Focus

1. **Telegram ishlamaydi yoki token yo'q.** Foydalanuvchi xato xabari va telefon raqamini ko'radi; API 502 qaytaradi; so'rov sezdirmasdan "muvaffaqiyatli" deb ko'rsatilmaydi. Task 3 va 4.
2. **Telefon raqami turli formatlarda kiritiladi:** `+998 90 123-45-67`, `901234567`, `998901234567`. Hammasi `+998901234567` ga keltiriladi, `12345` rad etiladi. Task 3.
3. **Scrollni sakrab o'tish:** "Narx so'rash" bosilganda sahifa to'g'ridan-to'g'ri oxirga o'tadi. Sahna holati faqat progressga bog'liq, oraliq kadrlarga emas, shuning uchun aralashib qolmaydi. Task 5 va 8.
4. **WebGL umuman yo'q yoki kontekst yo'qoladi** (`webglcontextlost`). Sahifa bo'sh qolmaydi, statik variantga o'tadi. Task 6 va 8.
5. **Ruscha matn uzunroq.** 360 px kenglikda menyu va hero toshib chiqmaydi, gorizontal scroll paydo bo'lmaydi. Task 1 va 2.

---

## Fayl tuzilmasi

```
ecopack/
  messages/uz.json, messages/ru.json        # barcha matn
  src/middleware.ts                          # next-intl locale middleware
  src/i18n/routing.ts, src/i18n/request.ts
  src/app/[locale]/layout.tsx, page.tsx      # sahifa, meta, hreflang
  src/app/api/quote/route.ts                 # POST → Telegram
  src/config/site.ts                         # kontakt, mahsulot, raqamlar (ixtiyoriy maydonlar)
  src/styles/tokens.css                      # ranglar, shrift
  src/lib/quote/{schema,telegram,rateLimit}.ts
  src/lib/story/chapters.ts                  # oraliqlar, chapterAt, localProgress
  src/lib/story/store.ts                     # zustand: progress
  src/lib/perf/{tier,fps}.ts                 # darajani tanlash, FPS bo'yicha pasaytirish
  src/components/layout/{Nav,LanguageSwitcher,Footer}.tsx
  src/components/story/{Hero,ChapterText,ProductCards,EcoBlock,ClosingBlock}.tsx
  src/components/story/ScrollDriver.tsx      # GSAP → store
  src/components/quote/QuoteForm.tsx
  src/components/static/StaticStory.tsx     # SVG fallback
  src/components/three/{Experience,CameraRig,Ground}.tsx
  src/components/three/scenes/{Truck,Factory,Quality,Extruder,Cutter,Bag,Products,Recycle,Delivery}.tsx
  public/logo-samples/{restaurant,office,shop}.svg
  tests/unit/**, tests/e2e/**
```

---

### Task 1: Loyiha asosi, ikki tilli marshrutlash, menyu

**Files:**
- Create: loyiha (`create-next-app`), `src/i18n/*`, `src/middleware.ts`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx` (hozircha faqat Hero joyi), `src/styles/tokens.css`, `src/components/layout/{Nav,LanguageSwitcher}.tsx`, `messages/{uz,ru}.json`, `vitest.config.ts`, `playwright.config.ts`
- Test: `tests/unit/messages.test.ts`, `tests/e2e/locale.spec.ts`

**Interfaces:**
- Produces: `routing` (`locales: ['uz','ru']`, `defaultLocale: 'uz'`); `<Nav />` (unda `href="#quote"` li "Narx so'rash" havolasi bor); xabar kalitlari `nav.*`, `hero.*`; `tokens.css` CSS o'zgaruvchilari `--bg --ink --accent --panel --muted --line`.

- [ ] **Step 1:** `/home/user/ecopack` ichida `git init`, Next.js 15 TS loyihasini (src dir, App Router, ESLint, Tailwind'siz) yarating (`docs/` papkasi borligi sababli `create-next-app` rad etsa, loyihani vaqtinchalik papkada yaratib, ko'chirib o'tkazing) va Tech Stack'dagi paketlarni o'rnating.
- [ ] **Step 2: Failing testlarni yozing**
  - `messages.test.ts` → `it('uz va ru kalitlari bir xil')`: ikkala JSON'ning tekislangan kalitlar to'plami `toEqual` bo'lishi kerak.
  - `locale.spec.ts`:
    - `/uz` → `h1` ko'rinadi, `html[lang="uz"]`.
    - `/ru` → `html[lang="ru"]`.
    - `Accept-Language: ru` bilan `/` ochilsa → `/ru` ga yo'naltiriladi.
    - Menyudagi "Narx so'rash" havolasi har doim ko'rinadi (sahifa 3000px scroll qilingandan keyin ham `toBeInViewport`).
    - 360×740 viewport, `/ru` → `document.documentElement.scrollWidth <= 360`.
- [ ] **Step 3:** Testlarni ishga tushiring: `npx vitest run && npx playwright test tests/e2e/locale.spec.ts`. Kutilgan natija: FAIL.
- [ ] **Step 4:** Amalga oshiring:
  - next-intl middleware va `routing`;
  - `layout.tsx`: Manrope `next/font/google` orqali, `subsets: ['latin','cyrillic']`;
  - Nav: `position: sticky; top: 0` (logo slot, 4 havola, LanguageSwitcher, "Narx so'rash");
  - 600 px dan torroq ekranda 4 havola yashiriladi, logo, til va "Narx so'rash" qoladi.
- [ ] **Step 5:** Testlarni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 6:** Commit: `feat: scaffold, uz/ru routing, sticky nav`

### Task 2: Kontent konfiguratsiyasi va 8 bo'limning HTML matni

**Files:**
- Create: `src/config/site.ts`, `src/components/story/{Hero,ChapterText,ProductCards,EcoBlock,ClosingBlock}.tsx`, `src/components/layout/Footer.tsx`
- Modify: `src/app/[locale]/page.tsx`, `messages/*.json`
- Test: `tests/unit/site-content.test.tsx`, `tests/e2e/content.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  type Product = { id: 'restaurant'|'office'|'wholesale'; size?: string; thicknessMicron?: number; minOrder?: number }
  type SiteConfig = { phone?: string; address?: string; telegram?: string; stats: { labelKey: string; value: string }[]; products: Product[]; logoSamples: string[] }
  export const site: SiteConfig
  ```
- Har bir bo'lim `<section id={chapterId} data-chapter={chapterId}>`. `chapterId` qiymatlari: `intro | quality | production | cutting | logo | products | eco | closing`. Forma joyi: `#quote` (`closing` ichida).

- [ ] **Step 1: Failing testlar**
  - `ProductCards`: `size` yo'q bo'lsa, o'lcham qatori umuman render qilinmaydi (`queryByText(/sm|см/)` null).
  - `ClosingBlock`: `stats: []` bo'lsa, `data-testid="stats"` yo'q.
  - `ClosingBlock`: `phone` bo'lmasa, telefon havolasi yo'q.
  - e2e: `/uz` va `/ru` sahifalarida 8 ta `section[data-chapter]` bor, tartibi Global Constraints'dagidek. 360 px kenglikda `/ru` sahifasida `scrollWidth <= 360`.
- [ ] **Step 2:** Testlarni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring:
  - Bo'limlar matni spec §5.2 bo'yicha, ikki tilda.
  - Har bir bo'limning balandligi ssenariy oralig'iga proporsional: jami sahifa ≈ 900vh, `intro` ≈ 90vh.
  - `site.ts` dagi ixtiyoriy maydonlar bo'sh qoldiriladi (buyurtmachi to'ldiradi).
- [ ] **Step 4:** Testlarni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: story sections and site config`

### Task 3: So'rov sxemasi, Telegram yuborish, API route

**Files:**
- Create: `src/lib/quote/schema.ts`, `src/lib/quote/telegram.ts`, `src/lib/quote/rateLimit.ts`, `src/app/api/quote/route.ts`, `.env.example`
- Test: `tests/unit/quote-schema.test.ts`, `tests/unit/telegram.test.ts`, `tests/unit/quote-route.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export const quoteSchema: z.ZodType<Quote>
  type Quote = { name: string; phone: string /* +998XXXXXXXXX */; customerType: 'restaurant'|'office'|'wholesale'|'other'; volume?: string; comment?: string; locale: 'uz'|'ru'; website?: string /* honeypot */ }
  export function normalizeUzPhone(raw: string): string | null
  export function formatQuoteMessage(q: Quote, now: Date): string
  export async function sendToTelegram(text: string, env: { token?: string; chatId?: string }, fetchImpl?: typeof fetch): Promise<{ ok: true } | { ok: false; reason: 'config' | 'upstream' }>
  export function createRateLimiter(opts: { max: number; windowMs: number }): (key: string, now: number) => boolean
  // POST /api/quote → 200 {ok:true} | 400 {error:'invalid', fields:string[]} | 429 {error:'rate'} | 502 {error:'delivery'}
  ```

- [ ] **Step 1: Failing testlar**
  - `normalizeUzPhone`: `'+998 90 123-45-67'`, `'901234567'`, `'998901234567'` → `'+998901234567'`; `'12345'` → `null`; `'+7 900 000 00 00'` → `null`.
  - `quoteSchema`:
    - `name: ''` → xato;
    - `name` 101 belgi → xato;
    - `comment` 1001 belgi → xato;
    - `customerType: 'x'` → xato.
  - `formatQuoteMessage`:
    - natijada ism, `+998901234567`, kompaniya turi va `UZ`/`RU` bor;
    - `comment: '<b>x</b>'` matnda aynan shunday qoladi (xabar `parse_mode`siz yuboriladi);
    - natija ≤ 4096 belgi.
  - `sendToTelegram`:
    - token yo'q → `{ok:false, reason:'config'}`, fetch chaqirilmaydi;
    - fetch 500 → `reason:'upstream'`;
    - fetch xato tashlaydi → `reason:'upstream'`;
    - 200 → `{ok:true}`, URL `https://api.telegram.org/bot<token>/sendMessage`, body'da `chat_id` va `text` bor, `parse_mode` yo'q.
  - route:
    - to'g'ri body + muvaffaqiyatli send → 200;
    - noto'g'ri telefon → 400, `fields` ichida `'phone'` bor;
    - `website` to'ldirilgan → 200, lekin send chaqirilmaydi;
    - bir IP'dan 1 daqiqada 6-so'rov → 429 (`max: 5, windowMs: 60000`);
    - send `upstream` → 502.
- [ ] **Step 2:** `npx vitest run tests/unit/quote*.test.ts tests/unit/telegram.test.ts`. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring. Rate limiter xotirada saqlanadi (MVP uchun; serverless instance'lar orasida bo'lishilmaydi, buni kod izohida yozing). IP `x-forwarded-for` sarlavhasining birinchi qiymatidan olinadi.
- [ ] **Step 4:** Testlarni ishga tushiring. Kutilgan natija: PASS. `.env.example` faylida ikkala o'zgaruvchi qiymatsiz turadi.
- [ ] **Step 5:** Commit: `feat: quote API with Telegram delivery`

### Task 4: "Narx so'rash" formasi (UI)

**Files:**
- Create: `src/components/quote/QuoteForm.tsx`
- Modify: `src/components/story/ClosingBlock.tsx`, `messages/*.json`
- Test: `tests/unit/quote-form.test.tsx`, `tests/e2e/quote.spec.ts`

**Interfaces:**
- Consumes: `POST /api/quote` (Task 3), `site.phone`
- Produces: `<QuoteForm locale phone?: string />`, holatlari `idle | sending | success | error`

- [ ] **Step 1: Failing testlar**
  - 400 javobida `fields: ['phone']` kelsa, telefon maydoni `aria-invalid="true"` bo'ladi va xato matni ko'rinadi.
  - 502 javobida `role="alert"` ichida xato matni va `site.phone` ko'rinadi; forma ma'lumotlari saqlanib qoladi.
  - 200 javobida tasdiq matni chiqadi, forma tozalanadi.
  - Yuborish vaqtida tugma `disabled`, ikki marta bosilsa ham fetch bir marta chaqiriladi.
  - Honeypot maydon `aria-hidden` qilingan va ko'rinmaydi.
  - e2e (`page.route` bilan mock): Nav'dagi "Narx so'rash" bosilganda forma viewport'ga keladi.
- [ ] **Step 2:** Testlarni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring. Inputlar 16 px, bosiladigan joylar ≥ 44 px, `<label>` bog'langan. Telefon maydonida `inputmode="tel"`, placeholder `+998 __ ___ __ __`.
- [ ] **Step 4:** Testlarni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: quote form`

### Task 5: Ssenariy modeli va scroll drayveri

**Files:**
- Create: `src/lib/story/chapters.ts`, `src/lib/story/store.ts`, `src/components/story/ScrollDriver.tsx`
- Test: `tests/unit/chapters.test.ts`, `tests/e2e/scroll.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  export type ChapterId = 'intro'|'quality'|'production'|'cutting'|'logo'|'products'|'eco'|'closing'
  export const CHAPTERS: readonly { id: ChapterId; start: number; end: number }[]
  export function chapterAt(p: number): ChapterId          // p clamp [0,1]
  export function localProgress(p: number, id: ChapterId): number   // [0,1], oraliqdan tashqarida 0 yoki 1
  export const useStory: UseBoundStore<{ progress: number; setProgress(p: number): void }>
  // ScrollDriver: yagona ScrollTrigger (trigger: main, start 'top top', end 'bottom bottom') → setProgress
  ```

- [ ] **Step 1: Failing testlar**
  - `CHAPTERS` oraliqlari Global Constraints'dagi qiymatlarga aynan teng, uzluksiz va 1 bilan tugaydi.
  - `chapterAt`: 0 → `intro`, 0.10 → `quality`, 0.5 → `logo`, 1 → `closing`, -1 → `intro`, 2 → `closing`, `NaN` → `intro`.
  - `localProgress(0.525,'logo')` ≈ 0.5; `localProgress(0.9,'logo')` = 1; `localProgress(0.1,'logo')` = 0.
  - e2e: `#quote` ga sakrab o'tilgandan keyin `window.__story.progress > 0.85` (test uchun store `window.__story` ga faqat `NEXT_PUBLIC_E2E === '1'` bo'lganda chiqariladi; Playwright `webServer` shu o'zgaruvchi bilan production build'ni ishga tushiradi).
- [ ] **Step 2:** Testlarni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring. Sahna holati faqat `progress` dan hisoblanadi (oldingi holatga bog'liq bo'lmaydi). Shu sababli sakrash va tez scroll xavfsiz.
- [ ] **Step 4:** Testlarni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: story progress model and scroll driver`

### Task 6: Qurilma darajasi va FPS bo'yicha pasaytirish

**Files:**
- Create: `src/lib/perf/tier.ts`, `src/lib/perf/fps.ts`
- Test: `tests/unit/tier.test.ts`, `tests/unit/fps.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type Tier = 'high'|'low'|'static'
  export function decideTier(i: { webgl: boolean; reducedMotion: boolean; gpuTier: 0|1|2|3; isMobile: boolean }): Tier
  export const TIER_SETTINGS: Record<Exclude<Tier,'static'>, { dpr: [number, number]; shadows: boolean; detail: 'full'|'reduced' }>
  export function createFpsGovernor(o: { floor: number; windowMs: number }): (fps: number, now: number) => 'keep'|'downgrade'
  export function useTier(): Tier   // detect-gpu + matchMedia; birinchi render: 'static'
  ```

- [ ] **Step 1: Failing testlar**
  - `decideTier`:
    - `webgl:false` → `static`;
    - `reducedMotion:true` → `static`;
    - `gpuTier:0` → `static`;
    - `gpuTier:1` yoki `isMobile && gpuTier<3` → `low`;
    - qolganlari → `high`.
  - `TIER_SETTINGS.high` = `{dpr:[1,2], shadows:true, detail:'full'}`, `low` = `{dpr:[1,1], shadows:false, detail:'reduced'}`.
  - `createFpsGovernor({floor:30, windowMs:3000})`:
    - 3 s davomida doim < 30 bo'lsa → `downgrade`;
    - qisqa tushish (< 3 s) bo'lsa → `keep`;
    - `downgrade` qaytgandan keyin yana bir `windowMs` o'tmaguncha → `keep`.
- [ ] **Step 2:** Testlarni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring. `useTier` SSR'da va birinchi renderda `static` qaytaradi, shuning uchun sahifa 3D'siz ochiladi. Keyin darajani yangilaydi.
- [ ] **Step 4:** Testlarni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: device tier and fps governor`

### Task 7: Statik variant (SVG)

**Files:**
- Create: `src/components/static/StaticStory.tsx`
- Modify: bo'lim komponentlari (har biriga statik illyustratsiya slot'i)
- Test: `tests/e2e/static.spec.ts`

**Interfaces:**
- Consumes: `ChapterId`, `useTier`
- Produces: `<StaticIllustration chapter={ChapterId} />`: faqat `tier === 'static'` bo'lganda render qilinadi.

- [ ] **Step 1: Failing test** (`reducedMotion: 'reduce'` bilan):
  - sahifada `canvas` yo'q;
  - har bir `section[data-chapter]` ichida `svg[role="img"]` bor;
  - ruscha sahifada `aria-label` ruscha.
- [ ] **Step 2:** Testni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring. SVG'lar kanvasdagi "To'liq ssenariy" kadrlari asosida chiziladi, rang tokenlari ishlatiladi.
- [ ] **Step 4:** Testni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: static story fallback`

### Task 8: 3D tajriba qobig'i (Canvas, kamera, darajalar)

**Files:**
- Create: `src/components/three/{Experience,CameraRig,Ground}.tsx`
- Modify: `page.tsx` (`next/dynamic`, `ssr:false`, birinchi ekrandan keyin yuklanadi)
- Test: `tests/e2e/experience.spec.ts`

**Interfaces:**
- Consumes: `useStory`, `useTier`, `TIER_SETTINGS`, `createFpsGovernor`, `chapterAt`, `localProgress`
- Produces: `<Experience />`: fixed fon `<Canvas>`; `CAMERA_KEYS: Record<ChapterId, { pos: [number,number,number]; look: [number,number,number] }>`; sahna komponentlari uchun props: `{ local: number; active: boolean; detail: 'full'|'reduced' }`.

- [ ] **Step 1: Failing testlar**
  - Hero `h1` canvas yuklanishidan oldin ko'rinadi: `three` chunk so'rovi 3 s ga kechiktiriladi, `h1` esa < 1 s da `toBeVisible`.
  - Oddiy rejimda `canvas` paydo bo'ladi.
  - `canvas` ga `webglcontextlost` hodisasi yuborilganda `canvas` yo'qoladi va `StaticIllustration` ko'rinadi.
  - `#quote` ga sakrab o'tilganda konsolda xato bo'lmaydi.
- [ ] **Step 2:** Testlarni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring:
  - Kamera `progress` dan interpolyatsiya qilinadi (`CAMERA_KEYS`, qo'shni bo'limlar orasida easing).
  - `frameloop="demand"`; render faqat progress o'zgarganda yoki animatsiya davomida bo'ladi.
  - Context lost yoki governor `downgrade` qaytarsa, daraja bittaga tushadi: `high` → `low` → `static`.
- [ ] **Step 4:** Testlarni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: 3D experience shell`

### Task 9: Sahnalar — kirish va sifat (Truck, Factory, Quality)

**Files:**
- Create: `src/components/three/scenes/{Truck,Factory,Quality}.tsx`
- Test: `tests/e2e/scenes.spec.ts` (ushbu task bilan boshlanadi)

**Interfaces:**
- Consumes: sahna props (Task 8), `site.seriesLabel?` (`site.ts` ga `seriesLabel?: string; originCountry?: string` qo'shiladi)
- Produces: `<Truck local active detail />`, `<Factory />`, `<Quality />`

- [ ] **Step 1: Failing test**
  - progress 0.02, 0.08 va 0.15 da screenshot olinadi: canvas bo'sh emas (markaziy 200×200 hududda bir xil rangli bo'lmagan piksellar > 5%);
  - konsolda xato yo'q.
- [ ] **Step 2:** Testni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring. Primitivlardan low-poly yasaladi:
  - yuk mashinasi `intro.local` 0 → 1 da zavod darvozasiga yetadi;
  - mashinadagi yozuv: `messages.scenes.truckLabel` + `seriesLabel` va `originCountry` (qaysi biri yo'q bo'lsa, o'sha qism ko'rsatilmaydi);
  - zavodda mo'ri yo'q;
  - `Quality` sahnasida qoplar va "✓" belgilari.
  - `detail:'reduced'` da poligon va obyektlar soni kamroq bo'ladi.
- [ ] **Step 4:** Testni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: intro and quality scenes`

### Task 10: Sahnalar — ishlab chiqarish va kesish (Extruder, Cutter)

**Files:**
- Create: `src/components/three/scenes/{Extruder,Cutter}.tsx`
- Modify: `tests/e2e/scenes.spec.ts`

**Interfaces:** Task 9 bilan bir xil props. `Cutter` oxirida paket shakli `Bag` (Task 11) bilan bir xil joyda turadi: umumiy konstanta `BAG_ANCHOR: [number,number,number]` `Experience.tsx` dan eksport qilinadi.

- [ ] **Step 1: Failing test:** progress 0.27 va 0.40 da canvas bo'sh emas, konsolda xato yo'q.
- [ ] **Step 2:** Testni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring:
  - granula bunkerdan eriydi va shaffof plyonka chiqadi (`MeshPhysicalMaterial`; `transmission` faqat `full` da, `reduced` da oddiy shaffoflik);
  - plyonka rulonga o'raladi;
  - kesish natijasida paket shakli `BAG_ANCHOR` da hosil bo'ladi.
- [ ] **Step 4:** Testni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: production and cutting scenes`

### Task 11: Logo lahzasi (Bag)

**Files:**
- Create: `src/components/three/scenes/Bag.tsx`, `public/logo-samples/{restaurant,office,shop}.svg`
- Modify: `site.ts` (`logoSamples`), `tests/e2e/scenes.spec.ts`
- Test: `tests/unit/logo-cycle.test.ts`

**Interfaces:**
- Produces: `export function logoIndexAt(local: number, count: number): number` (`logo.local` ni `count` ta teng bo'lakka bo'ladi); `<Bag local active detail logos={string[]} />`. Logo manbai prop orqali beriladi, shuning uchun kelajakda mijoz yuklagan rasmni ham qabul qila oladi.

- [ ] **Step 1: Failing testlar**
  - `logoIndexAt(0,3)` = 0, `logoIndexAt(0.5,3)` = 1, `logoIndexAt(1,3)` = 2, `logoIndexAt(0.5,0)` = 0.
  - e2e: progress 0.47 va 0.57 dagi screenshotlar bir-biridan farq qiladi (logo almashgan).
- [ ] **Step 2:** Testlarni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring:
  - logo pressdan tushgandek decal sifatida paydo bo'ladi;
  - texturalar oldindan yuklanadi (`useTexture.preload`);
  - namuna logolar umumiy bo'ladi ("Restoran" va hokazo), haqiqiy brend ishlatilmaydi.
- [ ] **Step 4:** Testlarni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: logo printing moment`

### Task 12: Sahnalar — mahsulotlar, ekologiya, yetkazib berish

**Files:**
- Create: `src/components/three/scenes/{Products,Recycle,Delivery}.tsx`
- Modify: `tests/e2e/scenes.spec.ts`

**Interfaces:** Task 9 bilan bir xil props. `Delivery` boshqa sahnalardagi yuk mashinasi geometriyasidan foydalanadi (`Truck` ga `variant: 'import'|'ecopack'` prop qo'shiladi).

- [ ] **Step 1: Failing test:**
  - progress 0.66, 0.78 va 0.95 da canvas bo'sh emas;
  - 0.95 da `#quote` forma 3D ustida o'qiladi (forma fonining shaffofligi 0 emas).
- [ ] **Step 2:** Testni ishga tushiring. Kutilgan natija: FAIL.
- [ ] **Step 3:** Amalga oshiring:
  - 3 xil paket (restoran / ofis / ulgurji);
  - qayta ishlash aylanasi;
  - EcoPack mashinasi zavoddan chiqib ketadi.
- [ ] **Step 4:** Testni ishga tushiring. Kutilgan natija: PASS.
- [ ] **Step 5:** Commit: `feat: products, eco and delivery scenes`

### Task 13: SEO, unumdorlik byudjeti, deployga tayyorlash

**Files:**
- Create: `scripts/check-bundle.mjs`, `vercel.json` (kerak bo'lsa), `src/app/sitemap.ts`, `src/app/robots.ts`
- Modify: `src/app/[locale]/layout.tsx` (`generateMetadata`, `alternates.languages`), `package.json` (`"check:bundle"`)
- Test: `tests/e2e/seo.spec.ts`

- [ ] **Step 1: Failing testlar**
  - `/uz` sahifasida `link[rel=alternate][hreflang=ru]` va `[hreflang=uz]` bor, `title` hamda `description` tilga mos.
  - `check-bundle.mjs` `next build` natijasini o'qiydi. U birinchi yuklanadigan JS (3D'siz) 150 KB gzip dan, three chunk'lari bilan birga 450 KB gzip dan oshsa, exit 1 bilan tugaydi.
- [ ] **Step 2:** `npm run build && npm run check:bundle && npx playwright test tests/e2e/seo.spec.ts`. Kutilgan natija: FAIL (metadata hali yo'q).
- [ ] **Step 3:** Amalga oshiring. Byudjetdan oshsa, avval drei importlarini qisqartiring, keyin sahnalarni alohida dynamic chunk'larga ajrating.
- [ ] **Step 4:** Barcha testlarni ishga tushiring: `npx vitest run && npx playwright test && npm run check:bundle`. Kutilgan natija: PASS.
- [ ] **Step 5:** Playwright'da "Slow 4G" + 4x CPU throttle bilan mobil emulyatsiya qilib LCP o'lchanadi, natija < 2500 ms bo'lishi kerak. Natija `docs/perf.md` ga yoziladi.
- [ ] **Step 6:** Commit: `chore: seo, bundle budget, perf check`
