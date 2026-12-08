# Haqiqiy rasm va videolarni qo'shish

Bo'limga rasm yoki video qo'shilsa, saytda o'sha bo'limning 3D sahnasi o'rniga u ko'rsatiladi.
Rasm yoki video quyidagi bo'limlarga qo'shiladi:

| Kalit | Bo'lim |
|---|---|
| `intro` | Kirish: granula keltirgan mashina va zavod |
| `production` | Ishlab chiqarish liniyasi (ekstruder) |
| `cutting` | Kesish va paketlarning to'planishi |
| `products` | Mahsulotlar |
| `closing` | Mijozga yetkazib berish |

Granula tekshiruvi, logo bosish va qayta ishlash bo'limlari 3D bo'lib qoladi.

## 1. Faylni joylash

Faylni `public/media/` papkasiga qo'ying, masalan `public/media/line.jpg`.

## 2. `src/config/site.ts` da yozish

```ts
media: {
  production: {
    kind: 'image',
    src: '/media/line.jpg',
    width: 1600,
    height: 1000,
    alt: { uz: 'Ekstruder plyonka chiqarmoqda', ru: 'Экструдер выпускает плёнку' },
  },
},
```

Video quyidagicha yoziladi:

```ts
{ kind: 'video', src: '/media/line.mp4', poster: '/media/line.jpg', width: 1600, height: 900, alt: { uz: '…', ru: '…' } }
```

- `width` va `height`: faylning haqiqiy o'lchami. U kadr nisbatini belgilaydi.
- `alt`: rasmda nima borligi, ikki tilda. Uni ko'zi ojiz foydalanuvchilar va Google o'qiydi.
- `poster`: videoning birinchi kadri, rasm sifatida. U kuchsiz telefonlarda va video yuklanguncha ko'rinadi.

## Rasm talablari

- Gorizontal kadr bo'lsin, kamida 1600 px eni.
- JPG yoki PNG formatida bo'lsin. Sayt uni avtomatik AVIF/WebP ga siqadi.
- Boshqa firmalarning logolari va mashina raqamlari ko'rinmasin.

## Video talablari

Video scroll bilan oldinga-orqaga suriladi. Telefonda silliq ishlashi uchun uni maxsus kodlash kerak: har kadr kalit kadr bo'lsin va ovoz bo'lmasin.

```bash
ffmpeg -i asl.mov -an -vf "scale=1600:-2" -c:v libx264 -crf 26 -g 1 -pix_fmt yuv420p -movflags +faststart public/media/line.mp4
```

Poster kadrini olish:

```bash
ffmpeg -i public/media/line.mp4 -frames:v 1 -q:v 3 public/media/line.jpg
```

- Davomiyligi 5–10 s dan oshmasin.
- `-g 1` bilan fayl kattaroq chiqadi. Bitta video uchun 6 MB dan oshmasin.
- Video foydalanuvchi o'sha bo'limga yaqinlashgandagina yuklanadi.
