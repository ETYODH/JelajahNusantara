# JelajahNusantara

**Ensiklopedia visual budaya Indonesia.** Jelajahi tarian, rumah adat, kuliner,
pakaian, tradisi, dan warisan dari 38 provinsi — dari Sabang sampai Merauke.

Situs dibangun dengan Next.js App Router, Tailwind CSS v4, dan TypeScript.
Seluruh gambar dioptimalkan otomatis (WebP/AVIF) agar tetap tajam tanpa membuat
halaman berat.

---

## ✨ Fitur

- **Jelajah budaya** — cari berdasarkan nama, daerah, atau kategori dengan
  pencarian dan filter yang responsif.
- **Jelajah daerah** — 38 provinsi dikelompokkan per wilayah (Sumatera, Jawa,
  Bali & Nusa Tenggara, Kalimantan, Sulawesi, Maluku, Papua).
- **Halaman detail** — deskripsi, kategori, daerah asal, serta budaya terkait.
- **Arsip visual HD** — pipeline gambar mengunduh, memotong, dan mengompres
  aset dari sumber berlisensi terbuka.
- **SEO siap** — metadata per halaman, Open Graph, `sitemap.xml`, `robots.txt`,
  dan data terstruktur JSON-LD.
- **Aksesibel** — navigasi keyboard, skip link, kontras yang terbaca, dan
  dukungan `prefers-reduced-motion`.

## 🧱 Teknologi

| Kebutuhan   | Teknologi                          |
| ----------- | ---------------------------------- |
| Framework   | Next.js 16 (App Router)            |
| UI          | React 19, Tailwind CSS v4          |
| Bahasa      | TypeScript                         |
| Ikon        | lucide-react                       |
| Gambar      | sharp (pipeline aset)              |
| Deployment  | Vercel (disarankan)                |

## 🚀 Menjalankan secara lokal

Prasyarat: **Node.js ≥ 20.9** dan npm.

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>.

### Variabel lingkungan

| Nama                   | Wajib | Keterangan                                                |
| ---------------------- | ----- | --------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Tidak | URL publik situs, dipakai untuk canonical, sitemap, OG.   |

Jika tidak diisi, situs memakai `https://jelajah-nusantara.vercel.app` sebagai
nilai bawaan. Salin contohnya:

```bash
cp .env.example .env.local
```

## 📁 Struktur proyek

```text
app/
  budaya/[slug]/     Halaman detail budaya
  daerah/[slug]/     Halaman detail daerah
  jelajah/           Pencarian & filter budaya
  daerah/            Daftar daerah + filter wilayah
  tentang/           Tentang proyek & sumber gambar
  data/              Dataset budaya & daerah (TypeScript)
  types/             Tipe data
  globals.css        Design token & utilitas Tailwind
  layout.tsx         Font, metadata global, navbar/footer
  sitemap.ts         Sitemap dinamis
  robots.ts          Aturan crawler
components/
  cards/             Kartu budaya & daerah
  jelajah/           Explorer budaya (client)
  daerah/            Explorer daerah (client)
  layout/            Navbar, footer, hero halaman, brand mark
lib/                 Helper koleksi, wilayah, dan konfigurasi situs
public/images/       Aset gambar hasil optimasi + credits.json
scripts/
  fetch-images.mjs   Pipeline gambar budaya
  fetch-region-images.mjs  Upgrade foto daerah ke HD
  upgrade-budaya-images.mjs  Naikkan resolusi budaya low-res
```

## 🗃️ Data

- Data budaya: `app/data/budaya.ts`
- Data daerah: `app/data/daerah.ts`
- Tipe: `app/types/`
- Kredit gambar: `public/images/credits.json`

Setiap entri budaya memiliki `nama`, `slug`, `daerah`, `kategori`, `gambar`,
dan `deskripsi`. Setiap daerah memiliki `nama`, `provinsi`, `slug`, `gambar`,
dan `deskripsi`.

## 🖼️ Pipeline gambar

```bash
npm run images:fetch                # proses seluruh entri
npm run images:fetch -- --only=tari-saman,rendang
npm run images:regions              # perbarui foto provinsi resolusi tinggi
npm run images:upgrade              # naikkan resolusi budaya yang masih kecil
```

Pipeline akan:

1. Mencari gambar resolusi tinggi dari Wikimedia Commons / Wikipedia untuk
   entri yang gambarnya masih kecil atau masih berupa tautan luar.
2. Mengunduh, memutar sesuai EXIF, lalu menyimpan sebagai **WebP** dengan nama
   berbasis slug (`/images/budaya/<slug>.webp`).
3. Menulis ulang path gambar di file data dan memperbarui
   `public/images/credits.json`.
4. Membuat aset merek (`/images/brand/logo-jelajah-nusantara.webp`) dan gambar
   pratinjau media sosial (`/images/og-image.jpg`).

Pipeline membutuhkan koneksi internet dan menghormati batas laju API publik
(ada jeda antarpermintaan). Jalankan ulang dengan sabar jika terkena rate limit.

> **Lisensi gambar.** Gambar berasal dari Wikimedia Commons/Wikipedia dengan
> lisensi masing-masing. Rincian pembuat, lisensi, dan tautan sumber tersedia di
> `public/images/credits.json`. Mohon pertahankan atribusi saat menggunakan ulang.

## 🧪 Skrip

| Perintah              | Fungsi                                       |
| --------------------- | -------------------------------------------- |
| `npm run dev`         | Menjalankan server pengembangan              |
| `npm run build`       | Build produksi                               |
| `npm run start`       | Menjalankan hasil build                      |
| `npm run lint`        | ESLint                                       |
| `npm run typecheck`   | Pemeriksaan TypeScript                       |
| `npm run format`      | Format Prettier untuk seluruh berkas teks    |
| `npm run images:fetch`| Optimasi & sinkronisasi gambar               |
| `npm run images:regions`| Upgrade foto provinsi ke resolusi tinggi   |
| `npm run images:upgrade`| Upgrade budaya yang resolusinya rendah     |

## ▲ Deploy ke Vercel

1. Push repositori ini ke GitHub.
2. Di Vercel, pilih **Add New → Project** lalu impor repositori.
3. Framework terdeteksi otomatis sebagai **Next.js**; biarkan pengaturan bawaan.
4. Tambahkan environment variable `NEXT_PUBLIC_SITE_URL` dengan domain produksi
   (mis. `https://jelajah-nusantara.vercel.app`).
5. Deploy. Setelah domain final diketahui, perbarui variabel tersebut agar
   canonical URL, sitemap, dan Open Graph memakai alamat yang benar.

## 📄 Lisensi

Kode proyek dilisensikan di bawah [MIT](LICENSE). Gambar dan data dari sumber
pihak ketiga tetap mengikuti lisensi masing-masing seperti tercantum pada
`public/images/credits.json`.
