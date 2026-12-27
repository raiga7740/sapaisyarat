<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SapaIsyarat — TTS Isyarat BISINDO</title>
    <link rel="icon" href="data:," />
    <meta name="mediapipe-base-url" content="{{ asset('vendor/mediapipe') }}" />
    <meta name="mediapipe-model-url" content="{{ asset('models/hand_landmarker.task') }}?v=1" />
    @auth
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <meta name="practice-events-endpoint" content="{{ route('practice-events.store') }}" />
    @endauth
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        rel="stylesheet" />
    @vite(['resources/css/lab.css', 'resources/css/tts.css', 'resources/js/tts-halaman.js'])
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
                <span class="brand-subtitle">TTS Isyarat</span>
            </a>

            <div class="topbar-actions">
                <a class="nav-back-link" href="{{ route('lab') }}">Lab BISINDO</a>
                @auth
                    <a class="nav-back-link" href="{{ route('dashboard') }}">Dashboard</a>
                @else
                    <a class="nav-back-link" href="{{ route('home') }}">Beranda</a>
                @endauth
            </div>
        </div>
    </header>

    <main class="container">
        <section class="lab-intro" aria-labelledby="tts-title">
            <div>
                <h1 id="tts-title">Teka-Teki Silang Isyarat</h1>
                <p>Jawab kotak teka-teki silang dengan membentuk huruf BISINDO (A–Y) di depan kamera.</p>
            </div>
            <div class="system-badge" id="statusBox" role="status" aria-live="polite">
                <span class="status-dot" id="statusDot" aria-hidden="true"></span>
                <span id="statusText">Menyiapkan MediaPipe...</span>
            </div>
        </section>

        <div class="workspace tts-workspace">
            <section class="panel camera-panel" aria-labelledby="camera-title">
                <div class="panel-header">
                    <h2 class="panel-title" id="camera-title">Kamera Isyarat</h2>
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
                            <p class="placeholder-title">Siap bermain TTS?</p>
                            <p class="placeholder-desc">
                                Nyalakan kamera lalu tahan huruf BISINDO hingga bilah penuh.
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
                        <span>Nomor Titik (0–20)</span>
                    </label>
                </div>

                <div class="tts-detect-card" aria-live="polite">
                    <div class="tts-detect-letter-box">
                        <span class="tts-detect-label">Huruf Terdeteksi</span>
                        <div id="ttsDetectedLetter" class="tts-detect-letter">-</div>
                    </div>
                    <div>
                        <div class="tts-progress-meta">
                            <span id="ttsDetectedPrompt">Arahkan tangan ke depan kamera</span>
                            <span id="ttsProgressPct" class="tts-progress-pct">0%</span>
                        </div>
                        <div class="tts-progress-track">
                            <div id="ttsProgressFill" class="tts-progress-fill"></div>
                        </div>
                    </div>
                </div>

                <div class="tts-guide-section">
                    <h3 class="tts-guide-heading">Panduan Isyarat Huruf TTS</h3>
                    <div id="ttsGuideGrid" class="tts-guide-grid"
                        data-bisindo-image-base="{{ asset('images/bisindo') }}"></div>
                </div>
            </section>

            <section class="panel info-panel" aria-labelledby="tts-board-title">
                <div class="panel-header">
                    <h2 class="panel-title" id="tts-board-title">Papan Teka-Teki Silang</h2>
                    <div class="tts-panel-actions">
                        <button id="ttsSoundToggleBtn" class="tts-action-btn" type="button"
                            aria-pressed="true">Suara: Aktif</button>
                        <button id="ttsHintBtn" class="tts-action-btn" type="button">Bantuan (2)</button>
                        <button id="ttsEraseBtn" class="tts-action-btn" type="button">Hapus Kotak</button>
                        <button id="ttsResetBtn" class="tts-action-btn" type="button">Ulangi TTS</button>
                    </div>
                </div>

                <div class="tts-level-bar">
                    <div id="ttsLevelTabs" class="tts-level-tabs" role="tablist" aria-label="Pilih paket TTS"></div>
                    <div class="tts-meta-badges">
                        <span id="ttsProgressWords" class="tts-meta-pill">0 / 6 kata</span>
                        <span id="ttsTimer" class="tts-meta-pill">00:00</span>
                        <span id="ttsBestTime" class="tts-meta-pill is-best hidden"></span>
                    </div>
                </div>

                <div class="tts-active-clue" aria-live="polite">
                    <span id="ttsActiveClueTag" class="tts-active-clue-tag">1 MENDATAR</span>
                    <div id="ttsActiveClueText" class="tts-active-clue-text">
                        Mainan bulat yang ditendang atau dilempar
                    </div>
                </div>

                <div class="tts-grid-wrapper">
                    <div id="ttsGrid" class="tts-grid" role="group" aria-label="Papan Teka-Teki Silang"></div>
                </div>

                <p id="ttsFeedback" class="tts-feedback" aria-live="polite"></p>

                <div id="ttsCompleteBanner" class="tts-complete-banner hidden" role="status">
                    <div id="ttsCompleteStars" class="tts-complete-stars" aria-hidden="true"></div>
                    <div class="tts-complete-title">Selamat! TTS Selesai</div>
                    <p id="ttsCompleteStats" class="tts-complete-stats"></p>
                    <div class="tts-complete-actions">
                        <button id="ttsNextLevelBtn" class="tts-action-btn" type="button">Lanjut Paket Berikutnya</button>
                    </div>
                </div>

                <div class="tts-clues">
                    <div>
                        <h3 class="tts-clue-group-title">Mendatar</h3>
                        <div id="ttsCluesAcross" class="tts-clue-list"></div>
                    </div>
                    <div>
                        <h3 class="tts-clue-group-title">Menurun</h3>
                        <div id="ttsCluesDown" class="tts-clue-list"></div>
                    </div>
                </div>

                <p class="tts-keyboard-hint">
                    Tip: selain isyarat kamera, Anda juga bisa menekan tombol keyboard A–Y atau Backspace.
                </p>
            </section>
        </div>
    </main>
</body>

</html>
