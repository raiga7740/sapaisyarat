# SapaIsyarat

Platform web penerjemah bahasa isyarat (BISINDO/SIBI) dan pelacakan tangan real-time berbasis browser, dibangun dengan **Laravel 13**, **Vite**, dan **MediaPipe**.

Seluruh pemrosesan kamera berjalan lokal di browser pengguna tanpa mengirim aliran video ke server.

---

## Fitur Utama

- **Landing Page (`/`)** — Halaman pengenalan SapaIsyarat, alur kerja, arsitektur pipeline, studi kasus penerapan, serta simulasi demo interaktif dengan Web Speech API (`id-ID`).
- **Lab Deteksi Kamera (`/lab`)** — Halaman eksperimen pelacakan tangan real-time menggunakan kamera browser (`getUserMedia`) dan **MediaPipe HandLandmarker**:
  - Deteksi hingga 2 tangan (21 titik sendi per tangan) dengan fallback otomatis GPU → CPU dan penanganan kamera terputus.
  - Opsi tampilan nomor titik landmark (`0–20`) pada overlay canvas.
  - Penghitungan status jari terbuka bebas-rotasi secara real-time (jempol, telunjuk, tengah, manis, kelingking) dengan stabilisasi antar-frame.
  - **Mode Kombinasi Jari (9 gestur)**: **Halo**, **Bagus**, **Kepalan**, **Tunjuk**, **Damai**, **Tiga**, **Empat**, **Panggil**, dan **Sayang**.
  - **Mode Alfabet BISINDO (A–Y, sesuai poster GERKATIN Solo)**:
    - *1 Tangan Statis (6 huruf)*: **C, I, L, O, U, V**
    - *2 Tangan Statis (17 huruf)*: **A, B, D, E, F, G, H, K, M, N, P, Q, S, T, W, X, Y**
    - *1 Tangan Gerakan (2 huruf)*: **J** (ayunan kelingking), **R** (jentikan jari)
    - *Catatan*: Huruf **Z** belum didukung karena membutuhkan pelacakan sendi siku/lengan bawah.
  - Pembacaan suara hasil isyarat menggunakan Web Speech API (`id-ID`).

---

## Teknologi

- **Backend:** PHP 8.3, Laravel 13
- **Frontend & Bundler:** Vite 8, Tailwind CSS v4, Blade, Vanilla JS (ES Modules)
- **Computer Vision:** `@mediapipe/tasks-vision` (`0.10.14`, dimuat dinamis dari CDN saat runtime)
- **Tipografi:** Plus Jakarta Sans, DM Sans, JetBrains Mono

---

## Struktur File Penting

```text
├── resources/
│   ├── css/
│   │   ├── app.css
│   │   └── lab.css              # Gaya halaman Lab & Alat Rekam (selaras dengan landing page)
│   ├── js/
│   │   ├── bisindo.js           # Klasifikasi alfabet BISINDO A–Y (1-tangan, 2-tangan, dinamis)
│   │   ├── gesture.js           # Geometri jari, pemilihan tangan utama, & stabilisasi
│   │   ├── thresholds.js        # Seluruh ambang numerik klasifikasi (satu tempat untuk tuning)
│   │   ├── kamera.js            # Lifecycle getUserMedia: izin, track ended, pembersihan
│   │   ├── ui.js                # Pembaruan DOM dengan dirty check
│   │   ├── renderer.js          # Overlay canvas: koneksi sendi, nomor titik, rasio tampilan
│   │   ├── rekaman.js           # Skema & validasi berkas rekaman landmark
│   │   ├── evaluasi.js          # Evaluasi akurasi classifier memakai rekaman
│   │   ├── lab.js               # Glue halaman Lab (/lab)
│   │   └── rekaman-halaman.js   # Glue alat rekam (/lab/rekaman)
│   └── views/
│       ├── welcome.blade.php    # Landing page SapaIsyarat
│       ├── lab.blade.php        # Halaman Lab Deteksi Kamera (/lab)
│       └── rekaman.blade.php    # Alat rekam landmark (/lab/rekaman)
├── routes/
│   └── web.php                  # Route / , /lab , /lab/rekaman
├── scripts/
│   └── evaluasi-rekaman.mjs     # npm run evaluasi (akurasi dari tests/fixtures/rekaman)
├── tests/
│   ├── Feature/
│   │   └── LabPageTest.php      # Feature test halaman /lab dan route utama
│   ├── support/
│   │   └── dom-palsu.js         # Stub DOM untuk menguji modul lab di Node
│   ├── fixtures/
│   │   └── rekaman/             # Berkas JSON rekaman landmark (contoh sintetis + rekaman nyata)
│   └── Unit/
│       ├── bisindo.test.js         # Klasifikasi huruf BISINDO A–Y
│       ├── bisindoKalibrasi.test.js# Batas false positive & recall classifier
│       ├── gesture.test.js         # Geometri jari & stabilisasi gestur
│       ├── kamera.test.js          # Lifecycle kamera
│       ├── renderer.test.js        # Overlay canvas
│       ├── ui.test.js              # Pembaruan DOM & badge keyakinan
│       ├── rekaman.test.js         # Skema & validasi rekaman
│       ├── evaluasi.test.js        # Evaluasi akurasi
│       └── labGlue.test.js         # Regresi alur tombol kamera di /lab
└── vite.config.js               # Konfigurasi input asset Vite
```

