# HANDOFF — SapaIsyarat

Dokumen serah-terima untuk agent berikutnya. Semua fakta di bawah diambil dari
kode dan output perintah nyata, bukan dari ingatan. Terakhir diperbarui:
Desember 2026, sesi Prioritas 1–3.

---

## 1. Konteks

Repo: `C:\Users\MSI I5\face-recognition` (branch `main`, Windows, shell bash/MSYS)

Produk: **SapaIsyarat**, penerjemah BISINDO berbasis browser. Laravel dipakai
sebagai shell halaman; seluruh logika pengenalan berjalan di klien.

### Stack terverifikasi

| Komponen | Versi |
| --- | --- |
| PHP | 8.3.30 |
| Laravel | ^13.17 |
| PHPUnit | ^12.5.12 |
| Pint | bawaan Laravel |
| Node | 24.22.2 lokal (CI memakai 22) |
| Vite | ^8 |
| Tailwind | ^4 |
| ESLint | ^10.17 |
| Prettier | ^3.10 |
| Test runner JS | `node:test` (tanpa Jest/Vitest) |
| MediaPipe | Tasks Vision 0.10.14 dari CDN jsdelivr |

Model: `hand_landmarker` float16 v1 dari `storage.googleapis.com`.
Konfigurasi: `numHands: 2`, `runningMode: "VIDEO"`, fallback GPU → CPU.

### Peta modul JS (`resources/js/`, total 2919 baris)

| Berkas | Baris | Tanggung jawab |
| --- | --- | --- |
| `bisindo.js` | 882 | Klasifikasi 25 huruf BISINDO (A–Y, tanpa Z) |
| `lab.js` | 402 | Glue halaman `/lab` |
| `gesture.js` | 332 | Geometri jari, 9 gestur dasar, stabilisasi |
| `rekaman-halaman.js` | 328 | Glue halaman `/lab/rekaman` |
| `ui.js` | 228 | Pembaruan DOM dengan dirty check |
| `rekaman.js` | 175 | Skema + validasi JSON rekaman landmark |
| `kamera.js` | 175 | Lifecycle `getUserMedia` |
| `evaluasi.js` | 150 | Evaluasi akurasi classifier |
| `thresholds.js` | 132 | **Semua** ambang numerik (satu sumber kebenaran) |
| `renderer.js` | 114 | Overlay canvas |
| `app.js` | 3 | Kosong, sudah dilepas dari Vite (calon hapus) |

### Cakupan isyarat

- **Statis 1 tangan (6):** C, I, L, O, U, V
- **Statis 2 tangan (17):** A, B, D, E, F, G, H, K, M, N, P, Q, S, T, W, X, Y
- **Dinamis (2):** J, R
- **Tidak didukung:** Z
- **Gestur dasar (9):** bagus, damai, empat, halo, kepalan, panggil, sayang, tiga, tunjuk

---

## 2. Status saat ini — sudah selesai dan terverifikasi

Semua gerbang lulus pada working tree ini:

```
npm run lint          bersih
npm run format:check  bersih
npm test              58 test, 58 pass
php artisan test      8 test, 8 pass, 42 assertion
pint --test           passed
npm run build         sukses (~234 ms)
npm run evaluasi      LULUS
```

### Yang sudah dikerjakan

1. **Bug tombol kamera** — retry idempoten tanpa listener ganda.
2. **Refactor `lab.js`** 579 → 402 baris; dipecah ke `kamera.js`, `renderer.js`,
   `ui.js`; ambang dipusatkan di `thresholds.js`. Kesetaraan perilaku dibuktikan
   dengan uji diferensial 4000 input acak (0 perbedaan).
3. **Tooling** — ESLint flat config, Prettier, CI GitHub Actions (job `js` + `php`).
4. **Skor keyakinan classifier** — false positive turun **5.48% → 0.50%** pada
   20.000 pasangan landmark acak. Recall dengan derau sigma 0.004:
   T 81%, P 99%, Q 99%, E 96%, O 100%, C 94%.
