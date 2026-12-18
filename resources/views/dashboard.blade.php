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
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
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
                    Kamera
                </a>
                <a href="{{ route('lab.rekaman') }}"
                    class="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-paper hover:text-ink sm:inline-flex">
                    Rekam Landmark
                </a>
                <span class="hidden border-l border-border pl-4 text-sm font-medium text-ink md:inline">
                    {{ $user->name }}
                </span>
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
        {{-- Header & Aksi Cepat --}}
        <section class="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
            <div class="space-y-1.5">
                <p class="font-label text-xs uppercase tracking-wider text-accent">Ruang Kerja SapaIsyarat</p>
                <h1 class="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Halo, {{ $user->name }}
                </h1>
                <p class="max-w-xl text-sm text-muted">
                    Pilih alat di sebelah kanan untuk mulai menerjemahkan isyarat BISINDO secara real-time atau merekam sampel landmark baru.
                </p>
            </div>

            <div class="flex flex-wrap items-center gap-3">
                <a href="{{ route('lab') }}"
                    class="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
                    <span>Mulai Terjemahkan</span>
                    <span aria-hidden="true">&rarr;</span>
                </a>
                <a href="{{ route('lab.rekaman') }}"
                    class="inline-flex items-center gap-2 rounded-xl border border-border bg-canvas px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    <span>Rekam Landmark</span>
                </a>
            </div>
        </section>

        {{-- Ringkasan Cakupan & Kesiapan Perangkat --}}
        <section aria-labelledby="ringkasan-heading" class="space-y-4">
            <h2 id="ringkasan-heading" class="font-headline text-lg font-bold text-ink">
                Ringkasan Sistem
            </h2>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        </section>

        {{-- Kamus Referensi Cepat & Tips --}}
        <section class="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div class="space-y-4 rounded-2xl border border-border bg-surface p-6 lg:col-span-8">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 class="font-headline text-lg font-bold text-ink">Kamus Referensi BISINDO (A–Y)</h2>
                        <p class="text-xs text-muted">Panduan kelompok huruf berdasarkan jumlah tangan dan gerakan.</p>
                    </div>
                    <span class="rounded-full bg-accent-soft px-3 py-1 font-label text-xs font-medium text-accent">
                        {{ $totalLetters }} Huruf Aktif
                    </span>
                </div>

                <div class="space-y-4">
                    @foreach ($bisindoGroups as $group)
                        <div class="rounded-xl border border-border bg-canvas/60 p-4">
                            <div class="mb-2.5 flex items-center justify-between">
                                <h3 class="text-sm font-semibold text-ink">{{ $group['label'] }}</h3>
                                <span class="font-label text-xs text-muted">{{ $group['count'] }} huruf</span>
                            </div>
                            <div class="flex flex-wrap gap-1.5">
                                @foreach ($group['letters'] as $letter)
                                    <span
                                        class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface font-label text-xs font-medium text-ink">
                                        {{ $letter }}
                                    </span>
                                @endforeach
                            </div>
                        </div>
                    @endforeach
                </div>

                <div class="rounded-xl border border-border bg-canvas/60 p-4">
                    <div class="mb-2.5 flex items-center justify-between">
                        <h3 class="text-sm font-semibold text-ink">{{ count($basicGestures) }} Gestur Dasar</h3>
                        <span class="font-label text-xs text-muted">Mode Dasar</span>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        @foreach ($basicGestures as $gesture)
                            <span class="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink">
                                {{ $gesture }}
                            </span>
                        @endforeach
                    </div>
                </div>
            </div>

            <aside class="space-y-4 lg:col-span-4">
                <div class="rounded-2xl border border-border bg-surface p-6">
                    <h2 class="font-headline text-lg font-bold text-ink">Panduan Cepat Kamera</h2>
                    <ul class="mt-3 space-y-2.5 text-sm text-muted">
                        <li class="flex gap-2">
                            <span class="font-label text-accent">01</span>
                            <span>Pastikan pencahayaan merata dari depan agar sendi jari terbaca jelas.</span>
                        </li>
                        <li class="flex gap-2">
                            <span class="font-label text-accent">02</span>
                            <span>Posisikan kedua tangan di dalam bingkai untuk huruf statis 2 tangan.</span>
                        </li>
                        <li class="flex gap-2">
                            <span class="font-label text-accent">03</span>
                            <span>Gunakan halaman <strong>Rekam Landmark</strong> untuk menambah sampel kalibrasi JSON.</span>
                        </li>
                    </ul>
                </div>

                <div class="rounded-2xl border border-border bg-paper/60 p-6">
                    <p class="font-label text-xs uppercase tracking-wider text-muted">Info Akun</p>
                    <p class="mt-2 text-sm font-semibold text-ink">{{ $user->name }}</p>
                    <p class="text-xs text-muted">{{ $user->email }}</p>
                </div>
            </aside>
        </section>
    </main>

    <script>
        (function () {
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
                status.textContent = 'Siap (Kamera + WebGL)';
                detail.textContent = 'Browser mendukung getUserMedia dan akselerasi WebGL untuk MediaPipe.';
            } else if (hasCameraApi) {
                dot.classList.remove('bg-ochre');
                dot.classList.add('bg-accent');
                status.textContent = 'Siap (Mode CPU)';
                detail.textContent = 'Kamera tersedia. Inferensi akan memakai fallback CPU bila WebGL tidak aktif.';
            } else {
                dot.classList.remove('bg-ochre');
                dot.classList.add('bg-red-500');
                status.textContent = 'Kamera Tidak Tersedia';
                detail.textContent = 'Gunakan HTTPS atau localhost di browser modern untuk mengakses webcam.';
            }
        })();
    </script>
</body>

</html>

