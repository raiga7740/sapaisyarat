<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dashboard — SapaIsyarat</title>
    <link rel="icon" href="data:," />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        rel="stylesheet" />
    @vite(['resources/css/app.css'])
</head>

<body class="min-h-screen bg-canvas font-body text-ink antialiased selection:bg-accent/15 selection:text-ink">
    <header class="sticky top-0 z-40 border-b border-border bg-canvas/90 backdrop-blur-md">
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
            <div class="flex items-center gap-3">
                <a href="{{ route('home') }}"
                    class="inline-flex items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    <svg aria-hidden="true" class="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24"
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
                    <span class="font-headline text-lg font-bold tracking-tight text-ink">SapaIsyarat</span>
                </a>
                <span class="hidden text-border sm:inline" aria-hidden="true">/</span>
                <span class="hidden font-label text-xs text-muted sm:inline">Dashboard</span>
            </div>

            <nav aria-label="Navigasi dashboard" class="flex items-center gap-2 sm:gap-4">
                <a href="{{ route('lab') }}"
                    class="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-paper hover:text-ink sm:inline-flex">
                    Lab
                </a>
                <a href="{{ route('lab.tts') }}"
                    class="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-paper hover:text-ink sm:inline-flex">
                    TTS Isyarat
                </a>
                <a href="{{ route('lab.rekaman') }}"
                    class="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-paper hover:text-ink sm:inline-flex">
                    Rekam Landmark
                </a>
                <a href="{{ route('profile') }}"
                    class="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-paper hover:text-ink sm:inline-flex">
                    Pengaturan
                </a>

                <details id="mobileNavDetails" class="relative sm:hidden">
                    <summary
                        aria-label="Buka menu navigasi"
                        class="inline-flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent [&::-webkit-details-marker]:hidden">
                        <svg aria-hidden="true" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg">
                            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-linecap="round"
                                stroke-width="1.75" />
                        </svg>
                    </summary>
                    <div id="menuMobile"
                        class="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-border bg-surface p-2 shadow-lg">
                        <a href="{{ route('lab') }}"
                            class="block rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper">
                            Lab
                        </a>
                        <a href="{{ route('lab.tts') }}"
                            class="block rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper">
                            TTS Isyarat
                        </a>
                        <a href="{{ route('lab.rekaman') }}"
                            class="block rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper">
                            Rekam Landmark
                        </a>
                        <a href="{{ route('profile') }}"
                            class="block rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper">
                            Pengaturan
                        </a>
                    </div>
                </details>

                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit"
                        class="inline-flex items-center rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                        Keluar
                    </button>
                </form>
            </nav>
        </div>
    </header>

    <main class="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        @if (session('status'))
            <div class="rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm font-medium text-accent"
                role="status">
                {{ session('status') }}
            </div>
        @endif

        @php
            $hurufDikuasai = $statistik['hurufDikuasai'];
            $gesturDikuasai = $statistik['gesturDikuasai'];
            $jumlahHurufDikuasai = count(array_intersect(
                array_merge(...array_column($bisindoGroups, 'letters')),
                $hurufDikuasai
            ));
            $jumlahGesturDikuasai = count(array_intersect($basicGestures, $gesturDikuasai));
            $tantanganPerHuruf = $statistik['tantanganPerHuruf'];
            $jumlahHurufBenar = count(array_filter($tantanganPerHuruf, fn (array $hasil): bool => $hasil['benar'] > 0));
            $targetHarian = $statistik['targetHarian'];
            $persenTargetHarian = $targetHarian > 0
                ? min(100, (int) round(($statistik['diterimaHariIni'] / $targetHarian) * 100))
                : 0;
            $targetTercapai = $statistik['diterimaHariIni'] >= $targetHarian;
        @endphp

        <section aria-labelledby="dashboard-title"
            class="grid gap-6 rounded-3xl bg-[#103A2D] p-5 text-white sm:p-8 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-12">
            <div class="min-w-0">
                <h1 id="dashboard-title" class="font-headline text-3xl leading-tight font-extrabold tracking-tight wrap-anywhere sm:text-4xl">
                    Halo, {{ $user->name }}
                </h1>
                <p class="mt-3 max-w-lg text-sm leading-relaxed text-[#E1EBE3] sm:text-base">
                    {{ $statistik['total'] > 0 ? 'Lanjutkan latihan untuk menambah huruf dan gestur yang sudah Anda coba.' : 'Mulai dari satu huruf atau gestur untuk mencatat latihan pertama Anda.' }}
                </p>
                <div class="mt-6 flex flex-wrap gap-3">
                    <a href="{{ route('lab') }}"
                        class="inline-flex min-h-11 items-center gap-3 rounded-xl bg-[#D5EC9A] px-5 text-sm font-bold text-[#103A2D] transition-colors hover:bg-[#E5F4C0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                        {{ $statistik['total'] > 0 ? 'Lanjut latihan' : 'Mulai latihan' }}
                        <span aria-hidden="true">&rarr;</span>
                    </a>
                    <a href="#kamus-heading"
                        class="inline-flex min-h-11 items-center rounded-xl border border-white/35 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                        Buka kamus
                    </a>
                </div>
            </div>

            <div class="rounded-2xl bg-[#FCFBF5] p-5 text-ink">
                <h2 class="font-headline text-base font-bold" id="alphabet-progress-title">Progres alfabet BISINDO</h2>
                <div class="mt-2 flex flex-wrap items-baseline gap-x-2">
                    <span class="font-headline text-4xl font-extrabold text-accent">{{ $jumlahHurufBenar }}</span>
                    <span class="text-sm text-muted">dari {{ $totalLetters }} huruf dijawab benar dalam tantangan</span>
                </div>
                <div class="mt-3 h-2.5 overflow-hidden rounded-full bg-paper" role="progressbar"
                    aria-labelledby="alphabet-progress-title" aria-valuemin="0" aria-valuemax="{{ $totalLetters }}"
                    aria-valuenow="{{ $jumlahHurufBenar }}">
                    <div class="h-full rounded-full bg-accent"
                        style="width: {{ $totalLetters > 0 ? 100 * $jumlahHurufBenar / $totalLetters : 0 }}%"></div>
                </div>
                <p class="mt-3 text-sm text-muted">{{ $jumlahHurufDikuasai }} huruf dan {{ $jumlahGesturDikuasai }} gestur dasar pernah terdeteksi.</p>
                @if ($saranHuruf)
                    <p class="mt-3 text-sm text-muted">
                        Saran berikutnya
                        <a href="{{ route('lab', ['huruf' => $saranHuruf]) }}"
                            class="ml-1 font-semibold text-accent underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                            Latih huruf {{ $saranHuruf }}
                        </a>
                    </p>
                @endif
            </div>
        </section>

        <div class="grid gap-4 md:grid-cols-2">
            <div class="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
                <div>
                    <p class="text-sm font-semibold text-muted">Rangkaian latihan</p>
                    <p class="mt-1 font-headline text-xl font-bold text-ink">
                        {{ $statistik['streakHari'] > 0 ? $statistik['streakHari'].' hari beruntun' : 'Mulai hari ini' }}
                    </p>
                    <p class="mt-1 text-sm text-muted">
                        {{ $statistik['streakHari'] > 0 ? 'Pertahankan konsistensi latihan harian Anda.' : 'Satu deteksi yang diterima sudah dihitung sebagai latihan.' }}
                    </p>
                </div>
                <span
                    class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border {{ $statistik['streakHari'] > 0 ? 'border-accent/30 bg-accent-soft text-accent' : 'border-border bg-canvas text-muted' }} font-headline text-lg font-bold"
                    aria-label="{{ $statistik['streakHari'] }} hari beruntun">
                    {{ $statistik['streakHari'] }}
                </span>
            </div>

            <div class="rounded-2xl border border-border bg-surface p-5">
                <div class="flex items-center justify-between gap-2">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Target Harian</p>
                    <span class="font-label text-xs font-medium {{ $targetTercapai ? 'text-accent' : 'text-muted' }}">
                        {{ $statistik['diterimaHariIni'] }} / {{ $targetHarian }} deteksi diterima
                    </span>
                </div>
                <div class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-paper"
                    role="progressbar"
                    aria-label="Progres target harian"
                    aria-valuenow="{{ $persenTargetHarian }}"
                    aria-valuemin="0"
                    aria-valuemax="100">
                    <div class="h-full rounded-full bg-accent transition-all duration-300"
                        style="width: {{ $persenTargetHarian }}%"></div>
                </div>
                <p class="mt-2 text-xs {{ $targetTercapai ? 'font-medium text-accent' : 'text-muted' }}">
                    {{ $targetTercapai ? 'Target hari ini tercapai!' : ($targetHarian - $statistik['diterimaHariIni']).' deteksi diterima lagi untuk mencapai target hari ini.' }}
                </p>
            </div>
        </div>

        <section class="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div class="space-y-4 rounded-2xl border border-border bg-surface p-6 lg:col-span-8">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 id="kamus-heading" class="scroll-mt-20 font-headline text-xl font-bold text-ink">Kamus Referensi BISINDO (A–Y)</h2>
                        <p class="text-xs text-muted">Pilih huruf untuk melihat posisi tangan dan mulai latihan. Huruf yang sudah dipraktikkan ditandai hijau.</p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="rounded-full border border-accent/20 bg-accent-soft px-3 py-1 font-label text-xs font-medium text-accent">
                            {{ $jumlahHurufDikuasai }} / {{ $totalLetters }} Pernah Terdeteksi
                        </span>
                        <span class="rounded-full bg-paper px-3 py-1 font-label text-xs font-medium text-muted">
                            {{ $totalLetters }} Huruf Aktif
                        </span>
                    </div>
                </div>

                @php
                    $defaultPreviewLetter = 'A';
                    $defaultPreviewGroup = collect($bisindoGroups)->first(fn ($g) => in_array($defaultPreviewLetter, $g['letters'], true))['label'] ?? 'BISINDO';
                    $defaultPreviewMastered = in_array($defaultPreviewLetter, $hurufDikuasai, true);
                    $defaultChallenge = $tantanganPerHuruf[$defaultPreviewLetter] ?? null;
                @endphp
                <div id="bisindoPreviewPanel"
                    class="flex flex-col items-center gap-4 rounded-xl border border-border bg-canvas/80 p-4 sm:flex-row sm:items-center">
                    <div class="flex h-32 w-40 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white p-1.5 shadow-sm">
                        <img id="bisindoPreviewImage"
                            src="{{ asset('images/bisindo/'.strtolower($defaultPreviewLetter).'.png') }}"
                            alt="Isyarat tangan BISINDO huruf {{ $defaultPreviewLetter }}"
                            class="h-full w-full object-contain" />
                    </div>
                    <div class="min-w-0 flex-1 space-y-1.5 text-center sm:text-left">
                        <div class="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                            <span id="bisindoPreviewTitle" class="font-headline text-xl font-bold text-ink">
                                Huruf {{ $defaultPreviewLetter }}
                            </span>
                            <span id="bisindoPreviewBadge"
                                class="rounded-full border px-2.5 py-0.5 font-label text-[11px] font-medium {{ $defaultPreviewMastered ? 'border-accent/30 bg-accent-soft text-accent' : 'border-border bg-surface text-muted' }}">
                                {{ $defaultPreviewMastered ? 'Sudah dipraktikkan' : 'Belum dipraktikkan' }}
                            </span>
                        </div>
                        <p id="bisindoPreviewGroup" class="text-xs font-medium text-muted">
                            {{ $defaultPreviewGroup }}
                        </p>
                        <p id="bisindoPreviewChallenge" class="text-sm font-semibold text-ink" aria-live="polite">
                            @if ($defaultChallenge)
                                {{ $defaultChallenge['benar'] }} benar dari {{ $defaultChallenge['percobaan'] }} percobaan tantangan
                            @else
                                Belum ada percobaan tantangan.
                            @endif
                        </p>
                        <p class="text-xs text-muted">
                            Referensi dari poster alfabet BISINDO GERKATIN Solo.
                        </p>
                        <a id="bisindoPracticeLink" href="{{ route('lab', ['huruf' => $defaultPreviewLetter]) }}"
                            class="mt-2 inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent px-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                            <span id="bisindoPracticeLabel">Latih huruf {{ $defaultPreviewLetter }}</span>
                            <span aria-hidden="true">&rarr;</span>
                        </a>
                    </div>
                </div>

                <x-panduan-gerak id="dictionaryMotionGuide" />

                <div class="space-y-4">
                    @foreach ($bisindoGroups as $group)
                        <div class="rounded-xl border border-border bg-canvas/60 p-4">
                            <div class="mb-2.5 flex items-center justify-between">
                                <h3 class="text-sm font-semibold text-ink">{{ $group['label'] }}</h3>
                                <span class="font-label text-xs text-muted">{{ $group['count'] }} huruf</span>
                            </div>
                            <div class="flex flex-wrap gap-1.5">
                                @foreach ($group['letters'] as $letter)
                                    @php
                                        $dikuasai = in_array($letter, $hurufDikuasai, true);
                                        $isSelected = $letter === $defaultPreviewLetter;
                                        $hasilTantangan = $tantanganPerHuruf[$letter] ?? null;
                                    @endphp
                                    <button
                                        type="button"
                                        data-bisindo-letter="{{ $letter }}"
                                        data-bisindo-practice-url="{{ route('lab', ['huruf' => $letter]) }}"
                                        data-bisindo-image="{{ asset('images/bisindo/'.strtolower($letter).'.png') }}"
                                        data-bisindo-group="{{ $group['label'] }}"
                                        data-bisindo-mastered="{{ $dikuasai ? '1' : '0' }}"
                                        data-bisindo-correct="{{ $hasilTantangan['benar'] ?? 0 }}"
                                        data-bisindo-attempts="{{ $hasilTantangan['percobaan'] ?? 0 }}"
                                        aria-pressed="{{ $isSelected ? 'true' : 'false' }}"
                                        title="{{ $dikuasai ? 'Sudah dipraktikkan' : 'Belum dipraktikkan' }}"
                                        class="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border font-label text-xs transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent {{ $dikuasai ? 'border-accent bg-accent-soft font-semibold text-accent hover:bg-accent hover:text-white' : 'border-border bg-surface font-medium text-ink hover:border-accent hover:text-accent' }} {{ $isSelected ? 'ring-2 ring-accent ring-offset-1' : '' }}">
                                        {{ $letter }}
                                    </button>
                                @endforeach
                            </div>
                        </div>
                    @endforeach
                </div>

                <div class="rounded-xl border border-border bg-canvas/60 p-4">
                    <div class="mb-2.5 flex items-center justify-between">
                        <h3 class="text-sm font-semibold text-ink">{{ count($basicGestures) }} Gestur Dasar</h3>
                        <span class="font-label text-xs text-muted">{{ $jumlahGesturDikuasai }} / {{ count($basicGestures) }} pernah terdeteksi</span>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        @foreach ($basicGestures as $gesture)
                            @php $gesturSudah = in_array($gesture, $gesturDikuasai, true); @endphp
                            <span
                                title="{{ $gesturSudah ? 'Sudah dipraktikkan' : 'Belum dipraktikkan' }}"
                                class="rounded-lg border px-2.5 py-1 text-xs font-medium {{ $gesturSudah ? 'border-accent bg-accent-soft text-accent' : 'border-border bg-surface text-ink' }}">
                                {{ $gesture }}
                            </span>
                        @endforeach
                    </div>
                </div>
            </div>

            <aside class="space-y-4 lg:col-span-4">
                <div class="rounded-2xl border border-border bg-surface p-6">
                    <h2 class="font-headline text-lg font-bold text-ink">Panduan Cepat Kamera</h2>
                    <ul class="mt-3 list-disc space-y-2 pl-4 text-sm text-muted">
                        <li>Pastikan pencahayaan merata dari depan agar sendi jari terbaca jelas.</li>
                        <li>Posisikan kedua tangan di dalam bingkai untuk huruf statis 2 tangan.</li>
                        <li>Gunakan <a href="{{ route('lab.rekaman') }}" class="font-semibold text-accent underline">Rekam Landmark</a> untuk menyimpan sampel pose.</li>
                    </ul>
                </div>

                <div class="rounded-2xl border border-border bg-paper/60 p-6">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Info Akun</p>
                    <p class="mt-2 text-sm font-semibold text-ink">{{ $user->name }}</p>
                    <p class="text-xs text-muted">{{ $user->email }}</p>
                    <a href="{{ route('profile') }}"
                        class="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
                        <span>Ubah profil &amp; preferensi</span>
                        <span aria-hidden="true">&rarr;</span>
                    </a>
                </div>
            </aside>
        </section>

        {{-- Statistik Latihan --}}
        <section aria-labelledby="statistik-heading" class="space-y-4">
            <div class="flex flex-wrap items-end justify-between gap-2">
                <div>
                    <h2 id="statistik-heading" class="font-headline text-lg font-bold text-ink">Statistik Latihan</h2>
                    <p class="text-xs text-muted">Ringkasan deteksi dari latihan Anda.</p>
                </div>
                <span class="font-label text-xs text-muted">{{ $statistik['adaKeyakinan'] ? number_format($statistik['rataKeyakinan'] * 100, 0).'%' : '—' }} rata-rata keyakinan diterima</span>
            </div>
            <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <div class="rounded-2xl border border-border bg-surface p-4">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Total Deteksi</p>
                    <p class="mt-2 font-headline text-3xl font-bold text-ink">{{ $statistik['total'] }}</p>
                    <p class="mt-1 text-xs text-muted">Semua deteksi tersimpan</p>
                </div>
                <div class="rounded-2xl border border-border bg-surface p-4">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Hari Ini</p>
                    <p class="mt-2 font-headline text-3xl font-bold text-ink">{{ $statistik['hariIni'] }}</p>
                    <p class="mt-1 text-xs text-muted">Deteksi hari ini</p>
                </div>
                <div class="rounded-2xl border border-border bg-surface p-4">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Minggu Ini</p>
                    <p class="mt-2 font-headline text-3xl font-bold text-ink">{{ $statistik['mingguIni'] }}</p>
                    <p class="mt-1 text-xs text-muted">Senin sampai Minggu</p>
                </div>
                <div class="rounded-2xl border border-border bg-surface p-4">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Deteksi Diterima</p>
                    <p class="mt-2 font-headline text-3xl font-bold text-ink">{{ $statistik['diterimaHariIni'] }}</p>
                    <p class="mt-1 text-xs text-muted">Deteksi yang diterima hari ini</p>
                </div>
                <div class="rounded-2xl border border-border bg-surface p-4">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Mode Dasar</p>
                    <p class="mt-2 font-headline text-3xl font-bold text-ink">{{ $statistik['perMode']['dasar'] }}</p>
                    <p class="mt-1 text-xs text-muted">Deteksi diterima di mode dasar</p>
                </div>
                <div class="rounded-2xl border border-border bg-surface p-4">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Mode BISINDO</p>
                    <p class="mt-2 font-headline text-3xl font-bold text-ink">{{ $statistik['perMode']['bisindo'] }}</p>
                    <p class="mt-1 text-xs text-muted">Deteksi diterima di mode BISINDO</p>
                </div>
            </div>

            @if (count($statistik['terpopuler']) > 0)
                <div class="rounded-2xl border border-border bg-surface p-4">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Deteksi Terpopuler</p>
                    <div class="mt-3 flex flex-wrap gap-2">
                        @foreach ($statistik['terpopuler'] as $item)
                            <span class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-ink">
                                <span>{{ $item['symbol'] }}</span>
                                <span class="text-muted">({{ $item['mode'] === 'bisindo' ? 'BISINDO' : 'Dasar' }})</span>
                                <span class="text-muted">× {{ $item['jumlah'] }}</span>
                            </span>
                        @endforeach
                    </div>
                </div>
            @endif
        </section>

        {{-- Riwayat Rekaman Landmark --}}
        <section aria-labelledby="rekaman-heading" class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 id="rekaman-heading" class="scroll-mt-20 font-headline text-lg font-bold text-ink">Riwayat Rekaman Landmark</h2>
                    <p class="text-xs text-muted">Sampel pose tangan yang Anda simpan dari alat rekam.</p>
                    @if ($totalSemuaRekaman > $recordings->count())
                        <p class="mt-1 text-xs text-muted">
                            @if ($recordings->currentPage() === 1)
                                Menampilkan {{ $recordings->count() }} dari {{ $totalSemuaRekaman }} rekaman terbaru.
                            @else
                                Menampilkan {{ $recordings->firstItem() }}–{{ $recordings->lastItem() }} dari {{ $totalSemuaRekaman }} rekaman.
                            @endif
                        </p>
                    @endif
                </div>
                <a href="{{ route('lab.rekaman') }}"
                    class="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
                    <span>Rekam baru</span>
                    <span aria-hidden="true">&rarr;</span>
                </a>
            </div>

            <div class="rounded-2xl border border-border bg-surface">
                @if ($recordings->isEmpty())
                    <div class="px-6 py-8 text-center">
                        <p class="text-sm font-medium text-ink">Belum ada rekaman tersimpan.</p>
                        <p class="mt-1 text-xs text-muted">
                            Buka alat <strong>Rekam Landmark</strong>, rekam pose, lalu tekan <strong>Simpan ke Akun</strong>
                            agar berkas muncul di sini.
                        </p>
                    </div>
                @else
                    <div class="overflow-x-auto" tabindex="0" role="region" aria-label="Tabel riwayat rekaman">
                        <table class="w-full text-left text-sm">
                            <thead class="border-b border-border font-label text-xs uppercase tracking-wider text-muted">
                                <tr>
                                    <th class="px-5 py-3">Label</th>
                                    <th class="px-5 py-3">Frame</th>
                                    <th class="px-5 py-3">2 Tangan</th>
                                    <th class="px-5 py-3">Sumber</th>
                                    <th class="px-5 py-3">Dibuat</th>
                                    <th class="px-5 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-border">
                                @foreach ($recordings as $recording)
                                    <tr>
                                        <td class="px-5 py-3 font-medium text-ink">{{ $recording->label }}</td>
                                        <td class="px-5 py-3 text-muted">{{ $recording->frame_count }}</td>
                                        <td class="px-5 py-3 text-muted">{{ $recording->two_hand_frames }}</td>
                                        <td class="px-5 py-3 text-muted">{{ $recording->source }}</td>
                                        <td class="px-5 py-3 text-muted">
                                            {{ $recording->created_at?->translatedFormat('d M Y H:i') }}
                                        </td>
                                        <td class="px-5 py-3">
                                            <div class="flex items-center justify-end gap-2">
                                                <a href="{{ route('recordings.download', $recording) }}"
                                                    class="inline-flex items-center rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent">
                                                    Unduh
                                                </a>
                                                <form method="POST" action="{{ route('recordings.destroy', $recording) }}"
                                                    onsubmit="return confirm('Hapus rekaman ini?');">
                                                    @csrf
                                                    @method('DELETE')
                                                    <button type="submit"
                                                        class="inline-flex items-center rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:border-red-400">
                                                        Hapus
                                                    </button>
                                                </form>
                                            </div>
                                        </td>
                                    </tr>
                                @endforeach
                            </tbody>
                        </table>
                    </div>
                    @if ($recordings->hasPages())
                        <div class="border-t border-border px-5 py-3">
                            {{ $recordings->links() }}
                        </div>
                    @endif
                @endif
            </div>
        </section>

        <details class="rounded-2xl border border-border bg-surface p-5">
            <summary class="cursor-pointer rounded-md font-headline text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
                Cakupan dan kesiapan perangkat
            </summary>

            <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div class="rounded-2xl border border-border bg-surface p-5">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Cakupan Huruf BISINDO</p>
                    <p class="mt-2 font-headline text-3xl font-bold text-ink">{{ $totalLetters }} <span class="text-base font-medium text-muted">/ {{ $totalAlphabet }}</span></p>
                    <p class="mt-2 text-xs text-muted">
                        Huruf A–Y aktif ({{ $bisindoGroups[0]['count'] }} statis 1 tangan, {{ $bisindoGroups[1]['count'] }} statis 2 tangan, {{ $bisindoGroups[2]['count'] }} dinamis J &amp; R). Huruf Z belum didukung.
                    </p>
                </div>

                <div class="rounded-2xl border border-border bg-surface p-5">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Gestur Dasar</p>
                    <p class="mt-2 font-headline text-3xl font-bold text-ink">{{ count($basicGestures) }}</p>
                    <p class="mt-2 text-xs text-muted">
                        Deteksi geometri jari statis: Bagus, Damai, Halo, Kepalan, Tunjuk, dan lainnya.
                    </p>
                </div>

                <div class="rounded-2xl border border-border bg-surface p-5 sm:col-span-2 lg:col-span-1">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Kesiapan Browser</p>
                    <div class="mt-2 flex items-center gap-2">
                        <span id="deviceCheckDot" class="h-2.5 w-2.5 rounded-full bg-ochre" aria-hidden="true"></span>
                        <p id="deviceCheckStatus" class="font-headline text-lg font-bold text-ink">Memeriksa perangkat...</p>
                    </div>
                    <p id="deviceCheckDetail" class="mt-2 text-xs text-muted">
                        Seluruh pengenalan tangan MediaPipe berjalan lokal di browser tanpa mengirim video ke server.
                    </p>
                </div>
            </div>
        </details>

    </main>

    <script>
        (function () {
            const mobileMenu = document.getElementById('mobileNavDetails');
            if (mobileMenu) {
                document.addEventListener('click', (event) => {
                    if (mobileMenu.open && !mobileMenu.contains(event.target)) {
                        mobileMenu.open = false;
                    }
                });

                document.addEventListener('keydown', (event) => {
                    if (event.key === 'Escape' && mobileMenu.open) {
                        mobileMenu.open = false;
                    }
                });
            }

            const dot = document.getElementById('deviceCheckDot');
            const status = document.getElementById('deviceCheckStatus');
            const detail = document.getElementById('deviceCheckDetail');

            if (!dot || !status || !detail) {
                return;
            }

            const hasCameraApi = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
            const hasWebGL = Boolean(gl);

            if (gl && gl.getExtension('WEBGL_lose_context')) {
                gl.getExtension('WEBGL_lose_context').loseContext();
            }

            if (hasCameraApi && hasWebGL) {
                dot.classList.remove('bg-ochre');
                dot.classList.add('bg-accent');
                status.textContent = 'Browser mendukung kamera';
                detail.textContent = 'Akselerasi grafis tersedia untuk membantu pemrosesan isyarat.';
            } else if (hasCameraApi) {
                dot.classList.remove('bg-ochre');
                dot.classList.add('bg-accent');
                status.textContent = 'Siap (Mode CPU)';
                detail.textContent = 'Browser mendukung kamera. Pemrosesan isyarat berjalan lewat CPU.';
            } else {
                dot.classList.remove('bg-ochre');
                dot.classList.add('bg-red-500');
                status.textContent = 'Kamera Tidak Tersedia';
                detail.textContent = 'Gunakan HTTPS atau localhost di browser modern untuk mengakses webcam.';
            }
        })();

        (function () {
            const buttons = Array.from(document.querySelectorAll('[data-bisindo-letter]'));
            const previewImage = document.getElementById('bisindoPreviewImage');
            const previewTitle = document.getElementById('bisindoPreviewTitle');
            const previewGroup = document.getElementById('bisindoPreviewGroup');
            const previewBadge = document.getElementById('bisindoPreviewBadge');
            const previewChallenge = document.getElementById('bisindoPreviewChallenge');

            const practiceLink = document.getElementById('bisindoPracticeLink');
            const practiceLabel = document.getElementById('bisindoPracticeLabel');
            const motionGuide = document.getElementById('dictionaryMotionGuide');

            if (!buttons.length || !previewImage || !previewTitle || !previewGroup || !previewBadge || !previewChallenge || !practiceLink || !practiceLabel) {
                return;
            }

            let selectedButton = buttons.find((btn) => btn.getAttribute('aria-pressed') === 'true') || buttons[0];

            const renderPreview = (btn) => {
                const letter = btn.dataset.bisindoLetter || '';
                const image = btn.dataset.bisindoImage || '';
                const group = btn.dataset.bisindoGroup || '';
                const mastered = btn.dataset.bisindoMastered === '1';
                const attempts = Number(btn.dataset.bisindoAttempts);

                previewImage.src = image;
                previewImage.alt = `Isyarat tangan BISINDO huruf ${letter}`;
                previewTitle.textContent = `Huruf ${letter}`;
                previewGroup.textContent = group;
                previewChallenge.textContent = attempts > 0
                    ? `${btn.dataset.bisindoCorrect} benar dari ${attempts} percobaan tantangan`
                    : 'Belum ada percobaan tantangan.';
                previewBadge.textContent = mastered ? 'Sudah dipraktikkan' : 'Belum dipraktikkan';
                previewBadge.className = mastered
                    ? 'rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 font-label text-[11px] font-medium text-accent'
                    : 'rounded-full border border-border bg-surface px-2.5 py-0.5 font-label text-[11px] font-medium text-muted';
            };

            const setSelected = (btn) => {
                buttons.forEach((item) => {
                    const isActive = item === btn;
                    item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
                    item.classList.toggle('ring-2', isActive);
                    item.classList.toggle('ring-accent', isActive);
                    item.classList.toggle('ring-offset-1', isActive);
                });
                selectedButton = btn;
                practiceLink.href = btn.dataset.bisindoPracticeUrl;
                practiceLabel.textContent = `Latih huruf ${btn.dataset.bisindoLetter}`;
                if (motionGuide && motionGuide.dataset.huruf !== btn.dataset.bisindoLetter) {
                    motionGuide.dataset.huruf = btn.dataset.bisindoLetter;
                }
                renderPreview(btn);
            };

            buttons.forEach((btn) => {
                btn.addEventListener('click', () => setSelected(btn));
                btn.addEventListener('mouseenter', () => renderPreview(btn));
                btn.addEventListener('focus', () => renderPreview(btn));
                btn.addEventListener('mouseleave', () => {
                    if (selectedButton) {
                        renderPreview(selectedButton);
                    }
                });
            });
        })();
    </script>
</body>

</html>
