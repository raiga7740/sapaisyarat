<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SapaIsyarat — Lab Latihan BISINDO</title>
    <link rel="icon" href="data:," />
    <meta name="mediapipe-base-url" content="{{ asset('vendor/mediapipe') }}" />
    <meta name="mediapipe-model-url" content="{{ asset('models/hand_landmarker.task') }}?v=1" />
    @auth
        <meta name="user-preferences" content="{{ json_encode(auth()->user()->labPreferences()) }}" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <meta name="practice-events-endpoint" content="{{ route('practice-events.store') }}" />
    @endauth
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        rel="stylesheet" />
    @vite(['resources/css/lab.css', 'resources/js/lab.js'])
</head>

<body class="lab-page">
    <header class="topbar">
        <div class="topbar-inner">
            <a class="brand" href="{{ route('home') }}">
                <svg aria-hidden="true" class="brand-icon" fill="none" viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg">
                    <path d="M7.5 12.5V6.75a1.25 1.25 0 0 1 2.5 0V11" stroke="currentColor" stroke-linecap="round"
                        stroke-width="1.75" />
                    <path d="M10 11V5.25a1.25 1.25 0 0 1 2.5 0V11" stroke="currentColor" stroke-linecap="round"
                        stroke-width="1.75" />
                    <path d="M12.5 11V6.25a1.25 1.25 0 0 1 2.5 0V12" stroke="currentColor" stroke-linecap="round"
                        stroke-width="1.75" />
                    <path
                        d="M15 12V8.75a1.25 1.25 0 0 1 2.5 0v5.5a5.25 5.25 0 0 1-5.25 5.25h-1.1a5.25 5.25 0 0 1-4.5-2.54l-2.1-3.48a1.25 1.25 0 0 1 2.08-1.38L7.5 13.5"
                        stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" />
                </svg>
                <span class="brand-title">SapaIsyarat</span>
                <span class="brand-divider" aria-hidden="true">/</span>
                <span class="brand-subtitle">Lab BISINDO</span>
            </a>

            <div class="topbar-actions">
                <a class="nav-back-link" href="{{ route('lab.tts') }}">TTS Isyarat</a>
                @auth
                    <a class="nav-back-link" href="{{ route('dashboard') }}">Dashboard</a>
                @else
                    <a class="nav-back-link" href="{{ route('home') }}">Beranda</a>
                @endauth
            </div>
        </div>
    </header>

    <main class="container">
        <section class="lab-intro" aria-labelledby="lab-title">
            <div>
                <h1 id="lab-title">Lab latihan BISINDO</h1>
                <p>Nyalakan kamera dan coba satu isyarat. Hasilnya akan langsung muncul.</p>
            </div>
            <div class="system-badge" id="statusBox" role="status" aria-live="polite">
                <span class="status-dot" id="statusDot" aria-hidden="true"></span>
                <span id="statusText">Menyiapkan MediaPipe...</span>
            </div>
        </section>

        <div class="workspace">
            <section class="panel camera-panel" aria-labelledby="camera-title">
                <div class="panel-header">
                    <h2 class="panel-title" id="camera-title">Kamera</h2>
                    <span class="tag" id="handCountTag">0 Tangan</span>
                </div>

                <div class="lab-camera-stage">
                    <div class="video-wrapper">
                        <video id="webcam" autoplay playsinline muted></video>
                        <canvas id="overlay"></canvas>

                        <div id="cameraPlaceholder" class="placeholder">
                            <svg class="placeholder-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                stroke-width="1.5" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                            </svg>
                            <p class="placeholder-title">Siap berlatih?</p>
                            <p class="placeholder-desc">
                                Pastikan tangan terlihat jelas dan pencahayaan cukup.
                            </p>
                        </div>
                    </div>

                    <button id="toggleCameraBtn" class="btn btn-primary" type="button" disabled>
                        Menyiapkan kamera...
                    </button>
                </div>

                <div class="lab-camera-options">
                    <label class="toggle-control">
                        <input type="checkbox" id="showNumbersCheckbox" checked />
                        <span>Tampilkan nomor titik</span>
                    </label>
                </div>

                <p class="camera-privacy-note">
                    Video diproses di perangkat Anda.
                </p>
            </section>

            <section class="panel info-panel" aria-labelledby="result-heading">
                <div class="panel-header">
                    <h2 class="panel-title" id="result-heading">Hasil deteksi</h2>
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
                            <span class="result-label">Status isyarat</span>
                            <div id="gestureName" class="result-title">Menunggu Kamera</div>
                            <span id="keyakinanBadge" class="keyakinan-badge hidden"></span>
                            <p id="gestureDesc" class="result-desc">
                                Nyalakan kamera lalu tunjukkan isyarat di dalam bingkai.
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
                    <label class="auto-speak-toggle" for="autoSpeakToggle">
                        <input id="autoSpeakToggle" type="checkbox" />
                        <span>Bicara otomatis saat isyarat baru terdeteksi</span>
                    </label>
                </div>

                <section id="quizPanel" class="quiz-card" aria-labelledby="quizHeading">
                    <div class="quiz-header">
                        <div>
                            <h3 id="quizHeading" class="quiz-title">Tantangan isyarat</h3>
                        </div>
                        <div class="quiz-badges">
                            <span id="quizCombo" class="quiz-combo hidden" aria-live="polite"></span>
                            <span id="quizScore" class="quiz-score">0 / 0 benar</span>
                        </div>
                    </div>
                    <div class="quiz-target-row">
                        <div>
                            <p id="quizPrompt" class="quiz-prompt">Tunjukkan isyarat sesuai target berikut.</p>
                            <p id="quizTarget" class="quiz-target" aria-live="polite">Siap memulai</p>
                        </div>
                        <figure id="quizReference" class="quiz-reference" hidden>
                            <img id="quizReferenceImage" data-image-base="{{ asset('images/bisindo') }}"
                                alt="" width="120" height="88" />
                            <figcaption>Contoh pose</figcaption>
                        </figure>
                    </div>
                    <x-panduan-gerak id="quizMotionGuide" />
                    <p id="quizFeedback" class="quiz-feedback" role="status" aria-live="polite"></p>
                    <div class="quiz-actions">
                        <button id="startQuizBtn" type="button" class="btn btn-secondary">Mulai Latihan</button>
                        <button id="nextQuizBtn" type="button" class="btn btn-ghost" disabled>Target Berikutnya</button>
                    </div>
                    <label class="quiz-auto-next" for="quizAutoNext">
                        <input id="quizAutoNext" type="checkbox" checked />
                        <span>Lanjut otomatis setelah benar (1,5 detik)</span>
                    </label>
                </section>

                @auth
                    <p id="practiceSyncStatus" class="quiz-feedback" role="status"></p>
                @endauth

                <details id="sentencePanel" class="sentence-card lab-disclosure">
                    <summary>Susun kalimat</summary>
                    <div class="lab-disclosure-content">
                        <div class="sentence-header">
                            <span id="sentenceStatus" class="sentence-status">Siap merangkai</span>
                        </div>
                        <textarea id="sentenceText" class="sentence-input" rows="2" aria-label="Kalimat dari hasil isyarat"
                            placeholder="Hasil isyarat yang ditambahkan akan muncul di sini..."></textarea>
                        <div class="sentence-actions">
                            <button id="addSentenceBtn" type="button" class="btn btn-secondary" disabled>Tambah</button>
                            <button id="spaceSentenceBtn" type="button" class="btn btn-ghost">Spasi</button>
                            <button id="backspaceSentenceBtn" type="button" class="btn btn-ghost">Hapus</button>
                            <button id="clearSentenceBtn" type="button" class="btn btn-ghost">Bersihkan</button>
                        </div>
                        <button id="speakSentenceBtn" type="button" class="btn btn-primary sentence-speak-btn" disabled>
                            Bacakan Kalimat
                        </button>
                    </div>
                </details>

                <details class="lab-disclosure">
                    <summary>Panduan isyarat dan status jari</summary>
                    <div class="lab-disclosure-content">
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
                                <ul class="guide-list guide-list-compact">
                                    <li>
                                        <span class="guide-name">Halo</span>
                                        <span class="guide-hint">5 jari terbuka</span>
                                    </li>
                                    <li>
                                        <span class="guide-name">Bagus</span>
                                        <span class="guide-hint">Jempol ke atas</span>
                                    </li>
                                    <li>
                                        <span class="guide-name">Kepalan</span>
                                        <span class="guide-hint">0 jari mengepal</span>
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
                                        <span class="guide-hint">Jempol + kelingking</span>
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
                                    <ul class="guide-list guide-list-compact">
                                        <li><span class="guide-name">C</span><span class="guide-hint">Jari melengkung C</span></li>
                                        <li><span class="guide-name">I</span><span class="guide-hint">Telunjuk tegak</span></li>
                                        <li><span class="guide-name">L</span><span class="guide-hint">Jempol + telunjuk L</span></li>
                                        <li><span class="guide-name">O</span><span class="guide-hint">Ujung jempol &amp; telunjuk</span></li>
                                        <li><span class="guide-name">U</span><span class="guide-hint">2 jari rapat ke atas</span></li>
                                        <li><span class="guide-name">V</span><span class="guide-hint">Telunjuk + tengah V</span></li>
                                    </ul>
                                </div>

                                <div class="bisindo-group">
                                    <p class="bisindo-group-title">2 Tangan Statis (17 huruf)</p>
                                    <ul class="guide-list guide-list-compact">
                                        <li><span class="guide-name">A</span><span class="guide-hint">2 telunjuk &amp; jempol segitiga</span></li>
                                        <li><span class="guide-name">B</span><span class="guide-hint">1 tegak + 2 lengkungan</span></li>
                                        <li><span class="guide-name">D</span><span class="guide-hint">1 tegak + lengkung C penuh</span></li>
                                        <li><span class="guide-name">E</span><span class="guide-hint">Lengkung C + telunjuk tengah</span></li>
                                        <li><span class="guide-name">F</span><span class="guide-hint">1 tegak + 2 jari melintang</span></li>
                                        <li><span class="guide-name">G</span><span class="guide-hint">2 kepalan bertumpuk</span></li>
                                        <li><span class="guide-name">H</span><span class="guide-hint">2 tegak dihubungkan jempol</span></li>
                                        <li><span class="guide-name">K</span><span class="guide-hint">1 tegak disentuh tengah</span></li>
                                        <li><span class="guide-name">M</span><span class="guide-hint">Telapak + 3 jari depan</span></li>
                                        <li><span class="guide-name">N</span><span class="guide-hint">Telapak + 2 jari depan</span></li>
                                        <li><span class="guide-name">P</span><span class="guide-hint">1 tegak + lingkaran atas</span></li>
                                        <li><span class="guide-name">Q</span><span class="guide-hint">Bentuk O disentuh bawah</span></li>
                                        <li><span class="guide-name">S</span><span class="guide-hint">2 lengkungan C vertikal</span></li>
                                        <li><span class="guide-name">T</span><span class="guide-hint">1 tegak + datar di puncak</span></li>
                                        <li><span class="guide-name">W</span><span class="guide-hint">2 tangan U/V berdampingan</span></li>
                                        <li><span class="guide-name">X</span><span class="guide-hint">2 telunjuk menyilang</span></li>
                                        <li><span class="guide-name">Y</span><span class="guide-hint">Bentuk V disangga pangkal</span></li>
                                    </ul>
                                </div>

                                <div class="bisindo-group">
                                    <p class="bisindo-group-title">Gerakan &amp; Keterbatasan</p>
                                    <ul class="guide-list guide-list-compact">
                                        <li><span class="guide-name">J</span><span class="guide-hint">Ayunkan kelingking turun</span></li>
                                        <li><span class="guide-name">R</span><span class="guide-hint">Jentikkan jempol &amp; tengah</span></li>
                                        <li><span class="guide-name">Z</span><span class="guide-hint">Belum didukung (siku)</span></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </details>
            </section>
        </div>
    </main>

    <footer class="lab-footer">
        <div class="lab-footer-inner">
            <p>© 2026 SapaIsyarat</p>
            <p class="lab-footer-tech">Latihan alfabet dan gestur dasar</p>
        </div>
    </footer>
</body>

</html>
