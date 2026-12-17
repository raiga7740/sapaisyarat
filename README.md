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
│   │   └── lab.css              # Gaya halaman Lab Kamera (selaras dengan landing page)
│   ├── js/
│   │   ├── app.js
│   │   ├── bisindo.js           # Klasifikasi alfabet BISINDO A–Y (1-tangan, 2-tangan, dinamis)
│   │   ├── gesture.js           # Logika geometri jari, pemilihan tangan utama, & stabilisasi
│   │   └── lab.js               # Kontrol kamera, MediaPipe HandLandmarker, UI Lab, & Web Speech
│   └── views/
│       ├── welcome.blade.php    # Landing page SapaIsyarat
│       └── lab.blade.php        # Halaman Lab Deteksi Kamera (/lab)
├── routes/
│   └── web.php                  # Route / (home) dan /lab
├── tests/
│   ├── Feature/
│   │   └── LabPageTest.php      # Feature test halaman /lab dan route utama
│   └── Unit/
│       ├── bisindo.test.js      # Unit test klasifikasi huruf BISINDO A–Y
│       └── gesture.test.js      # Unit test geometri jari & stabilisasi gestur
└── vite.config.js               # Konfigurasi input asset Vite
```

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
   php artisan test
   node --test tests/Unit/gesture.test.js tests/Unit/bisindo.test.js
   ```

> **Catatan:** Akses kamera (`navigator.mediaDevices.getUserMedia`) membutuhkan konteks aman (`http://localhost`, `http://127.0.0.1`, atau `https://`) serta koneksi internet untuk memuat model & WASM MediaPipe dari CDN saat pertama kali dibuka.

---

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](https://opensource.org/licenses/MIT).
