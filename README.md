# SapaIsyarat

Platform web penerjemah bahasa isyarat BISINDO dan pelacakan tangan real-time di browser, dibangun dengan Laravel 13, Vite, dan MediaPipe HandLandmarker.

Deteksi kamera berjalan di browser dan aliran video tidak dikirim ke server. Rekaman landmark serta event latihan dapat disimpan ke akun pengguna.

## Fitur utama

- **Landing page (`/`)** — pengenalan SapaIsyarat, cakupan BISINDO A–Y, 9 gestur dasar, dan penjelasan pipeline deteksi tangan.
- **Autentikasi (`/login`, `/register`, `POST /logout`)** — pendaftaran, login dengan opsi ingat saya, rate limiting, normalisasi email, validasi kata sandi, dan pesan Indonesia.
- **Dashboard (`/dashboard`, wajib login)** — cakupan huruf dan gestur, kamus pratinjau, statistik latihan, riwayat rekaman berpaginasi, pemeriksaan kamera/WebGL, dan tautan pengaturan akun.
- **Lab deteksi (`/lab`, publik)** — kamera browser dengan MediaPipe HandLandmarker, hingga 2 tangan, fallback GPU ke CPU, overlay landmark, skor keyakinan, pembacaan suara, kuis, auto-next, dan penyusunan kalimat.
- **TTS Isyarat (`/lab/tts`, publik)** — gamifikasi Teka-Teki Silang berbasis isyarat BISINDO A–Y dengan 3 paket soal (`TTS Dasar 1`, `TTS Rumah`, `TTS Alam`), panduan gambar pratinjau & kategori huruf, *hold-to-commit* dengan toleransi kedipan, bantuan (hint maks 2×), timer & rekor waktu terbaik (`localStorage`), efek suara, sistem bintang (1–3), serta navigasi & input fallback keyboard (`A–Y`, panah, `Backspace`).
- **Alat rekam (`/lab/rekaman`, publik)** — rekam 8–90 frame landmark, unduh JSON, atau simpan rekaman ke akun jika sudah login.
- **Profil dan preferensi (wajib login)** — ubah nama, email, kata sandi, mode Lab, tampilan nomor titik, dan kecepatan suara.
- **Practice events (wajib login)** — kirim batch event dengan `clientId` idempoten serta ringkasan statistik per pengguna.

Cakupan klasifikasi saat ini:

- Statis 1 tangan (6): C, I, L, O, U, V.
- Statis 2 tangan (17): A, B, D, E, F, G, H, K, M, N, P, Q, S, T, W, X, Y.
- Dinamis (2): J dan R.
- Gestur dasar (9): Halo, Bagus, Kepalan, Tunjuk, Damai, Tiga, Empat, Panggil, Sayang.
- Huruf Z belum didukung karena membutuhkan informasi gerakan lengan/siku. Pengenalan ekspresi wajah/FaceLandmarker juga belum diimplementasikan.

## Teknologi dan versi terinstal

| Komponen | Versi |
| --- | --- |
| PHP | 8.3.30 |
| Laravel | 13.46.0 (constraint `^13.17`) |
| PHPUnit | 12.5.48 |
| Node.js lokal | 24.22.2 |
| Vite | 8.4.2 |
| Tailwind CSS | 4.3.5 |
| ESLint | 10.17.0 |
| Prettier | 3.10.3 |
| MediaPipe Tasks Vision | 0.10.14 |

MediaPipe vision bundle, WASM, dan model di-self-host dari:

- `public/vendor/mediapipe/`
- `public/models/hand_landmarker.task`

Loader bersama berada di `resources/js/mediapipe.js`. Inferensi memakai `requestVideoFrameCallback` bila tersedia, dengan fallback `requestAnimationFrame`, dan dibatasi sekitar 30 fps melalui `PERFORMA.intervalInferensiMs` di `resources/js/thresholds.js`.

## Struktur penting

