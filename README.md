# Kalkulator Cerdas Hitung Bunga

Simulator interaktif perbandingan bunga pinjaman online resmi (OJK) vs pinjol
ilegal, untuk Program Kerja 1 KKN "Cerdas Hitung Bunga" di Desa Anggaswangi.

## Menjalankan di localhost

Butuh **Node.js** (versi 18 ke atas). Cek dulu sudah terpasang atau belum:

```bash
node -v
```

Kalau belum ada, download di https://nodejs.org (pilih versi LTS).

Setelah itu, dari folder ini jalankan:

```bash
npm install
npm run dev
```

Terminal akan menampilkan alamat seperti:

```
Local:   http://localhost:5173/
```

Buka alamat itu di browser (Chrome/Edge/Firefox). Halaman akan otomatis
ter-refresh setiap kali kamu mengedit file di `src/App.jsx`.

Untuk berhenti, tekan `Ctrl + C` di terminal.

## Menjalankan tanpa internet (saat presentasi di balai desa)

1. Jalankan `npm run build` sekali saat masih ada koneksi internet (ini akan
   membuat folder `dist/`).
2. Jalankan `npm run preview` — ini menyajikan hasil build tadi secara lokal,
   tidak butuh internet lagi karena semua file sudah didownload ke folder
   `node_modules` dan `dist`.
3. Buka alamat yang muncul di terminal (biasanya `http://localhost:4173/`).

Catatan: font (Space Grotesk & Space Mono) dimuat dari Google Fonts lewat
internet. Kalau perlu benar-benar offline, font akan otomatis fallback ke
font sistem — tampilan tetap jalan normal, hanya jenis hurufnya sedikit
berbeda.

## Struktur folder

```
kalkulator-bunga/
├── index.html          # halaman utama
├── src/
│   ├── main.jsx         # entry point React
│   ├── App.jsx           # komponen kalkulator (bisa diedit di sini)
│   └── index.css         # Tailwind CSS
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Mengubah asumsi bunga

Buka `src/App.jsx`, cari bagian ini di bagian atas file:

```js
const LEGAL_DAILY_RATE = 0.003;   // bunga legal per hari (0.3%)
const LEGAL_CAP_RATIO = 1.0;      // batas maksimal biaya = 100% pokok
const ILLEGAL_DAILY_RATE = 0.02;  // bunga ilegal per hari (2%), berbunga majemuk
```

Ubah angka-angka ini sesuai data/sumber yang ingin dipakai saat presentasi.
