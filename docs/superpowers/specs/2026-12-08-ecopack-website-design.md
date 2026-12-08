# EcoPack veb-sayti — dizayn hujjati

Sana: 2026-12-08 · Holat: buyurtmachi tasdig'ini kutmoqda
Vizual materiallar: https://claude.ai/artifact/CTJjwhmJ8U6PGocWTjDfSe

## 1. Maqsad va nega

EcoPack polietilen (selofan) paketlar ishlab chiqaradi. Sayt bitta sahifadan iborat bo'lib, scroll orqali hikoya qiladi. Tashrif buyuruvchi qisqa vaqt ichida mahsulot bilan "ipidan ignasigacha" tanishadi: granula zavodga keladi, paketga aylanadi, unga mijoz logosi bosiladi va mijozga yetkaziladi.

Sayt ikki ishni bajaradi:
1. **Brend obrazi:** EcoPack zamonaviy, toza, ekologik kompaniya sifatida eslab qolinadi.
2. **Mijoz olib kelish:** tashrif buyuruvchi oxirida "Narx so'rash" formasini to'ldiradi.

**Auditoriya:** ulgurji xaridorlar, restoranlar, ofislar. Ko'pchilik telefondan, jumladan arzon Android qurilmalardan va mobil internet orqali kiradi.

## 2. Maqsadlar, maqsad bo'lmaganlar, anti-maqsadlar

