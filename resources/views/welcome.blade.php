<!DOCTYPE html>
<html class="scroll-smooth" lang="id">

<head>
    <meta charset="utf-8" />
    <meta content="width=device-width, initial-scale=1.0" name="viewport" />
    <title>SapaIsyarat — Penerjemah BISINDO &amp; Gestur Tangan di Browser</title>
    <link rel="icon" href="data:," />
    <link href="https://fonts.googleapis.com" rel="preconnect" />
    <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect" />
    <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&amp;family=JetBrains+Mono:wght@400;500&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=swap"
        rel="stylesheet" />
    @vite(['resources/css/app.css'])
</head>

<body id="top" class="bg-canvas text-ink font-body antialiased selection:bg-accent/15 selection:text-ink">
    <header class="sticky top-0 z-50 border-b border-border bg-canvas/90 backdrop-blur-md">
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <a class="inline-flex items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                href="#top">
                <svg aria-hidden="true" class="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg">
                    <path d="M7.5 12.5V6.75a1.25 1.25 0 0 1 2.5 0V11" stroke="currentColor" stroke-linecap="round"
                        stroke-width="1.75" />
                    <path d="M10 11V5.25a1.25 1.25 0 0 1 2.5 0V11" stroke="currentColor" stroke-linecap="round"
                        stroke-width="1.75" />
                    <path d="M12.5 11V6.25a1.25 1.25 0 0 1 2.5 0V12" stroke="currentColor" stroke-linecap="round"
                        stroke-width="1.75" />
                    <path d="M15 12V8.75a1.25 1.25 0 0 1 2.5 0v5.5a5.25 5.25 0 0 1-5.25 5.25h-1.1a5.25 5.25 0 0 1-4.5-2.54l-2.1-3.48a1.25 1.25 0 0 1 2.08-1.38L7.5 13.5"
                        stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" />
                </svg>
                <span class="font-headline text-lg font-bold tracking-tight text-ink">SapaIsyarat</span>
            </a>

            <nav aria-label="Navigasi utama" class="hidden items-center gap-7 md:flex">
                <a class="text-sm font-medium text-muted transition-colors hover:text-ink" href="#cakupan">Cakupan
                    Isyarat</a>
                <a class="text-sm font-medium text-muted transition-colors hover:text-ink" href="#cara-kerja">Cara
                    Kerja</a>
                <a class="text-sm font-medium text-muted transition-colors hover:text-ink" href="#faq">Pertanyaan</a>
            </nav>

            <div class="flex items-center gap-2">
                @auth
                    <a class="hidden rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent sm:inline-flex"
                        href="{{ route('dashboard') }}">
                        Dashboard
                    </a>
                @else
                    <a class="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink sm:inline-flex"
                        href="{{ route('login') }}">
                        Masuk
                    </a>
                    <a class="hidden rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent sm:inline-flex"
                        href="{{ route('register') }}">
                        Daftar
                    </a>
                @endauth
                <a class="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                    href="{{ route('lab') }}">
                    <span>Buka Kamera</span>
                    <span aria-hidden="true">&rarr;</span>
                </a>
                <button type="button" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav"
                    aria-label="Buka menu navigasi"
                    class="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent md:hidden">
                    <svg aria-hidden="true" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.75"
                        viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                    </svg>
                </button>
            </div>
        </div>

        <nav id="mobile-nav" aria-label="Navigasi seluler"
            class="hidden space-y-1 border-t border-border bg-surface px-4 py-3 md:hidden">
            <a class="block rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
                href="#cakupan">Cakupan Isyarat</a>
            <a class="block rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
                href="#cara-kerja">Cara Kerja</a>
            <a class="block rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
                href="#faq">Pertanyaan</a>
            @auth
                <a class="block rounded-md px-3 py-2 text-sm font-medium text-accent transition-colors hover:bg-canvas"
                    href="{{ route('dashboard') }}">Dashboard</a>
            @else
                <a class="block rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
                    href="{{ route('login') }}">Masuk</a>
                <a class="block rounded-md px-3 py-2 text-sm font-medium text-accent transition-colors hover:bg-canvas"
                    href="{{ route('register') }}">Daftar</a>
            @endauth
        </nav>
    </header>

    <main>
        <!-- Hero: Editorial Split + Interactive Landmark Preview -->
        <section class="border-b border-border py-14 lg:py-20">
            <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div class="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
                    <div class="space-y-6 pt-2 lg:col-span-6">
                        <div
                            class="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-label text-xs text-muted">
                            <span class="h-2 w-2 rounded-full bg-accent" aria-hidden="true"></span>
                            <span>BISINDO A–Y &amp; 9 Gestur · 100% Lokal di Browser</span>
                        </div>

                        <h1
                            class="font-headline text-3xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-4xl lg:text-[2.85rem]">
                            Penerjemah bahasa isyarat BISINDO langsung dari kamera peramban.
                        </h1>

                        <p class="max-w-[58ch] text-base leading-relaxed text-muted sm:text-lg">
                            SapaIsyarat memetakan 21 titik sendi pada masing-masing tangan menggunakan MediaPipe Hand
                            Landmarker, mengenali 25 huruf alfabet BISINDO dan 9 gestur dasar secara real-time, lalu
                            membacakannya lewat suara Indonesia—tanpa mengirim video ke server.
                        </p>

                        <div class="flex flex-wrap items-center gap-4 pt-1">
                            <a class="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                                href="{{ route('lab') }}">
                                <span>Mulai Deteksi Kamera</span>
                                <span aria-hidden="true">&rarr;</span>
                            </a>
                            <a class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                                href="#cakupan">
                                <span>Lihat daftar huruf A–Y</span>
                            </a>
                        </div>

                        <dl class="grid grid-cols-3 gap-4 border-t border-border pt-6">
                            <div>
                                <dt class="font-label text-[11px] uppercase tracking-wider text-muted">Alfabet</dt>
                                <dd class="mt-1 font-headline text-xl font-bold text-ink">25 Huruf</dd>
                                <dd class="text-xs text-muted">A–Y (GERKATIN Solo)</dd>
                            </div>
                            <div>
                                <dt class="font-label text-[11px] uppercase tracking-wider text-muted">Pelacakan</dt>
                                <dd class="mt-1 font-headline text-xl font-bold text-ink">42 Titik</dd>
                                <dd class="text-xs text-muted">21 sendi × 2 tangan</dd>
                            </div>
                            <div>
                                <dt class="font-label text-[11px] uppercase tracking-wider text-muted">Privasi</dt>
                                <dd class="mt-1 font-headline text-xl font-bold text-ink">0 Byte</dd>
                                <dd class="text-xs text-muted">Video keluar perangkat</dd>
                            </div>
                        </dl>
                    </div>

                    <!-- Interactive Landmark & Gesture Preview -->
                    <div class="lg:col-span-6">
                        <div class="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
                            <div
                                class="flex items-center justify-between border-b border-border bg-paper/60 px-4 py-3">
                                <span class="font-label text-xs font-medium text-ink">Pratinjau Sendi &amp;
                                    Klasifikasi</span>
                                <span class="font-label text-[11px] text-muted">Pilih contoh di bawah</span>
                            </div>

                            <!-- Technical SVG Hand Skeleton Diagram -->
                            <div class="relative bg-[#111C18] px-6 py-7 text-[#E7EFEA]">
                                <div class="flex flex-col items-center justify-between gap-6 sm:flex-row">
                                    <svg id="preview-hand-svg" aria-hidden="true" class="h-52 w-52 shrink-0"
                                        viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <!-- Palm connections -->
                                        <g stroke="#2E5A49" stroke-width="2" stroke-linecap="round">
                                            <line x1="110" y1="190" x2="72" y2="160" />
                                            <line x1="110" y1="190" x2="90" y2="118" />
                                            <line x1="110" y1="190" x2="112" y2="112" />
                                            <line x1="110" y1="190" x2="134" y2="118" />
                                            <line x1="110" y1="190" x2="154" y2="130" />
                                            <line x1="72" y1="160" x2="90" y2="118" />
                                            <line x1="90" y1="118" x2="112" y2="112" />
                                            <line x1="112" y1="112" x2="134" y2="118" />
                                            <line x1="134" y1="118" x2="154" y2="130" />
                                        </g>
                                        <!-- Finger bone segments (highlighted via JS) -->
                                        <g id="finger-jempol" stroke="#5E8F7B" stroke-width="3"
                                            stroke-linecap="round">
                                            <line x1="72" y1="160" x2="50" y2="136" />
                                            <line x1="50" y1="136" x2="36" y2="112" />
                                            <circle cx="72" cy="160" r="4" fill="#99C2BC" stroke="none" />
                                            <circle cx="50" cy="136" r="4" fill="#99C2BC" stroke="none" />
                                            <circle cx="36" cy="112" r="4.5" fill="#F59E0B" stroke="none" />
                                        </g>
                                        <g id="finger-telunjuk" stroke="#5E8F7B" stroke-width="3"
                                            stroke-linecap="round">
                                            <line x1="90" y1="118" x2="84" y2="86" />
                                            <line x1="84" y1="86" x2="80" y2="58" />
                                            <line x1="80" y1="58" x2="77" y2="34" />
                                            <circle cx="90" cy="118" r="4" fill="#99C2BC" stroke="none" />
                                            <circle cx="84" cy="86" r="3.5" fill="#99C2BC" stroke="none" />
                                            <circle cx="80" cy="58" r="3.5" fill="#99C2BC" stroke="none" />
                                            <circle cx="77" cy="34" r="4.5" fill="#F59E0B" stroke="none" />
                                        </g>
                                        <g id="finger-tengah" stroke="#5E8F7B" stroke-width="3"
                                            stroke-linecap="round">
                                            <line x1="112" y1="112" x2="112" y2="78" />
                                            <line x1="112" y1="78" x2="112" y2="48" />
                                            <line x1="112" y1="48" x2="112" y2="22" />
                                            <circle cx="112" cy="112" r="4" fill="#99C2BC" stroke="none" />
                                            <circle cx="112" cy="78" r="3.5" fill="#99C2BC" stroke="none" />
                                            <circle cx="112" cy="48" r="3.5" fill="#99C2BC" stroke="none" />
                                            <circle cx="112" cy="22" r="4.5" fill="#F59E0B" stroke="none" />
                                        </g>
                                        <g id="finger-manis" stroke="#5E8F7B" stroke-width="3"
                                            stroke-linecap="round">
                                            <line x1="134" y1="118" x2="140" y2="86" />
                                            <line x1="140" y1="86" x2="144" y2="58" />
                                            <line x1="144" y1="58" x2="147" y2="36" />
                                            <circle cx="134" cy="118" r="4" fill="#99C2BC" stroke="none" />
                                            <circle cx="140" cy="86" r="3.5" fill="#99C2BC" stroke="none" />
                                            <circle cx="144" cy="58" r="3.5" fill="#99C2BC" stroke="none" />
                                            <circle cx="147" cy="36" r="4.5" fill="#F59E0B" stroke="none" />
                                        </g>
                                        <g id="finger-kelingking" stroke="#5E8F7B" stroke-width="3"
                                            stroke-linecap="round">
                                            <line x1="154" y1="130" x2="164" y2="104" />
                                            <line x1="164" y1="104" x2="171" y2="80" />
                                            <line x1="171" y1="80" x2="177" y2="58" />
                                            <circle cx="154" cy="130" r="4" fill="#99C2BC" stroke="none" />
                                            <circle cx="164" cy="104" r="3.5" fill="#99C2BC" stroke="none" />
                                            <circle cx="171" cy="80" r="3.5" fill="#99C2BC" stroke="none" />
                                            <circle cx="177" cy="58" r="4.5" fill="#F59E0B" stroke="none" />
                                        </g>
                                        <!-- Wrist 0 -->
                                        <circle cx="110" cy="190" r="5.5" fill="#E7EFEA" />
                                        <text x="120" y="194" fill="#99C2BC" font-family="JetBrains Mono, monospace"
                                            font-size="10">0 · Pergelangan</text>
                                    </svg>

                                    <div class="w-full space-y-4 sm:max-w-[230px]" aria-live="polite">
                                        <div>
                                            <span class="font-label text-[11px] uppercase tracking-wider text-[#99C2BC]"
                                                id="preview-mode-tag">Gestur Dasar</span>
                                            <p class="mt-1 font-headline text-2xl font-bold text-white"
                                                id="preview-title">Halo</p>
                                            <p class="mt-1 text-sm leading-relaxed text-[#CBD5E1]" id="preview-desc">
                                                Kelima jari terbuka penuh menghadap kamera.
                                            </p>
                                        </div>

                                        <div>
                                            <p class="mb-1.5 font-label text-[11px] text-[#99C2BC]">Jari aktif:</p>
                                            <div class="flex flex-wrap gap-1.5" id="preview-fingers"></div>
                                        </div>

                                        <button type="button" onclick="speakPreview()"
                                            class="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#2E5A49] bg-[#192D26] px-3 py-2 text-xs font-medium text-[#E7EFEA] transition-colors hover:border-[#5E8F7B] hover:bg-[#1E372E] focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                                            <svg aria-hidden="true" class="h-4 w-4" fill="none" stroke="currentColor"
                                                stroke-width="1.8" viewBox="0 0 24 24">
                                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                                                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                                            </svg>
                                            <span>Bacakan dengan Suara</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Selector strip -->
                            <div class="flex flex-wrap items-center justify-between gap-2 bg-surface px-4 py-3">
                                <div class="flex flex-wrap gap-1.5" role="group" aria-label="Pilih contoh isyarat">
                                    <button type="button" data-preview="halo"
                                        class="preview-chip rounded-md border border-accent bg-accent-soft px-2.5 py-1 font-label text-xs font-medium text-accent">
                                        Halo
                                    </button>
                                    <button type="button" data-preview="bagus"
                                        class="preview-chip rounded-md border border-border bg-canvas px-2.5 py-1 font-label text-xs font-medium text-muted hover:text-ink">
                                        Bagus
                                    </button>
                                    <button type="button" data-preview="damai"
                                        class="preview-chip rounded-md border border-border bg-canvas px-2.5 py-1 font-label text-xs font-medium text-muted hover:text-ink">
                                        Damai (V)
                                    </button>
                                    <button type="button" data-preview="sayang"
                                        class="preview-chip rounded-md border border-border bg-canvas px-2.5 py-1 font-label text-xs font-medium text-muted hover:text-ink">
                                        Sayang
                                    </button>
                                    <button type="button" data-preview="l"
                                        class="preview-chip rounded-md border border-border bg-canvas px-2.5 py-1 font-label text-xs font-medium text-muted hover:text-ink">
                                        Huruf L
                                    </button>
                                </div>
                                <a class="font-label text-xs font-medium text-accent hover:underline"
                                    href="{{ route('lab') }}">Uji langsung &rarr;</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Real BISINDO & Gesture Coverage Matrix -->
        <section class="border-b border-border bg-surface py-16 lg:py-20" id="cakupan">
            <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div class="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div class="max-w-2xl space-y-2">
                        <h2 class="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                            Cakupan alfabet BISINDO &amp; gestur saat ini
                        </h2>
                        <p class="text-sm leading-relaxed text-muted sm:text-base">
                            Mengacu pada poster alfabet BISINDO GERKATIN Solo. Klasifikasi dijalankan berbasis geometri
                            sendi tangan dengan skor keyakinan per frame.
                        </p>
                    </div>
                    <a class="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                        href="{{ route('lab') }}">
                        <span>Coba di Kamera</span>
                        <span aria-hidden="true">&rarr;</span>
                    </a>
                </div>

                <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <!-- BISINDO A-Z Grid -->
                    <div class="rounded-xl border border-border bg-canvas p-6 lg:col-span-8">
                        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
                            <h3 class="font-headline text-base font-bold text-ink">Alfabet BISINDO (A–Z)</h3>
                            <div class="flex flex-wrap gap-3 font-label text-[11px] text-muted">
                                <span class="inline-flex items-center gap-1.5"><span
                                        class="h-2.5 w-2.5 rounded-sm bg-accent"></span>1 Tangan (6)</span>
                                <span class="inline-flex items-center gap-1.5"><span
                                        class="h-2.5 w-2.5 rounded-sm border border-accent bg-accent-soft"></span>2 Tangan
                                    (17)</span>
                                <span class="inline-flex items-center gap-1.5"><span
                                        class="h-2.5 w-2.5 rounded-sm bg-ochre"></span>Dinamis (2)</span>
                                <span class="inline-flex items-center gap-1.5"><span
                                        class="h-2.5 w-2.5 rounded-sm bg-border"></span>Belum (Z)</span>
                            </div>
                        </div>

                        <div class="grid grid-cols-6 gap-2 sm:grid-cols-9 md:grid-cols-13">
                            @php
                                $satuTangan = ['C', 'I', 'L', 'O', 'U', 'V'];
                                $dinamis = ['J', 'R'];
                            @endphp
                            @foreach (range('A', 'Z') as $huruf)
                                @if ($huruf === 'Z')
                                    <div title="Z: Belum didukung (membutuhkan deteksi siku)"
                                        class="flex h-11 items-center justify-center rounded-lg border border-dashed border-border bg-paper/70 font-headline text-sm font-semibold text-muted/60">
                                        Z
                                    </div>
                                @elseif (in_array($huruf, $satuTangan, true))
                                    <div title="Huruf {{ $huruf }}: 1 tangan statis"
                                        class="flex h-11 items-center justify-center rounded-lg bg-accent font-headline text-sm font-bold text-white">
                                        {{ $huruf }}
                                    </div>
                                @elseif (in_array($huruf, $dinamis, true))
                                    <div title="Huruf {{ $huruf }}: Gerakan dinamis"
                                        class="flex h-11 items-center justify-center rounded-lg bg-ochre font-headline text-sm font-bold text-white">
                                        {{ $huruf }}
                                    </div>
                                @else
                                    <div title="Huruf {{ $huruf }}: 2 tangan statis"
                                        class="flex h-11 items-center justify-center rounded-lg border border-accent/30 bg-accent-soft font-headline text-sm font-bold text-accent">
                                        {{ $huruf }}
                                    </div>
                                @endif
                            @endforeach
                        </div>

                        <p class="mt-4 text-xs leading-relaxed text-muted">
                            Catatan jujur: huruf <strong>Z</strong> belum didukung karena model hanya melacak sendi
                            pergelangan hingga ujung jari, belum mencakup posisi siku.
                        </p>
                    </div>

                    <!-- 9 Basic Gestures -->
                    <div class="rounded-xl border border-border bg-canvas p-6 lg:col-span-4">
                        <h3 class="font-headline text-base font-bold text-ink">9 Gestur Kombinasi Jari</h3>
                        <p class="mt-1 text-xs text-muted">Deteksi cepat satu tangan untuk sapaan &amp; isyarat dasar.
                        </p>

                        <ul class="mt-4 grid grid-cols-2 gap-2 text-xs">
                            @foreach (['Halo' => '5 jari', 'Bagus' => 'Jempol', 'Kepalan' => '0 jari', 'Tunjuk' => 'Telunjuk', 'Damai' => '2 jari (V)', 'Tiga' => '3 jari', 'Empat' => '4 jari', 'Panggil' => 'Shaka', 'Sayang' => 'ILY'] as $nama => $ket)
                                <li
                                    class="flex items-center justify-between rounded-lg border border-border bg-surface px-2.5 py-2">
                                    <span class="font-headline font-semibold text-ink">{{ $nama }}</span>
                                    <span class="font-label text-[11px] text-muted">{{ $ket }}</span>
                                </li>
                            @endforeach
                        </ul>
                    </div>
                </div>
            </div>
        </section>

        <!-- How It Works & Architecture -->
        <section class="border-b border-border bg-canvas py-16 lg:py-20" id="cara-kerja">
            <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div class="mb-10 max-w-2xl space-y-2">
                    <h2 class="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                        Bagaimana pemrosesan berjalan di browser
                    </h2>
                    <p class="text-sm leading-relaxed text-muted sm:text-base">
                        Seluruh pipeline—dari pengambilan frame kamera sampai pembacaan suara—dieksekusi di sisi
                        klien.
                    </p>
                </div>

                <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div class="rounded-xl border border-border bg-surface p-6">
                        <span class="font-label text-xs font-medium text-accent">01 · WebRTC</span>
                        <h3 class="mt-2 font-headline text-lg font-bold text-ink">Akses Kamera Lokal</h3>
                        <p class="mt-2 text-sm leading-relaxed text-muted">
                            Peramban meminta izin kamera melalui <span class="font-label text-xs">getUserMedia</span>.
                            Aliran video hanya digambar ke elemen video &amp; canvas lokal.
                        </p>
                    </div>
                    <div class="rounded-xl border border-border bg-surface p-6">
                        <span class="font-label text-xs font-medium text-accent">02 · MediaPipe WASM</span>
                        <h3 class="mt-2 font-headline text-lg font-bold text-ink">Ekstraksi 21 Sendi</h3>
                        <p class="mt-2 text-sm leading-relaxed text-muted">
                            Hand Landmarker memetakan 21 koordinat 3D per tangan, lengkap dengan fallback otomatis GPU ke
                            CPU agar tetap berjalan di perangkat ringan.
                        </p>
                    </div>
                    <div class="rounded-xl border border-border bg-surface p-6">
                        <span class="font-label text-xs font-medium text-accent">03 · Geometri &amp; Suara</span>
                        <h3 class="mt-2 font-headline text-lg font-bold text-ink">Klasifikasi &amp; Audio</h3>
                        <p class="mt-2 text-sm leading-relaxed text-muted">
                            Sudut jari, jarak antar titik, dan lintasan gerak dicocokkan ke aturan BISINDO/gestur,
                            lalu dapat dibacakan via Web Speech API (<span class="font-label text-xs">id-ID</span>).
                        </p>
                    </div>
                </div>
            </div>
        </section>

        <!-- FAQ (Native Disclosures) -->
        <section class="border-b border-border bg-surface py-16 lg:py-20" id="faq">
            <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div class="grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <div class="space-y-2 lg:col-span-4">
                        <h2 class="font-headline text-2xl font-bold tracking-tight text-ink">Pertanyaan umum</h2>
                        <p class="text-sm leading-relaxed text-muted">
                            Hal teknis yang sering ditanyakan sebelum membuka halaman kamera.
                        </p>
                    </div>

                    <div class="divide-y divide-border border-y border-border lg:col-span-8">
                        <details class="group py-4" open>
                            <summary
                                class="flex cursor-pointer list-none items-center justify-between gap-4 font-headline text-base font-semibold text-ink">
                                <span>Apakah video kamera direkam atau dikirim ke server?</span>
                                <span
                                    class="font-label text-sm text-muted transition-transform group-open:rotate-45">+</span>
                            </summary>
                            <p class="mt-2.5 text-sm leading-relaxed text-muted">
                                Tidak. Server Laravel hanya menyajikan halaman HTML dan aset statis. Model MediaPipe
                                dimuat dan dijalankan sepenuhnya di peramban perangkat Anda.
                            </p>
                        </details>

                        <details class="group py-4">
                            <summary
                                class="flex cursor-pointer list-none items-center justify-between gap-4 font-headline text-base font-semibold text-ink">
                                <span>Kenapa huruf Z belum tersedia di mode BISINDO?</span>
                                <span
                                    class="font-label text-sm text-muted transition-transform group-open:rotate-45">+</span>
                            </summary>
                            <p class="mt-2.5 text-sm leading-relaxed text-muted">
                                Dalam alfabet BISINDO GERKATIN Solo, huruf Z melibatkan gerakan lengan/siku, sedangkan
                                Hand Landmarker hanya melacak sendi dari pergelangan tangan hingga ujung jari.
                            </p>
                        </details>

                        <details class="group py-4">
                            <summary
                                class="flex cursor-pointer list-none items-center justify-between gap-4 font-headline text-base font-semibold text-ink">
                                <span>Peramban apa yang paling disarankan?</span>
                                <span
                                    class="font-label text-sm text-muted transition-transform group-open:rotate-45">+</span>
                            </summary>
                            <p class="mt-2.5 text-sm leading-relaxed text-muted">
                                Chrome, Edge, atau Firefox versi terbaru melalui <span
                                    class="font-label text-xs">localhost</span> atau koneksi <span
                                    class="font-label text-xs">HTTPS</span> agar izin kamera dan WebGL/WASM aktif.
                            </p>
                        </details>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <footer class="bg-canvas py-10 text-sm text-muted">
        <div
            class="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span class="font-headline font-bold text-ink">SapaIsyarat</span>
                <span aria-hidden="true">·</span>
                <span>Penerjemah BISINDO berbasis browser</span>
            </div>
            <div class="flex items-center gap-6 font-label text-xs">
                <a class="transition-colors hover:text-ink" href="{{ route('lab') }}">Kamera Penerjemah</a>
                <a class="transition-colors hover:text-ink" href="#cakupan">Cakupan A–Y</a>
                <span>© 2026</span>
            </div>
        </div>
    </footer>

    <script>
        const previewStates = {
            halo: {
                tag: "Gestur Dasar",
                title: "Halo",
                desc: "Kelima jari terbuka penuh menghadap kamera.",
                speech: "Halo",
                fingers: ["jempol", "telunjuk", "tengah", "manis", "kelingking"]
            },
            bagus: {
                tag: "Gestur Dasar",
                title: "Bagus",
                desc: "Hanya ibu jari yang terbuka lurus ke atas.",
                speech: "Bagus",
                fingers: ["jempol"]
            },
            damai: {
                tag: "Gestur Dasar · Juga Huruf V",
                title: "Damai (V)",
                desc: "Telunjuk dan jari tengah terbuka membentuk huruf V.",
                speech: "Damai",
                fingers: ["telunjuk", "tengah"]
            },
            sayang: {
                tag: "Gestur Dasar",
                title: "Sayang",
                desc: "Jempol, telunjuk, dan kelingking terbuka (isyarat ILY).",
                speech: "Sayang",
                fingers: ["jempol", "telunjuk", "kelingking"]
            },
            l: {
                tag: "Alfabet BISINDO · 1 Tangan",
                title: "Huruf L",
                desc: "Jempol mengarah ke samping dan telunjuk tegak ke atas.",
                speech: "Huruf L",
                fingers: ["jempol", "telunjuk"]
            }
        };

        const fingerLabels = {
            jempol: "Jempol",
            telunjuk: "Telunjuk",
            tengah: "Tengah",
            manis: "Manis",
            kelingking: "Kelingking"
        };

        let activePreviewKey = "halo";

        function renderPreview(key) {
            const state = previewStates[key];
            if (!state) return;
            activePreviewKey = key;

            document.getElementById("preview-mode-tag").textContent = state.tag;
            document.getElementById("preview-title").textContent = state.title;
            document.getElementById("preview-desc").textContent = state.desc;

            Object.keys(fingerLabels).forEach((finger) => {
                const isOpen = state.fingers.includes(finger);
                const svgGroup = document.getElementById(`finger-${finger}`);
                if (svgGroup) {
                    svgGroup.setAttribute("stroke", isOpen ? "#34D399" : "#244337");
                    svgGroup.setAttribute("opacity", isOpen ? "1" : "0.4");
                }
            });

            const container = document.getElementById("preview-fingers");
            container.innerHTML = "";
            Object.entries(fingerLabels).forEach(([finger, label]) => {
                const isOpen = state.fingers.includes(finger);
                const badge = document.createElement("span");
                badge.className = isOpen
                    ? "rounded px-2 py-0.5 font-label text-[11px] bg-[#1E4B3A] text-[#A7F3D0] border border-[#34D399]/40"
                    : "rounded px-2 py-0.5 font-label text-[11px] bg-[#16241F] text-[#6E8B7E] border border-[#244337]";
                badge.textContent = label;
                container.appendChild(badge);
            });

            document.querySelectorAll(".preview-chip").forEach((btn) => {
                const active = btn.dataset.preview === key;
                btn.className = active
                    ? "preview-chip rounded-md border border-accent bg-accent-soft px-2.5 py-1 font-label text-xs font-medium text-accent"
                    : "preview-chip rounded-md border border-border bg-canvas px-2.5 py-1 font-label text-xs font-medium text-muted hover:text-ink";
            });
        }

        function speakPreview() {
            if (!("speechSynthesis" in window)) return;
            const state = previewStates[activePreviewKey];
            const utterance = new SpeechSynthesisUtterance(state.speech);
            utterance.lang = "id-ID";
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
        }

        document.querySelectorAll(".preview-chip").forEach((btn) => {
            btn.addEventListener("click", () => renderPreview(btn.dataset.preview));
        });
        renderPreview("halo");

        const mobileMenuBtn = document.getElementById("mobile-menu-btn");
        const mobileNav = document.getElementById("mobile-nav");
        if (mobileMenuBtn && mobileNav) {
            mobileMenuBtn.addEventListener("click", () => {
                const isHidden = mobileNav.classList.toggle("hidden");
                mobileMenuBtn.setAttribute("aria-expanded", String(!isHidden));
            });

            mobileNav.querySelectorAll("a").forEach((link) => {
                link.addEventListener("click", () => {
                    mobileNav.classList.add("hidden");
                    mobileMenuBtn.setAttribute("aria-expanded", "false");
                });
            });
        }
    </script>
</body>

</html>
