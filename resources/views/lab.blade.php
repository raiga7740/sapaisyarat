<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SapaIsyarat — Lab Deteksi Bahasa Isyarat Real-Time</title>
    <link rel="icon" href="data:," />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        rel="stylesheet"
    />
    @vite(['resources/css/lab.css', 'resources/js/lab.js'])
</head>

<body>
    <header class="topbar">
        <div class="topbar-inner">
            <a class="brand" href="{{ url('/') }}">
                <svg aria-hidden="true" class="brand-icon" fill="none" viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg">
                    <rect height="18" rx="4" stroke="currentColor" stroke-width="2" width="18" x="3" y="3"></rect>
                    <circle cx="9.5" cy="9.5" fill="currentColor" r="1.5"></circle>
                    <path d="M9 15C10.5 16.2 13.5 16.2 15 15" stroke="currentColor" stroke-linecap="round"
                        stroke-width="2"></path>
                </svg>
                <span class="brand-title">SapaIsyarat</span>
                <span class="brand-divider" aria-hidden="true">/</span>
                <span class="brand-subtitle">Lab Kamera</span>
            </a>

            <div class="topbar-actions">
                <div class="system-badge" id="statusBox" role="status" aria-live="polite">
                    <span class="status-dot" id="statusDot" aria-hidden="true"></span>
                    <span id="statusText">Menyiapkan MediaPipe...</span>
                </div>

                <a class="nav-back-link" href="{{ url('/') }}">
                    <span aria-hidden="true">&larr;</span>
                    <span>Beranda</span>
                </a>
            </div>
        </div>
    </header>

    <section class="page-hero">
        <div class="page-hero-inner">
            <div class="page-hero-copy">
                <div class="page-eyebrow-row">
                    <p class="page-eyebrow">DETEKSI BAHASA ISYARAT REAL-TIME</p>
                    <span class="scope-badge">Tahap 2 · Gestur Jari &amp; Alfabet BISINDO</span>
                </div>
                <h1 class="page-title">Lab Pelacakan Tangan MediaPipe</h1>
                <p class="page-desc">
                    Uji pelacakan 21 titik sendi tangan untuk 9 gestur kombinasi jari maupun Alfabet BISINDO (A–Y sesuai
                    poster GERKATIN Solo) langsung dari kamera browser Anda. Seluruh pemrosesan berjalan lokal di
                    perangkat tanpa mengirim video ke server.
                </p>
            </div>
        </div>
    </section>

    <main class="container">
        <section class="workspace">
            <div class="panel camera-panel">
                <div class="panel-header">
                    <h2 class="panel-title">Kamera &amp; Pelacakan Sendi</h2>
                    <span class="tag" id="handCountTag">0 Tangan</span>
                </div>

                <div class="video-wrapper">
                    <video id="webcam" autoplay playsinline muted></video>
                    <canvas id="overlay"></canvas>

                    <div id="cameraPlaceholder" class="placeholder">
                        <svg class="placeholder-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            stroke-width="1.5" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                        </svg>
                        <p class="placeholder-title">Kamera Belum Aktif</p>
                        <p class="placeholder-desc">
                            Tekan tombol <strong>Nyalakan Kamera</strong> di bawah untuk memulai deteksi tangan.
                        </p>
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
                    <h2 class="panel-title">Analisis Isyarat</h2>
                    <span class="tag tag-muted">Real-time</span>
                </div>

                <div class="mode-switch" role="group" aria-label="Pilih mode deteksi isyarat">
                    <button type="button" class="mode-btn active" id="modeBasicBtn" data-mode="dasar"
                        aria-pressed="true">
                        Kombinasi Jari (9)
                    </button>
                    <button type="button" class="mode-btn" id="modeBisindoBtn" data-mode="bisindo"
                        aria-pressed="false">
                        Alfabet BISINDO (A–Y)
                    </button>
                </div>

                <div class="result-card">
                    <div class="result-card-top">
                        <div class="result-copy" aria-live="polite" aria-atomic="true">
                            <span class="result-label">Isyarat Terdeteksi</span>
                            <div id="gestureName" class="result-title">Menunggu Kamera</div>
                            <p id="gestureDesc" class="result-desc">
                                Nyalakan kamera lalu arahkan telapak tangan ke layar.
                            </p>
                        </div>
                        <button id="speakResultBtn" class="btn-icon-speak" type="button" disabled
                            aria-label="Bacakan hasil isyarat dengan suara"
                            title="Tampilkan isyarat tangan terlebih dahulu untuk membacakan hasil.">
                            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div class="fingers-section">
                    <div class="fingers-header">
                        <span class="section-label">Status Jari</span>
                        <span class="fingers-total">
                            Terbuka: <strong id="fingerCount">0</strong> / 5
                        </span>
                    </div>
                    <div class="finger-pills">
                        <span class="finger-pill" id="pill-jempol">Jempol</span>
                        <span class="finger-pill" id="pill-telunjuk">Telunjuk</span>
                        <span class="finger-pill" id="pill-tengah">Tengah</span>
                        <span class="finger-pill" id="pill-manis">Manis</span>
                        <span class="finger-pill" id="pill-kelingking">Kelingking</span>
                    </div>
                </div>

                <div class="guide-section">
                    <div id="guideBasic" class="guide-block">
                        <h3 class="section-label">Gestur Kombinasi Jari (1 Tangan)</h3>
                        <ul class="guide-list">
                            <li>
                                <span class="guide-name">Halo</span>
                                <span class="guide-hint">5 jari terbuka lurus</span>
                            </li>
                            <li>
                                <span class="guide-name">Bagus</span>
                                <span class="guide-hint">Jempol lurus ke atas</span>
                            </li>
                            <li>
                                <span class="guide-name">Kepalan</span>
                                <span class="guide-hint">0 jari (mengepal rapat)</span>
                            </li>
                            <li>
                                <span class="guide-name">Tunjuk</span>
                                <span class="guide-hint">Telunjuk saja</span>
                            </li>
                            <li>
                                <span class="guide-name">Damai</span>
                                <span class="guide-hint">Telunjuk + tengah (V)</span>
                            </li>
                            <li>
                                <span class="guide-name">Tiga</span>
                                <span class="guide-hint">Telunjuk + tengah + manis</span>
                            </li>
                            <li>
                                <span class="guide-name">Empat</span>
                                <span class="guide-hint">4 jari (jempol dilipat)</span>
                            </li>
                            <li>
                                <span class="guide-name">Panggil</span>
                                <span class="guide-hint">Jempol + kelingking (Shaka)</span>
                            </li>
                            <li>
                                <span class="guide-name">Sayang</span>
                                <span class="guide-hint">Jempol + telunjuk + kelingking</span>
                            </li>
                        </ul>
                    </div>

                    <div id="guideBisindo" class="guide-block hidden">
                        <h3 class="section-label">Alfabet BISINDO (Poster GERKATIN Solo)</h3>
                        <div class="bisindo-group">
                            <p class="bisindo-group-title">1 Tangan Statis (6 huruf)</p>
                            <ul class="guide-list">
                                <li><span class="guide-name">C</span><span class="guide-hint">Jari melengkung membentuk C</span></li>
                                <li><span class="guide-name">I</span><span class="guide-hint">Telunjuk tegak lurus ke atas</span></li>
                                <li><span class="guide-name">L</span><span class="guide-hint">Jempol samping + telunjuk atas</span></li>
                                <li><span class="guide-name">O</span><span class="guide-hint">Ujung jempol &amp; telunjuk bertemu</span></li>
                                <li><span class="guide-name">U</span><span class="guide-hint">Jempol &amp; kelingking ke atas / 2 jari rapat</span></li>
                                <li><span class="guide-name">V</span><span class="guide-hint">Telunjuk + tengah membentuk V</span></li>
                            </ul>
                        </div>

                        <div class="bisindo-group">
                            <p class="bisindo-group-title">2 Tangan Statis (17 huruf)</p>
                            <ul class="guide-list">
                                <li><span class="guide-name">A</span><span class="guide-hint">2 telunjuk &amp; jempol membentuk segitiga</span></li>
                                <li><span class="guide-name">B</span><span class="guide-hint">1 telunjuk tegak + 2 lengkungan di sisi</span></li>
                                <li><span class="guide-name">D</span><span class="guide-hint">1 telunjuk tegak + lengkungan C penuh</span></li>
                                <li><span class="guide-name">E</span><span class="guide-hint">Lengkungan C + telunjuk di tengah</span></li>
                                <li><span class="guide-name">F</span><span class="guide-hint">1 telunjuk tegak + 2 jari melintang atas</span></li>
                                <li><span class="guide-name">G</span><span class="guide-hint">2 kepalan ditumpuk atas-bawah</span></li>
                                <li><span class="guide-name">H</span><span class="guide-hint">2 telunjuk tegak dihubungkan jempol</span></li>
                                <li><span class="guide-name">K</span><span class="guide-hint">1 telunjuk tegak disentuh tengah batang</span></li>
                                <li><span class="guide-name">M</span><span class="guide-hint">Telapak terbuka + 3 jari di depan</span></li>
                                <li><span class="guide-name">N</span><span class="guide-hint">Telapak terbuka + 2 jari di depan</span></li>
                                <li><span class="guide-name">P</span><span class="guide-hint">1 telunjuk tegak + lingkaran kecil atas</span></li>
                                <li><span class="guide-name">Q</span><span class="guide-hint">Bentuk O disentuh telunjuk di bawah</span></li>
                                <li><span class="guide-name">S</span><span class="guide-hint">2 lengkungan C ditumpuk vertikal</span></li>
                                <li><span class="guide-name">T</span><span class="guide-hint">1 telunjuk tegak + telunjuk datar di puncak</span></li>
                                <li><span class="guide-name">W</span><span class="guide-hint">2 tangan U/V berdampingan</span></li>
                                <li><span class="guide-name">X</span><span class="guide-hint">2 telunjuk saling menyilang</span></li>
                                <li><span class="guide-name">Y</span><span class="guide-hint">Bentuk V disangga telunjuk di pangkal</span></li>
                            </ul>
                        </div>

                        <div class="bisindo-group">
                            <p class="bisindo-group-title">Gerakan &amp; Keterbatasan</p>
                            <ul class="guide-list">
                                <li><span class="guide-name">J</span><span class="guide-hint">Ayunkan kelingking melengkung turun</span></li>
                                <li><span class="guide-name">R</span><span class="guide-hint">Jentikkan jempol &amp; jari tengah</span></li>
                                <li><span class="guide-name">Z</span><span class="guide-hint">Belum didukung (butuh deteksi siku)</span></li>
                            </ul>
                        </div>
                    </div>
                </div>
            </aside>
        </section>
    </main>

    <footer class="lab-footer">
        <div class="lab-footer-inner">
            <p>© 2026 SapaIsyarat</p>
            <p class="lab-footer-tech">
                Berjalan lokal di browser · MediaPipe Hand Landmarks (21 titik) · Video tidak dikirim ke server (aset model dimuat via CDN)
            </p>
        </div>
    </footer>
</body>

</html>