**Maqsadlar (MVP)**
- 3D scroll hikoyasi (8 kadr, §5) kompyuterda ham, telefonda ham silliq ishlaydi.
- Logo bosish lahzasi saytning eng esda qoladigan joyi bo'ladi.
- "Narx so'rash" tugmasi har doim bir bosishda topiladi (menyuda doim ko'rinadi).
- Ishlaydigan "Narx so'rash" formasi.

**Maqsad emas (MVP'dan keyin)**
- Mijoz o'z logosini yuklab, paketda ko'rishi (arxitektura bunga tayyor bo'ladi, lekin MVP'da qilinmaydi).
- Onlayn buyurtma, savat yoki to'lov.
- CMS yoki admin panel.
- Realistik Blender modellari (keyinroq alohida sahnalarga qo'llanishi mumkin).
- Ko'p sahifali katalog.

**Anti-maqsadlar: texnik jihatdan ishlasa ham, quyidagilar bo'lsa sayt muvaffaqiyatsiz hisoblanadi**
- Telefonda qotadi yoki birinchi ekran 3D yuklanishini kutib bo'sh turadi.
- Tasdiqlanmagan da'volar bo'ladi (to'qilgan raqamlar, sertifikatlar, "100% biologik parchalanadi" va hokazo). Bu greenwashing hisoblanadi va ishonchni yo'qotadi.
- Mijoz narx so'rash uchun butun animatsiyani oxirigacha ko'rishga majbur bo'ladi.
- Zavod tutun chiqarayotgan mo'ri bilan ko'rsatiladi yoki boshqa biror tasvir eko-xabarga zid keladi.

## 3. Cheklovlar

- **Faqat haqiqat:** ekologiya bo'limi faqat shuni aytadi: material toza, aralashmasiz va qayta ishlashga yaroqli. Seriya raqamlari, mamlakat, raqamlar va sertifikatlar mijoz bergan ma'lumotdan olinadi. Ular bo'lmasa, o'rnida placeholder turadi yoki element ko'rsatilmaydi.
- **Unumdorlik byudjeti:**
  - Birinchi ekran (matn + tugmalar) 3D'siz, serverda render qilinadi: LCP < 2,5 s (mobil 4G).
  - 3D kod va sahnalar birinchi ekran ko'ringandan keyin yuklanadi.
  - Boshlang'ich JS (3D'siz) ≈ 150 KB gzip gacha; three.js bilan jami ≈ 450 KB gzip gacha.
  - Tashqi 3D model fayllari yo'q (sahnalar kodda yasaladi).
- **Kirish imkoniyati:** `prefers-reduced-motion` yoqilgan bo'lsa, animatsiyasiz statik variant ko'rsatiladi. Barcha matn HTML'da qoladi (SEO va ekran o'quvchilari uchun).
- **Logo va mahsulot rasmlari** keyinroq beriladi, ungacha placeholder turadi.

## 4. Yondashuvlar

| # | Yondashuv | Afzallik | Kamchilik |
|---|---|---|---|
| **1 (tanlandi)** | Kodda yasalgan low-poly 3D sahnalar (React Three Fiber) + GSAP ScrollTrigger | Haqiqiy 3D, yengil, telefonda ishlaydi, logo haqiqiy tekstura sifatida tushadi, 3D dizayner kerak emas | Realistik emas, stilizatsiya qilingan |
| 2 | Blender'da yasalgan realistik GLB modellar | Eng realistik | 3D dizayner kerak, og'ir fayllar, telefonda qotish xavfi |
| 3 | Oldindan render qilingan kadrlar (Apple uslubi) | Kino sifati | Eng og'ir, interaktivlik yo'q, 3D dizayner kerak |

Buyurtmachi 1-variantni tanladi. Sabab: "zamonaviy 3D" va "telefonda ishlasin" talablarini birdan faqat shu variant qondiradi, logo lahzasi ham shu variantda eng kuchli chiqadi.

## 5. Kelishilgan qismlar

### 5.1 Vizual uslub ("A ranglari + C joylashuvi")
- Ranglar: oq `#FFFFFF` fon, siyoh `#0E2A2E`, eko-yashil aksent `#1F9D63`, muzdek panel `#DFF1F0`, ikkilamchi matn `#3D5A5E`, chiziqlar `#8CCFC9` / `#E3EEEF`.
- Shrift: Manrope (400/500/700/800), kirill va lotin harflari.
- Joylashuv: sarlavha, matn va tugmalar markazda, 3D sahna ularning ostida yoki orqasida.
- Tasvirlar: shaffof, toza, minimal low-poly; tutun ham, ifloslik ham yo'q.
- Namuna: kanvasdagi "Kirish" artboardi.

### 5.2 Scroll ssenariysi (8 kadr)

| Scroll | Kadr | Sahnada nima bo'ladi |
|---|---|---|
| 0–10% | Kirish | Sarlavha + "Narx so'rash". "Import granula · [SERIYA №]" yozuvli yuk mashinasi zavodga kirib ketadi. Qisqa, taxminan 1 ekran. |
| 10–20% | Sifat | Granula qoplari yaqindan ko'rinadi, "Tozalik ✓ Seriya ✓" chiqadi. |
| 20–35% | Ishlab chiqarish | Granula eriydi, shaffof plyonka cho'ziladi va rulonga o'raladi. |
| 35–45% | Kesish | Plyonka kesiladi va payvandlanadi, paket shakli hosil bo'ladi. |
| 45–60% | **Logo bosish (asosiy lahza)** | Paketga logo tushadi. Restoran, ofis va do'kon logolari almashib ko'rinadi. |
| 60–72% | Mahsulotlar | Restoran / ofis / ulgurji uchun paket turlari: o'lcham, qalinlik, minimal buyurtma. |
| 72–85% | Ekologiya | Toza material, qayta ishlashga yaroqli (faqat tasdiqlangan da'volar). |
| 85–100% | Yakun | EcoPack mashinasi mijozga jo'naydi. Raqamlar (berilgan bo'lsa) + "Narx so'rash" formasi + aloqa. |

Namuna: kanvasdagi "To'liq ssenariy" artboardi. Kichik o'zgarishlar MVP davomida kiritilishi mumkin.

### 5.3 Texnik yo'nalish
- **Next.js (App Router, TypeScript)**: bitta sahifa, matn serverda render qilinadi.
- **React Three Fiber + drei**: bitta doimiy `<Canvas>`, sahnalar kodda (primitivlardan) yasaladi.
- **GSAP ScrollTrigger** (+ silliq scroll uchun Lenis): scroll progress → bitta timeline → kamera va obyektlar.
- **Logo**: paketga tekstura yoki decal sifatida tushadi; rasm manbai almashtiriladigan qilib yoziladi (kelajakda mijoz o'zi yuklashi uchun).
- **Tillar: o'zbekcha (lotin, asosiy) + ruscha.** Manzillar: `/uz` va `/ru`, menyuda til almashtirgich bo'ladi, brauzer tiliga qarab avtomatik tanlov ishlaydi. Matnlarning hammasi, jumladan 3D sahnadagi yozuvlar ham, tarjima fayllaridan olinadi; kodda qattiq yozilgan matn bo'lmaydi. Har bir til o'z meta teglari va `hreflang` bilan chiqadi.

### 5.4 Qurilma darajalari
| Daraja | Qachon | Nima ko'rsatiladi |
|---|---|---|
| Yuqori | Kuchli GPU, kompyuter | To'liq 3D, soyalar, DPR ≤ 2 |
| Past | Zaif telefon (GPU aniqlash + FPS kuzatuvi) | Soddalashtirilgan 3D: soyasiz, DPR 1, kam obyekt |
| Statik | WebGL yo'q yoki `prefers-reduced-motion` | 3D o'rniga SVG illyustratsiyalar, xuddi shu matn va ketma-ketlik |

Ishlash vaqtida FPS uzoq vaqt 30 dan pastga tushsa, sayt avtomatik ravishda bir daraja pastga o'tadi.

### 5.5 "Narx so'rash" formasi
- Maydonlar: ism, telefon (majburiy), kompaniya turi (restoran / ofis / ulgurji / boshqa), taxminiy hajm, izoh.
- Serverda tekshiriladi, spamdan himoya qilinadi (honeypot + oddiy rate limit).
- Qayerga yuborilishi: **Telegram bot.** So'rov Next.js server route orqali botga, undan belgilangan chat yoki guruhga yuboriladi. Xabarda: ism, telefon, kompaniya turi, hajm, izoh va qaysi tilda yuborilgani ko'rsatiladi. Bot tokeni va chat ID faqat serverda, maxfiy o'zgaruvchilarda saqlanadi; brauzerga hech qachon chiqmaydi.
- Telegram ishlamay qolsa, foydalanuvchiga xato xabari va telefon raqami ko'rsatiladi; so'rov jim yo'qolib ketmaydi.
- Muvaffaqiyatli yuborilgandan keyin aniq tasdiq xabari chiqadi; xato bo'lsa, telefon raqami ko'rsatiladi.

## 6. Quruvchiga qoldirilgan qarorlar
- Fayl va komponentlar tuzilmasi, sahnalarning aniq geometriyasi va animatsiya egri chiziqlari (ssenariy va uslubga mos bo'lishi sharti bilan).
- GPU aniqlash usuli (masalan `detect-gpu`) va darajalar chegaralari.
- Lenis kerakmi yoki yo'qmi (unumdorlik o'lchovi asosida).
- Statik variantdagi SVG illyustratsiyalar (kanvasdagi ssenariy kadrlari asosida).
- Meta teglar, Open Graph rasmi, favicon (logo kelganidan keyin).

### Tekshiruvda hal qilingan mayda qarorlar (Claude qarori, buyurtmachi tekshirib chiqadi)
- **Logo lahzasidagi logolar:** haqiqiy kompaniyalarning logolari ishlatilmaydi, chunki bu ular EcoPack mijozi degan noto'g'ri taassurot berishi mumkin. Uning o'rniga "Restoran logosi", "Ofis logosi", "Do'kon logosi" kabi umumiy namunalar ishlatiladi. Haqiqiy mijoz logolari faqat ruxsat bilan qo'shiladi.
- **Mahsulot ma'lumotlari** (o'lcham, qalinlik, minimal buyurtma), **aloqa** (telefon, manzil, Telegram) va **raqamlar** bitta konfiguratsiya faylida saqlanadi. Ma'lumot bo'lmasa, element ko'rsatilmaydi; to'qilgan qiymat qo'yilmaydi.
- **Hosting:** Vercel (Next.js uchun eng oddiy yo'l). Domen keyinroq ulanadi.
- **Analitika:** MVP'da yo'q; keyinroq qo'shish oson bo'lishi uchun joy qoldiriladi.

## 7. Buyurtmachi qarorlari (tekshiruvdan keyin)
- Tillar: o'zbekcha + ruscha.
- Forma: Telegram bot.

## 8. Buyurtmachi keyinroq beradigan materiallar
- Logo (SVG yoki sifatli PNG) va mahsulot rasmlari.
- Telegram bot tokeni (@BotFather orqali yaratiladi) va so'rovlar keladigan chat/guruh.
- Mahsulot turlari: o'lcham, qalinlik, minimal buyurtma.
- Aloqa: telefon, manzil, Telegram.
- Raqamlar va seriya / mamlakat ma'lumotlari (faqat haqiqiylari).
- Ruscha matnlarni ona tilida so'zlashuvchi tekshirib chiqadi (tavsiya).