5. **Ambang `KEYAKINAN`** di `thresholds.js`:
   `duaTanganMin: 0.34`, `satuTanganMin: 0.3`, `kepalanRasioMaks: 0.95`.
6. **Badge "Keyakinan N%"** di halaman `/lab`.
7. **`rasioTampilan()`** memakai `clientWidth/clientHeight`, bukan ukuran
   intrinsik video (memperbaiki jarak ternormalisasi yang miring saat kamera
   16:9 ditampilkan di kotak 4:3).
8. **Alat rekam landmark** di `/lab/rekaman` + skema JSON versi 1 + `npm run evaluasi`.
9. **`tests/Unit/bisindoKalibrasi.test.js`** mengunci batas false positive < 1.5%
   dan recall > 75% per huruf.

---

## 3. Aturan keras

- **Jangan commit, push, atau menulis ulang histori** tanpa perintah eksplisit
  user. Saat handoff ini dibuat ada 38 entri `git status`: 17 modified dan
  21 untracked. Itu kerja yang belum di-commit dan harus dipertahankan.
- **Jangan hapus `resources/js/app.js`** tanpa izin user. Sudah dua kali
  ditanyakan, belum dijawab.
- **Jangan melemahkan `tests/Unit/bisindoKalibrasi.test.js`** untuk meloloskan
  perubahan ambang. Kalau ambang sengaja diubah: ukur ulang dengan 20.000 sampel,
  perbarui angka di test **dan** alasan di komentarnya.
- **Jangan menaikkan ambang hanya agar test hijau.** Ukur dampaknya ke recall dulu.
- **Setiap perubahan wajib lulus keenam gerbang** di bagian 2. Jangan klaim lulus
  tanpa output eksekusi nyata.
- **Jangan pernah menampilkan isi `.env`** (`APP_KEY`, `DB_PASSWORD`,
  `REDIS_PASSWORD`).
- **Jangan buat/hapus file tanpa izin user.** Ini instruksi asli user dan masih
  berlaku.
- Bahasa laporan: Indonesia, ringkas, berbasis bukti.

---

## 4. Sisa pekerjaan, urut prioritas

### Prioritas 4 — Performa (belum disentuh sama sekali)

**4a. Throttle inferensi ke ~30 fps.**
Lokasi: `resources/js/lab.js:191,250` dan loop serupa di `rekaman-halaman.js`.
Saat ini `requestAnimationFrame` memanggil `detectForVideo` setiap frame layar
(60–144 Hz). MediaPipe tidak perlu sesering itu. Tambahkan pembatas berbasis
waktu, mis. hanya inferensi bila `now - terakhirInferensi >= 1000/30`. Ukur FPS
sebelum/sesudah dengan `performance.now()` dan laporkan angkanya.

**4b. Ganti rAF ke `requestVideoFrameCallback` bila tersedia.**
Fallback ke rAF untuk Safari lama. Ini mengikat loop ke frame video, bukan
refresh layar.

**4c. Self-host WASM + model MediaPipe.**
Dua konstanta duplikat menunjuk CDN:

- `resources/js/lab.js:16-17`
- `resources/js/rekaman-halaman.js:15-16`

Akibat hari ini: aplikasi tidak bisa jalan offline dan bergantung pada jsdelivr.
Rencana: taruh `vision_bundle` + `wasm` di `public/vendor/mediapipe/`, model di
`public/models/hand_landmarker.task`, sajikan lewat `asset()`. Tambahkan penanda
versi agar cache bisa di-invalidasi.

**4d. Hapus duplikasi loader MediaPipe.**
`lab.js` dan `rekaman-halaman.js` masing-masing punya salinan logika muat AI
(import `vision_bundle`, `forVisionTasks`, `createFromOptions` GPU → CPU
fallback). Lihat `lab.js:76,99` dan `rekaman-halaman.js:105,107-118`.
Buat `resources/js/mediapipe.js` berisi `muatHandLandmarker({ onStatus })` yang
mengembalikan `{ handLandmarker, drawingUtils, HandLandmarker }`, lalu pakai di
kedua halaman. Tulis unit test untuk jalur GPU-gagal-CPU seperti
`tests/Unit/kamera.test.js`.

