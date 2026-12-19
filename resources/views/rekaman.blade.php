<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>SapaIsyarat — Alat Rekam Landmark</title>
    <link rel="icon" href="data:," />
    <meta name="mediapipe-base-url" content="{{ asset('vendor/mediapipe') }}" />
    <meta name="mediapipe-model-url" content="{{ asset('models/hand_landmarker.task') }}?v=1" />
    @auth
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <meta name="recordings-endpoint" content="{{ route('recordings.store') }}" />
    @endauth
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        rel="stylesheet" />
    @vite(['resources/css/lab.css', 'resources/js/rekaman-halaman.js'])
</head>

<body>
    <header class="topbar">
        <div class="topbar-inner">
            <a class="brand" href="{{ route('lab') }}">
                <svg aria-hidden="true" class="brand-icon" fill="none" viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg">
                    <rect height="18" rx="4" stroke="currentColor" stroke-width="2" width="18" x="3" y="3"></rect>
                    <circle cx="9.5" cy="9.5" fill="currentColor" r="1.5"></circle>
                    <path d="M9 15C10.5 16.2 13.5 16.2 15 15" stroke="currentColor" stroke-linecap="round"
                        stroke-width="2"></path>
                </svg>
                <span class="brand-title">SapaIsyarat</span>
                <span class="brand-divider" aria-hidden="true">/</span>
                <span class="brand-subtitle">Alat Rekam</span>
            </a>

            <div class="topbar-actions">
                <div class="system-badge" role="status" aria-live="polite">
                    <span class="status-dot" id="statusDot" aria-hidden="true"></span>
                    <span id="statusText">Menyiapkan MediaPipe...</span>
                </div>
                <a class="nav-back-link" href="{{ route('lab') }}">
                    <span aria-hidden="true">&larr;</span>
                    <span>Lab</span>
                </a>
            </div>
        </div>
    </header>

    <section class="page-hero">
        <div class="page-hero-inner">
            <div class="page-hero-copy">
                <div class="page-eyebrow-row">
                    <p class="page-eyebrow">ALAT INTERNAL</p>
                    <span class="scope-badge">Tahap 3 · Dataset Landmark</span>
                </div>
                <h1 class="page-title">Rekam Landmark Tangan</h1>
                <p class="page-desc">
                    Rekam pose tangan nyata menjadi berkas JSON untuk menggantikan fixture sintetis di unit test.
                    Tidak ada video yang dikirim ke server: hanya koordinat 21 titik per tangan yang disimpan ke
                    perangkat ini.
                </p>
            </div>
        </div>
    </section>

    <main class="container">
        <section class="workspace">
            <div class="panel camera-panel">
                <div class="panel-header">
                    <h2 class="panel-title">Kamera &amp; Pelacakan</h2>
                    <span class="tag" id="handCountTag">0 Tangan</span>
                </div>

                <div class="video-wrapper">
                    <video id="webcam" autoplay playsinline muted></video>
                    <canvas id="overlay"></canvas>

                    <div id="cameraPlaceholder" class="placeholder">
                        <p class="placeholder-title">Kamera Belum Aktif</p>
                        <p class="placeholder-desc">Tekan <strong>Nyalakan Kamera</strong> untuk mulai.</p>
                    </div>
                </div>

                <div class="controls">
                    <button id="toggleCameraBtn" class="btn btn-primary" type="button" disabled>
                        Memuat AI MediaPipe...
                    </button>
                    <label class="toggle-control">
                        <input type="checkbox" id="showNumbersCheckbox" checked />
                        <span>Tampilkan Nomor Titik (0–20)</span>
                    </label>
                </div>
            </div>

            <aside class="panel info-panel">
                <div class="panel-header">
                    <h2 class="panel-title">Sesi Rekaman</h2>
                    <span class="tag tag-muted">JSON</span>
                </div>

                <div class="fingers-section">
                    <label class="section-label" for="labelRekaman">Label isyarat</label>
                    <input class="input-text" id="labelRekaman" type="text" placeholder="Mis. Huruf P atau halo"
                        autocomplete="off" />
                    <p class="field-hint">Pakai "Huruf X" untuk alfabet BISINDO, atau nama gestur ("halo").</p>
                </div>

                <div class="controls controls-stack">
                    <button id="mulaiRekamBtn" class="btn btn-primary" type="button">Mulai Rekam</button>
                    <button id="simpanRekamanBtn" class="btn btn-secondary" type="button" disabled>Simpan JSON</button>
                    @auth
                        <button id="simpanAkunBtn" class="btn btn-secondary" type="button" disabled>Simpan ke Akun</button>
                    @endauth
                    <button id="ulangRekamBtn" class="btn btn-ghost" type="button">Buang Rekaman</button>
                </div>

                <div class="guide-section">
                    <p class="section-label">Status</p>
                    <p class="rekap-line" id="infoFrame">Belum merekam</p>
                    <p class="rekap-line" id="infoAkurasi"></p>
                    <p class="rekap-line" id="infoValidasi"></p>
                </div>

                <div class="guide-section">
                    <p class="section-label">Cara pakai</p>
                    <ul class="guide-list">
                        <li><span class="guide-name">1</span><span class="guide-hint">Nyalakan kamera, tahan satu
                                pose</span></li>
                        <li><span class="guide-name">2</span><span class="guide-hint">Isi label, tekan Mulai
                                Rekam</span></li>
                        <li><span class="guide-name">3</span><span class="guide-hint">Simpan JSON ke
                                tests/fixtures/rekaman/</span></li>
                        <li><span class="guide-name">4</span><span class="guide-hint">Jalankan npm run
                                evaluasi</span></li>
                    </ul>
                </div>

                <div class="result-card">
                    <div class="result-copy">
                        <span class="result-label">Hasil Terdeteksi</span>
                        <div id="gestureName" class="result-title">Menunggu Kamera</div>
                        <span id="keyakinanBadge" class="keyakinan-badge hidden"></span>
                        <p id="gestureDesc" class="result-desc">Pose terakhir yang dikenali classifier.</p>
                    </div>
                </div>

                <div class="fingers-section">
                    <div class="fingers-header">
                        <span class="section-label">Status Jari</span>
                        <span class="fingers-total">Terbuka: <strong id="fingerCount">0</strong> / 5</span>
                    </div>
                    <div class="finger-pills">
                        <span class="finger-pill" id="pill-jempol">Jempol</span>
                        <span class="finger-pill" id="pill-telunjuk">Telunjuk</span>
                        <span class="finger-pill" id="pill-tengah">Tengah</span>
                        <span class="finger-pill" id="pill-manis">Manis</span>
                        <span class="finger-pill" id="pill-kelingking">Kelingking</span>
                    </div>
                </div>

                <div id="guideBasic" class="guide-block hidden"></div>
                <div id="guideBisindo" class="guide-block hidden"></div>

                <button id="speakResultBtn" class="btn-icon-speak hidden" type="button" aria-hidden="true"></button>
                <div class="hidden">
                    <span id="modeBasicBtn" aria-hidden="true"></span>
                    <span id="modeBisindoBtn" aria-hidden="true"></span>
                </div>
            </aside>
        </section>
    </main>

    <footer class="lab-footer">
        <div class="lab-footer-inner">
            <p>© 2026 SapaIsyarat</p>
            <p class="lab-footer-tech">Alat internal · hanya koordinat landmark yang disimpan</p>
        </div>
    </footer>
</body>

</html>
