# HANDOFF — SapaIsyarat

Dokumen serah-terima untuk agent berikutnya. Pembaruan Desember 2026 menggantikan angka dan status dari sesi lama. Fakta di bawah mengikuti kode, lockfile, dan output perintah terbaru; working tree masih memiliki perubahan yang belum di-commit.

## 1. Konteks

Repo: `C:\Users\MSI I5\face-recognition` (branch `main`, Windows, shell bash/MSYS).

Produk: SapaIsyarat, penerjemah BISINDO berbasis browser. Laravel menyediakan halaman, autentikasi, database, dan endpoint; klasifikasi tangan berjalan di klien dengan MediaPipe HandLandmarker.

### Stack terverifikasi

| Komponen | Versi |
| --- | --- |
| PHP | 8.3.30 |
| Laravel | 13.46.0 terinstal (constraint `^13.17`) |
| PHPUnit | 12.5.48 |
| Pint | 1.32.3 |
| Node.js lokal | 24.22.2 |
| Node.js CI | 24 |
| Vite | 8.4.2 |
| Tailwind CSS | 4.3.5 |
| ESLint | 10.17.0 |
| Prettier | 3.10.3 |
| Test runner JS | `node:test` |
| MediaPipe | Tasks Vision 0.10.14, aset lokal |

Model `public/models/hand_landmarker.task` dan WASM/vision bundle di `public/vendor/mediapipe/` di-self-host. Konfigurasi HandLandmarker: `numHands: 2`, `runningMode: "VIDEO"`, fallback GPU ke CPU.

## 2. Status verifikasi

Hasil perintah pada working tree saat dokumentasi diperbarui:

| Perintah | Hasil |
| --- | --- |
| `npm test` | 81 test lulus |
| `php artisan test --compact` | 74 test lulus, 436 assertion |
| `npm run lint` | lulus |
| `npm run format:check` | lulus |
| `npm run build` | lulus |
| `npm run evaluasi` | lulus, 60/60 frame pada fixture sintetis |
| `php vendor/bin/pint --dirty --format agent` | lulus |

CI `.github/workflows/ci.yml` menjalankan lint, format check, unit test JS, build, PHPUnit, dan Pint. Job `npm run evaluasi` belum ditambahkan.

## 3. Fitur yang sudah ada

- Autentikasi, dashboard, profil, preferensi Lab, dan pengaturan kata sandi.
- Lab publik dengan deteksi hingga 2 tangan, klasifikasi 25 huruf A–Y dan 9 gestur, badge keyakinan, Web Speech API, kuis, auto-next, dan kalimat.
- Alat rekam publik dengan unduhan JSON serta penyimpanan rekaman ke akun yang login.
- Riwayat rekaman milik pengguna dengan paginasi, unduhan, dan penghapusan setelah pemeriksaan kepemilikan.
- Practice events dengan batch, `clientId` idempoten, dan penanganan race condition pada unique constraint.
- Statistik mentah (`total`, `hariIni`, `mingguIni`) dan statistik accepted-only (`diterimaHariIni`, keyakinan, streak, mode, terpopuler, target, dan mastery).
- Loader MediaPipe bersama, aset lokal, `requestVideoFrameCallback` dengan fallback rAF, dan batas inferensi 33 ms (sekitar 30 fps).
- Validasi rekaman browser/server yang sama untuk tiga koordinat numerik pada `lm` dan `tangan2`; perekam menyimpan `z` sebagai angka.
- Test waktu minggu telah dipin agar tidak bergantung pada hari menjalankan test.
- Regression test memastikan seluruh huruf A–Y punya URL gambar pratinjau yang ada di `public/images/bisindo/`.
- Browser QA dengan akun test sementara: dashboard memuat 25 tombol huruf aktif; pratinjau C, P, dan J berubah dengan gambar termuat; menu mobile dan halaman `/lab` serta `/lab/rekaman` tanpa console error. Akun QA telah dihapus.

## 4. Peta modul JavaScript

| Berkas | Tanggung jawab |
| --- | --- |
| `bisindo.js` | Klasifikasi 25 huruf BISINDO A–Y |
| `lab.js` | Glue halaman `/lab`, kuis, suara, dan pengiriman event |
| `gesture.js` | Geometri jari, gestur, pemilihan tangan, stabilisasi |
| `rekaman-halaman.js` | Glue halaman `/lab/rekaman` |
| `mediapipe.js` | Loader lokal, fallback GPU/CPU, penjadwal frame |
| `ui.js` | Pembaruan DOM dengan dirty check |
| `rekaman.js` | Skema, perekam, validasi, dan konversi frame |
| `kamera.js` | Lifecycle `getUserMedia` |
| `evaluasi.js` | Klasifikasi dan evaluasi frame rekaman |
| `thresholds.js` | Ambang klasifikasi dan interval inferensi |
| `renderer.js` | Overlay canvas dan rasio tampilan |
| `statistik.js` | Antrean, retry, dan pengiriman practice event |
| `kuis.js` | State machine kuis dan combo |
| `preferensi.js` | Normalisasi preferensi Lab |