**4e. Audit alokasi per frame.**
`detectForVideo` dipanggil tiap frame; pastikan tidak ada pembuatan array/objek
besar yang bisa dihindari di loop panas. Ukur dengan Chrome DevTools Performance,
jangan menebak.

---

### Prioritas 5 — Klaim "ekspresi wajah" belum ada implementasinya

**Fakta terverifikasi:** nol baris kode `FaceLandmarker` / `face_landmarker` di
seluruh `resources/js/`. Yang ada hanya teks klaim dan data contoh hardcoded.

Titik klaim yang harus diputuskan (semua di `resources/views/welcome.blade.php`):

| Baris | Isi |
| --- | --- |
| 7 | title "…& Ekspresi Wajah Real-Time" |
| 88 | "…dan ekspresi wajah secara real-time" |
| 122 | `id="expression-tag"` berisi "Ekspresi: Bertanya" |
| 159 | "gerakan alis, sorot mata, dan ekspresi wajah…" |
| 179-182 | "Deteksi Wajah & Gestur Tangan", "468 titik wajah" |
| 227-230 | "Pengenalan Ekspresi Wajah", "analisis kontur wajah secara presisi" |
| 343 | "Pengenalan ekspresi wajahnya membuat arti kalimat isyarat…" |
| 434 | deskripsi footer |
| 484-487 | data contoh hardcoded `expression: "Bertanya"` / `"Ramah"` |

**Dua opsi, minta user memilih sebelum mengerjakan:**

- **Opsi A (cepat, jujur):** hapus semua klaim dan data contoh itu, ganti dengan
  "deteksi gestur tangan real-time" yang memang ada. Perkiraan 1 sesi.
- **Opsi B (fitur nyata):** implementasi FaceLandmarker.
  - Model `face_landmarker.task`, 478 landmark, 52 blendshape.
  - Turunkan penanda non-manual dari blendshape: `browInnerUp` +
    `browOuterUpLeft/Right` (alis terangkat), `jawOpen`, `mouthSmileLeft/Right`,
    `eyeSquint`.
  - Tambah `resources/js/wajah.js` dengan classifier berbasis ambang; ambangnya
    masuk `thresholds.js` mengikuti pola `KEYAKINAN`.
  - Tambah unit test dengan fixture blendshape, mengikuti pola
    `bisindoKalibrasi.test.js` (ukur false positive pada blendshape acak).
  - Perluas `/lab/rekaman` agar bisa merekam blendshape juga, atau buat halaman
    terpisah.
  - Perkiraan 3–4 sesi.

**Rekomendasi:** Opsi A dulu agar klaim tidak menyesatkan, Opsi B sebagai
pekerjaan terpisah setelah Prioritas 4.

---

### Prioritas 6 — Utang teknis kecil

**6a. Ganti fixture sintetis dengan rekaman nyata.**
`tests/fixtures/rekaman/contoh-huruf-o.json` dan `contoh-huruf-c.json` bertanda
`"sumber": "sintetis"`. Keduanya hanya membuktikan pipeline berjalan, **bukan**
bukti akurasi pada tangan manusia.

Yang belum pernah dijalankan siapa pun: alur rekam end-to-end dengan kamera dan
tangan sungguhan (MediaPipe mendeteksi tangan nyata lalu menyimpan frame). Agent
sebelumnya tidak punya kamera.

Tindakan: minta user merekam minimal 3 huruf lewat `/lab/rekaman`, taruh JSON di
`tests/fixtures/rekaman/`, jalankan `npm run evaluasi`, laporkan akurasi
sebenarnya. Kalau di bawah 80%, itu temuan nyata yang harus diselidiki, bukan
diabaikan.

