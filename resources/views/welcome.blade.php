<!DOCTYPE html>
<html class="motion-safe:scroll-smooth" lang="id">

<head>
    <meta charset="utf-8" />
    <meta content="width=device-width, initial-scale=1.0" name="viewport" />
    <title>SapaIsyarat — Latihan Alfabet BISINDO Lewat Kamera</title>
    <meta name="description" content="Latih alfabet BISINDO A–Y dan gestur dasar lewat kamera. Coba langsung tanpa membuat akun." />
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

            <nav aria-label="Navigasi utama" class="hidden items-center gap-7 lg:flex">
                <a class="text-sm font-medium text-muted transition-colors hover:text-ink" href="#cakupan">Alfabet &amp; Gestur</a>
                <a class="text-sm font-medium text-muted transition-colors hover:text-ink" href="#cara-kerja">Cara latihan</a>
                <a class="text-sm font-medium text-muted transition-colors hover:text-ink" href="#faq">Pertanyaan</a>
                <a class="text-sm font-medium text-accent transition-colors hover:text-accent-hover" href="{{ route('lab.tts') }}">TTS Isyarat</a>
            </nav>

            <div class="flex items-center gap-2">
                @auth
                    <a class="hidden rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent md:inline-flex"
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
                <a class="hidden min-h-10 items-center gap-2 rounded-lg bg-accent px-3 py-2 min-[360px]:inline-flex sm:px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                    href="{{ route('lab') }}">
                    <span>Mulai latihan</span>
                    <span aria-hidden="true">&rarr;</span>
                </a>
                <button type="button" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav"
                    aria-label="Buka menu navigasi"
                    class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden">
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
                href="#cakupan">Alfabet &amp; Gestur</a>
            <a class="block rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
                href="#cara-kerja">Cara latihan</a>
            <a class="block rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
                href="#faq">Pertanyaan</a>
            <a class="block rounded-md px-3 py-2 text-sm font-medium text-accent transition-colors hover:bg-canvas"
                href="{{ route('lab.tts') }}">TTS Isyarat</a>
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
        <section aria-labelledby="hero-title" class="bg-[#103A2D] text-white">
            <div class="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-14 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8 lg:py-20">
                <div>
                    <h1 id="hero-title" class="max-w-2xl font-headline text-[clamp(2.65rem,6vw,4.65rem)] leading-[1.06] font-extrabold tracking-[-0.045em]">
                        Belajar alfabet <span class="text-[#D5EC9A]">BISINDO</span> lewat kamera.
                    </h1>
                    <p class="mt-5 max-w-xl text-base leading-relaxed text-[#E1EBE3] sm:text-lg">
                        Coba 25 huruf A–Y dan 9 gestur dasar. Tunjukkan isyarat ke kamera untuk melihat hasil deteksinya langsung.
                    </p>

                    <div class="mt-8 flex flex-wrap gap-3">
                        <a class="inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#D5EC9A] px-5 text-sm font-bold text-[#103A2D] transition-colors hover:bg-[#E5F4C0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                            href="{{ route('lab') }}">
                            Mulai latihan <span aria-hidden="true">&rarr;</span>
                        </a>
                        <a class="inline-flex min-h-12 items-center rounded-xl border border-white/35 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                            href="#cakupan">Lihat alfabet A–Y</a>
                    </div>

                    <p class="mt-5 text-sm text-[#E1EBE3]">Bisa dicoba tanpa akun. Video diproses di perangkat Anda.</p>
                </div>

                <section aria-labelledby="preview-heading" class="min-w-0 rounded-3xl bg-[#FCFBF5] p-4 text-ink shadow-xl shadow-black/15 sm:p-6">
                    <div class="flex flex-wrap items-baseline justify-between gap-1">
                        <h2 id="preview-heading" class="font-headline text-lg font-bold">Contoh isyarat</h2>
                        <p class="text-sm text-muted">Pilih isyarat di bawah</p>
                    </div>
                    <div class="mt-4 grid items-center gap-4 min-[420px]:grid-cols-[1fr_1fr] sm:gap-5">
                        <div class="mx-auto aspect-square w-full max-w-52 overflow-hidden rounded-2xl border border-border bg-surface">
                            <img id="preview-photo" class="h-full w-full object-contain p-3"
                                src="{{ asset('images/bisindo/l.png') }}"
                                alt="Pose tangan membentuk huruf L pada alfabet BISINDO" width="340" height="280" />
                            <svg id="preview-hand-svg" aria-hidden="true" class="hidden h-full w-full bg-[#111C18] p-3"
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
                        </div>
                        <div>
                            <div aria-live="polite" aria-atomic="true">
                                <p class="text-sm font-semibold text-accent" id="preview-mode-tag">Alfabet BISINDO</p>
                                <p class="mt-1 font-headline text-2xl font-extrabold tracking-tight" id="preview-title">Huruf L</p>
                                <p class="mt-2 text-sm leading-relaxed text-muted" id="preview-desc">
                                    Rentangkan ibu jari ke samping dan arahkan telunjuk ke atas.
                                </p>
                            </div>
                            <button type="button" id="speak-preview" hidden
                                class="mt-3 min-h-10 rounded-lg border border-border px-3 text-sm font-semibold text-accent transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                                Bacakan contoh
                            </button>
                        </div>
                    </div>
                    <div class="mt-4 flex flex-wrap gap-2 border-t border-border pt-4" role="group" aria-label="Pilih contoh isyarat">
                        @foreach (['l' => 'Huruf L', 'halo' => 'Halo', 'bagus' => 'Bagus', 'damai' => 'Damai (V)', 'sayang' => 'Sayang'] as $key => $label)
                            <button type="button" data-preview="{{ $key }}" aria-pressed="{{ $key === 'l' ? 'true' : 'false' }}"
                                class="preview-chip min-h-10 rounded-xl border border-border px-3 text-sm font-semibold text-ink transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent">
                                {{ $label }}
                            </button>
                        @endforeach
                    </div>
                </section>
            </div>
        </section>

        <!-- Real BISINDO & Gesture Coverage Matrix -->
        <section class="scroll-mt-16 border-b border-border bg-surface py-14 lg:py-18" id="cakupan">
            <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div class="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div class="max-w-2xl space-y-2">
                        <h2 class="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                            Alfabet dan gestur yang bisa dilatih
                        </h2>
                        <p class="text-sm leading-relaxed text-muted sm:text-base">
                            Latih huruf satu tangan, dua tangan, dan gerakan dinamis berdasarkan poster alfabet BISINDO GERKATIN Solo.
                        </p>
                    </div>
                    <a class="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                        href="{{ route('lab') }}">
                        <span>Coba dengan kamera</span>
                        <span aria-hidden="true">&rarr;</span>
                    </a>
                </div>

                <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <!-- BISINDO A-Z Grid -->
                    <div class="rounded-xl border border-border bg-canvas p-6 lg:col-span-8">
                        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
                            <h3 class="font-headline text-base font-bold text-ink">Alfabet BISINDO (A–Y)</h3>
                            <div class="flex flex-wrap gap-3 font-label text-[11px] text-muted">
                                <span class="inline-flex items-center gap-1.5"><span
                                        class="h-2.5 w-2.5 rounded-sm bg-accent"></span>1 Tangan (6)</span>
                                <span class="inline-flex items-center gap-1.5"><span
                                        class="h-2.5 w-2.5 rounded-sm border border-accent bg-accent-soft"></span>2 Tangan
                                    (17)</span>
                                <span class="inline-flex items-center gap-1.5"><span
                                        class="h-2.5 w-2.5 rounded-sm bg-ochre"></span>Dinamis (2)</span>
                                <span class="inline-flex items-center gap-1.5"><span
                                        class="h-2.5 w-2.5 rounded-sm bg-border"></span>Belum tersedia (Z)</span>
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
                            Huruf <strong>Z</strong> belum didukung karena model hanya melacak sendi
                            pergelangan hingga ujung jari, belum mencakup posisi siku.
                        </p>
                    </div>

                    <!-- 9 Basic Gestures -->
                    <div class="rounded-xl border border-border bg-canvas p-6 lg:col-span-4">
                        <h3 class="font-headline text-base font-bold text-ink">9 Gestur Kombinasi Jari</h3>
                        <p class="mt-1 text-xs text-muted">Contoh kombinasi satu tangan yang dapat dikenali kamera.
                        </p>

                        <ul class="mt-4 grid grid-cols-2 gap-2 text-xs">
                            @foreach (['Halo' => '5 jari', 'Bagus' => 'Jempol', 'Kepalan' => '0 jari', 'Tunjuk' => 'Telunjuk', 'Damai' => '2 jari (V)', 'Tiga' => '3 jari', 'Empat' => '4 jari', 'Panggil' => 'Shaka', 'Sayang' => 'ILY'] as $nama => $ket)
                                <li
                                    class="flex flex-wrap items-baseline justify-between gap-x-2 rounded-lg border border-border bg-surface px-2.5 py-2">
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
        <section class="scroll-mt-16 border-b border-border bg-canvas py-14 lg:py-18" id="cara-kerja">
            <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div class="mb-10 max-w-2xl space-y-2">
                    <h2 class="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                        Cara mulai latihan
                    </h2>
                </div>

                <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div class="rounded-xl border border-border bg-surface p-6">
                        <h3 class="font-headline text-lg font-bold text-ink">Nyalakan kamera</h3>
                        <p class="mt-2 text-sm leading-relaxed text-muted">
                            Buka Lab dan izinkan akses kamera. Posisikan tangan di dalam bingkai dengan pencahayaan yang cukup.
                        </p>
                    </div>
                    <div class="rounded-xl border border-border bg-surface p-6">
                        <h3 class="font-headline text-lg font-bold text-ink">Pilih mode latihan</h3>
                        <p class="mt-2 text-sm leading-relaxed text-muted">
                            Pilih alfabet BISINDO untuk berlatih huruf atau Kombinasi Jari untuk mencoba gestur dasar.
                        </p>
                    </div>
                    <div class="rounded-xl border border-border bg-surface p-6">
                        <h3 class="font-headline text-lg font-bold text-ink">Coba isyarat dan lihat hasilnya</h3>
                        <p class="mt-2 text-sm leading-relaxed text-muted">
                            Tunjukkan isyarat dan lihat hasil deteksi. Gunakan Tantangan Isyarat di Lab untuk berlatih dengan target.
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
                            Izin kamera, penyimpanan data, dan perangkat yang didukung.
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
                                Video tetap di perangkat Anda. Saat masuk, aplikasi dapat menyimpan statistik latihan ke akun Anda.
                                Jika Anda memilih <strong>Simpan ke Akun</strong> di alat rekam, yang dikirim adalah koordinat tangan.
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
                <span>Latihan alfabet BISINDO</span>
            </div>
            <div class="flex items-center gap-6 font-label text-xs">
                <a class="transition-colors hover:text-ink" href="{{ route('lab') }}">Buka Lab</a>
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
                tag: "Alfabet BISINDO",
                title: "Huruf L",
                desc: "Rentangkan ibu jari ke samping dan arahkan telunjuk ke atas.",
                speech: "Huruf L",
                fingers: ["jempol", "telunjuk"]
            }
        };

        const previewButtons = document.querySelectorAll(".preview-chip");
        const previewPhoto = document.getElementById("preview-photo");
        const previewDiagram = document.getElementById("preview-hand-svg");
        let activePreviewKey = "l";

        function renderPreview(key) {
            const state = previewStates[key];
            activePreviewKey = key;

            document.getElementById("preview-mode-tag").textContent = state.tag;
            document.getElementById("preview-title").textContent = state.title;
            document.getElementById("preview-desc").textContent = state.desc;

            const showPhoto = key === "l";
            previewPhoto.classList.toggle("hidden", !showPhoto);
            previewDiagram.classList.toggle("hidden", showPhoto);

            previewDiagram.querySelectorAll("[id^='finger-']").forEach((fingerGroup) => {
                const isOpen = state.fingers.includes(fingerGroup.id.slice("finger-".length));
                fingerGroup.setAttribute("stroke", isOpen ? "#34D399" : "#244337");
                fingerGroup.setAttribute("opacity", isOpen ? "1" : "0.4");
            });

            previewButtons.forEach((button) => {
                button.setAttribute("aria-pressed", String(button.dataset.preview === key));
            });
        }

        previewButtons.forEach((button) => {
            button.addEventListener("click", () => renderPreview(button.dataset.preview));
        });

        const speakPreviewButton = document.getElementById("speak-preview");
        if ("speechSynthesis" in window) {
            speakPreviewButton.hidden = false;
            speakPreviewButton.addEventListener("click", () => {
                const utterance = new SpeechSynthesisUtterance(previewStates[activePreviewKey].speech);
                utterance.lang = "id-ID";
                window.speechSynthesis.cancel();
                window.speechSynthesis.speak(utterance);
            });
        }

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