---

## Keyakinan Klasifikasi

Setiap hasil huruf membawa skor `keyakinan` (0–1) yang ditampilkan di halaman Lab.
Skor mengukur seberapa jauh sebuah aturan melewati batasnya, bukan sekadar
lulus/gagal, sehingga pose yang hanya "nyaris cocok" ditolak alih-alih dipaksa
menjadi huruf. Ambangnya ada di `resources/js/thresholds.js` (`KEYAKINAN`).

Angka acuan (20.000 pasangan landmark acak, `tests/Unit/bisindoKalibrasi.test.js`):

| Kondisi | False positive |
| --- | --- |
| Tanpa gerbang keyakinan | 5.48% (1096 dari 20.000, hampir semua terbaca "G") |
| Dengan gerbang keyakinan | 0.50% (100 dari 20.000) |

Recall pose huruf asli dengan derau ringan (sigma 0.004) tetap 79–100% per huruf.

---

## Alat Rekam Landmark (`/lab/rekaman`)

Halaman internal untuk merekam pose tangan nyata menjadi berkas JSON, agar unit
test tidak hanya bergantung pada pose sintetis.

1. Buka `/lab/rekaman`, nyalakan kamera, tahan satu pose.
2. Isi label (`Huruf P`, atau `halo`), tekan **Mulai Rekam** (maksimal 90 frame).
3. Tekan **Simpan JSON**; halaman menampilkan akurasi frame tersebut dan mengunduh berkas.
4. Pindahkan berkas ke `tests/fixtures/rekaman/`, lalu jalankan `npm run evaluasi`.

Skema berkas didokumentasikan di `resources/js/rekaman.js`. Hanya koordinat
21 titik per tangan yang disimpan, tidak ada video.

> Berkas contoh `contoh-huruf-o.json` dan `contoh-huruf-c.json` bertanda
> `"sumber": "sintetis"`. Itu hanya untuk menguji pipeline, bukan bukti akurasi
> pada tangan manusia. Ganti dengan rekaman kamera Anda sendiri.

---

## Cara Menjalankan di Lokal

### Prasyarat
- PHP `>= 8.3` & Composer
- Node.js & npm

### Langkah Instalasi

1. **Clone repository**
   ```bash
   git clone https://github.com/raiga7740/sapaisyarat.git
   cd sapaisyarat
   ```

2. **Install dependency PHP & Node.js**
   ```bash
   composer install
   npm install
   ```

3. **Konfigurasi environment**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Build aset frontend**
   ```bash
   npm run build
   ```

5. **Jalankan server lokal**
   ```bash
   php artisan serve
   ```
   Buka di browser:
   - Landing page: `http://127.0.0.1:8000`
   - Lab deteksi kamera: `http://127.0.0.1:8000/lab`

6. **Menjalankan pengujian**
   ```bash
   npm test                                   # unit test JS (node:test)
   npm run lint                               # ESLint
   npm run format:check                       # Prettier
   php artisan test                           # PHPUnit
   npm run evaluasi                           # akurasi dari rekaman nyata
   ```

> **Catatan:** Akses kamera (`navigator.mediaDevices.getUserMedia`) membutuhkan konteks aman (`http://localhost`, `http://127.0.0.1`, atau `https://`) serta koneksi internet untuk memuat model & WASM MediaPipe dari CDN saat pertama kali dibuka.

---

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](https://opensource.org/licenses/MIT).