**6b. Tambah job "evaluasi" ke CI.**
`.github/workflows/ci.yml` saat ini punya job `js` (lint, format, test, build) dan
`php`. Belum ada yang menjalankan `npm run evaluasi`. Tambahkan setelah fixture
nyata tersedia, agar regresi akurasi tertangkap di PR.

**6c. Selaraskan versi Node di CI.**
CI memakai `node-version: "22"`, lokal 24.22.2. Naikkan ke 24 atau turunkan
lokal, satu versi saja.

**6d. Putuskan nasib `resources/js/app.js`** (3 byte, hanya berisi `//`).
Sudah dilepas dari `vite.config.js` dan `welcome.blade.php`. Menunggu izin hapus.

**6e. Dukung huruf Z, atau dokumentasikan bahwa Z memang tidak didukung.**
Daftar huruf berhenti di Y. Landmark acak tidak pernah menghasilkan Z. Kalau Z
butuh gerakan dinamis seperti J dan R, tambahkan ke `BISINDO_DINAMIS` di
`thresholds.js` dan aturan di `bisindo.js` sekitar baris 710.

**6f. Verifikasi klaim "BISINDO/SIBI".**
Landing page menyebut BISINDO dan SIBI, tetapi kode hanya mengimplementasikan
BISINDO. SIBI adalah sistem berbeda (bukan bahasa isyarat alami). Perjelas atau
hapus.

---

## 5. Cara memulai

**Langkah 1 — Verifikasi baseline sebelum menyentuh apa pun:**

```bash
cd "C:/Users/MSI I5/face-recognition"
npm run lint && npm run format:check && npm test && npm run build
php artisan test --compact
php vendor/laravel/pint/builds/pint --test --format agent
npm run evaluasi
```

Ekspektasi: 58 JS pass, 8 PHP pass / 42 assertion, build sukses, evaluasi LULUS.
Bila tidak cocok, laporkan ke user dulu, jangan "memperbaiki" dengan menurunkan
standar test.

**Langkah 2 — Baca berurutan:** `README.md`, `resources/js/thresholds.js`,
`resources/js/bisindo.js` (bagian `cocokkanPasangan`),
`tests/Unit/bisindoKalibrasi.test.js`.

**Langkah 3 — Tanyakan ke user satu pertanyaan saja:**
"Prioritas 4 (performa), atau Prioritas 5 opsi A (hapus klaim ekspresi wajah) dulu?"

Rekomendasi: Prioritas 5 opsi A dulu karena itu klaim palsu yang aktif tampil ke
pengunjung, sementara Prioritas 4 hanya soal efisiensi.

**Langkah 4 —** Kerjakan satu prioritas per sesi, laporkan dengan angka yang
diukur, tunggu konfirmasi sebelum lanjut. Itu pola kerja yang sudah disepakati
user.

---

## 6. Catatan gaya untuk agent

- User memakai bahasa Indonesia, memanggil asisten "Alya". Nada ramah tapi lugas,
  tanpa basa-basi.
- Selalu minta izin sebelum menghapus file atau mengubah pengaturan sistem.
- User sangat menghargai koreksi diri. Kalau salah ukur atau salah diagnosis,
  katakan terus terang dan tunjukkan angka yang benar. Pola ini sudah beberapa
  kali terbukti bernilai di sesi sebelumnya.
- Jangan menyajikan kesimpulan dari asumsi. Setiap klaim "sudah diperbaiki" harus
  disertai output perintah yang benar-benar dijalankan.
- Prioritaskan solusi gratis / tanpa biaya tambahan.

---

## 7. Catatan kesalahan hitung

Pada laporan lisan sesi Prioritas 3 disebut "17 file diubah, 16 file/folder
baru". Hitungan `git status --short` yang sebenarnya 38 baris: **17 modified dan
21 untracked**. Angka 16 itu keliru; pakai 21.