## 5. Aturan kerja

- Jangan commit, push, atau menulis ulang histori tanpa perintah eksplisit dari user.
- Jangan menghapus file atau mengubah pengaturan sistem tanpa izin user.
- Jangan menampilkan isi `.env` atau credential.
- Jangan melemahkan `tests/Unit/bisindoKalibrasi.test.js` untuk meloloskan perubahan ambang. Jika ambang diubah, ukur ulang dengan 20.000 sampel dan perbarui test beserta alasannya.
- Jangan menaikkan ambang hanya agar test hijau; ukur dampak ke recall terlebih dahulu.
- Setiap perubahan wajib dijalankan test dan gerbang yang relevan. Laporkan output aktual, bukan asumsi.
- Bahasa laporan: Indonesia, ringkas, berbasis bukti.

## 6. Sisa pekerjaan

### 6a. Validasi dengan tangan sungguhan

Fixture `contoh-huruf-c.json` dan `contoh-huruf-o.json` bertanda `"sumber": "sintetis"`. Hasil evaluasi 100% pada fixture tersebut bukan bukti akurasi pada tangan manusia.

Tindakan berikutnya: rekam minimal 3 contoh dengan kamera dan tangan sungguhan melalui `/lab/rekaman`, simpan JSON ke `tests/fixtures/rekaman/`, lalu jalankan `npm run evaluasi`. Jika akurasi di bawah 80%, selidiki sebagai temuan nyata.

### 6b. Evaluasi CI

Setelah fixture tangan sungguhan tersedia dan perilaku evaluasi disetujui, tambahkan `npm run evaluasi` ke job JS di CI. Jangan menambahkan gerbang yang hanya menguji fixture sintetis sebagai bukti akurasi manusia.

### 6c. Pindahkan inferensi ke Web Worker setelah profil perangkat

Dokumentasi resmi MediaPipe menyatakan `detectForVideo()` synchronous dan memblokir UI thread. Pencarian `Worker`, `new Worker`, `OffscreenCanvas`, dan `transferControlToOffscreen` pada `resources/` dan bundle produksi tidak menemukan Web Worker. `resources/js/lab.js:342` dan `resources/js/rekaman-halaman.js:196` memanggil deteksi langsung pada main thread.

Benchmark mikro Node pada scheduler menghasilkan 17–18 callback per 250 ms dengan waktu callback sekitar 0,03 ms per run. Angka ini hanya mengukur overhead penjadwalan, bukan inferensi MediaPipe. Browser profil tidak berhasil menangkap stack MediaPipe karena context berpindah, dan frame kamera otomatis hampir seragam sehingga tidak ada tangan nyata untuk diprofilkan.

Tindakan berikutnya: ukur `detectForVideo()` dan frame time pada perangkat dengan tangan nyata, lalu pindahkan loader serta deteksi ke Web Worker jika pemblokiran UI terkonfirmasi. Jangan mengklaim alokasi per frame sudah diukur dari benchmark scheduler.

### 6d. Validasi hasil CI Node 24

CI dan environment lokal kini sama-sama memakai Node 24. Hasil workflow remote belum diverifikasi; setelah perubahan di-commit dan di-push, baca hasil CI aktual sebelum menyatakan lulus.

### 6e. Verifikasi hasil CI Pint

Pint lokal lulus dengan `php vendor/bin/pint --dirty --format agent`. Hasil workflow Pint remote belum diverifikasi karena perubahan belum di-commit dan di-push.

### 6f. Huruf Z

Z saat ini belum didukung dan sudah didokumentasikan. Dukungan Z hanya dikerjakan jika memang menjadi requirement; jangan menganggap gambar `z.png` sebagai implementasi klasifikasi.

## 7. Cara memulai

1. Baca `README.md`, `resources/js/thresholds.js`, `resources/js/mediapipe.js`, dan test terkait sebelum mengubah perilaku.
2. Verifikasi baseline dengan perintah di bagian 2.
3. Pilih satu prioritas dari bagian 6 dan tanyakan ke user sebelum memulai pekerjaan berikutnya.
4. Pertahankan perubahan yang sudah ada di working tree; jangan commit atau push tanpa izin.

## 8. Catatan working tree

- Perubahan kode dan test sebelumnya belum di-commit.
- `public/images/bisindo/` saat ini untracked, tetapi dashboard memakai gambar pratinjau dari path tersebut. Pastikan aset tersebut turut dipertimbangkan saat commit diizinkan.
- `public/build/` di-generate dan di-ignore; jangan mengandalkan perubahan pada folder build sebagai sumber kode.
- `.env` dan `database/*.sqlite` di-ignore; jangan membaca atau mempublikasikan credential.