```text
app/
├── Http/Controllers/
│   ├── Auth/                         # login, register, logout
│   ├── DashboardController.php
│   ├── RecordingController.php
│   ├── PracticeEventController.php
│   ├── ProfileController.php
│   └── PreferencesController.php
├── Http/Requests/                    # validasi auth, profil, preferensi, rekaman, event
└── Models/                           # User, Recording, PracticeEvent

resources/
├── js/
│   ├── bisindo.js                    # klasifikasi BISINDO A–Y
│   ├── gesture.js                    # geometri jari, gestur, stabilisasi
│   ├── thresholds.js                 # ambang klasifikasi dan performa
│   ├── kamera.js                     # lifecycle getUserMedia
│   ├── ui.js                         # pembaruan DOM
│   ├── renderer.js                   # overlay canvas
│   ├── mediapipe.js                  # loader lokal dan penjadwal frame
│   ├── rekaman.js                    # skema dan validasi JSON rekaman
│   ├── rekaman-halaman.js            # glue halaman /lab/rekaman
│   ├── evaluasi.js                   # evaluasi classifier dari frame
│   ├── statistik.js                  # antrean dan pengiriman practice event
│   ├── preferensi.js                 # normalisasi preferensi Lab
│   ├── kuis.js                       # state machine kuis
│   ├── tts.js                        # data paket soal & state machine TTS
│   ├── tts-halaman.js                # glue halaman /lab/tts
│   └── lab.js                        # glue halaman /lab
├── css/
│   ├── app.css
│   ├── lab.css
│   └── tts.css                       # gaya papan & panduan /lab/tts
└── views/                            # landing, dashboard, auth, Lab, TTS, rekam, profil

database/
├── migrations/                       # users, preferences, recordings, practice_events, cache, jobs
└── factories/

routes/web.php                        # seluruh route aplikasi
public/models/                        # model HandLandmarker
public/vendor/mediapipe/              # vision bundle dan WASM
scripts/evaluasi-rekaman.mjs           # npm run evaluasi
tests/Feature/                        # PHPUnit feature tests
tests/Unit/                           # JS unit tests dan PHP example tests
tests/fixtures/rekaman/                # fixture JSON rekaman
vite.config.js                        # input asset Vite
```

## Statistik latihan

`PracticeEvent::statistikUntukUser()` memisahkan dua kelompok metrik:

- `total`, `hariIni`, dan `mingguIni` menghitung semua event yang tersimpan, termasuk `accepted=false`.
- `diterimaHariIni`, rata-rata keyakinan, streak, agregat per mode, deteksi terpopuler, target harian, serta huruf dan gestur dikuasai hanya memakai event dengan `accepted=true`.

Endpoint `POST /practice-events` menyimpan `accepted` default `true` bila field tidak dikirim. Endpoint `GET /practice-events/summary` mengembalikan ringkasan yang sama dengan dashboard.

## Keyakinan dan evaluasi classifier

Ambang klasifikasi terpusat di `resources/js/thresholds.js` (`KEYAKINAN`). Unit test `tests/Unit/bisindoKalibrasi.test.js` menguji false positive pada landmark acak dan recall pose dengan derau. Jangan menurunkan ambang hanya untuk membuat test lulus; ukur dampaknya terlebih dahulu.

## Alat rekam landmark

1. Buka `/lab/rekaman` dan nyalakan kamera.
2. Isi label, misalnya `Huruf P` atau `halo`, lalu tekan **Mulai Rekam**.
3. Tahan pose hingga minimal 8 frame; maksimum 90 frame.
4. Tekan **Simpan JSON** untuk mengunduh berkas, atau **Simpan ke Akun** bila sudah login.
5. Untuk fixture evaluasi, pindahkan JSON ke `tests/fixtures/rekaman/` dan jalankan `npm run evaluasi`.

Skema versi 1 didokumentasikan di `resources/js/rekaman.js`. Setiap titik landmark harus berisi tiga koordinat numerik (`x`, `y`, `z`) untuk `lm` maupun `tangan2`; validasi browser dan server disamakan.

> Fixture `contoh-huruf-c.json` dan `contoh-huruf-o.json` saat ini bertanda `"sumber": "sintetis"`. Lulus evaluasi pada fixture tersebut hanya membuktikan pipeline, bukan akurasi pada tangan manusia. Uji end-to-end dengan kamera dan tangan sungguhan masih diperlukan.

## Menjalankan di lokal

Prasyarat: PHP `>= 8.3`, Composer, Node.js, dan npm.

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
# Buat database/database.sqlite bila belum ada, lalu:
php artisan migrate
npm run build
php artisan serve
```

Halaman yang tersedia:

- `http://127.0.0.1:8000/`
- `http://127.0.0.1:8000/register`
- `http://127.0.0.1:8000/login`
- `http://127.0.0.1:8000/dashboard`
- `http://127.0.0.1:8000/lab`
- `http://127.0.0.1:8000/lab/tts`
- `http://127.0.0.1:8000/lab/rekaman`

Akses kamera memerlukan konteks aman: `localhost`, `127.0.0.1`, atau HTTPS. Model dan WASM MediaPipe sudah lokal; font Google tetap merupakan resource eksternal.

## Pengujian

```bash
npm test                         # unit test JavaScript dengan node:test
npm run lint                     # ESLint
npm run format:check             # Prettier
php artisan test --compact       # PHPUnit
npm run evaluasi                 # evaluasi fixture rekaman
vendor/bin/pint --dirty --format agent  # format PHP (gunakan php vendor/bin/pint jika gateway memblokir binary)
```

CI saat ini menjalankan lint, format check, unit test JS, build, PHPUnit, dan Pint. Job evaluasi belum ditambahkan karena fixture yang tersedia masih sintetis.

## Lisensi

Proyek ini dirilis di bawah lisensi MIT.
