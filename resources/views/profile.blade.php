<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Pengaturan Akun — SapaIsyarat</title>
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
                    <span class="font-headline text-lg font-bold tracking-tight text-ink">SapaIsyarat</span>
                </a>
                <span class="hidden text-border sm:inline" aria-hidden="true">/</span>
                <span class="hidden font-label text-xs text-muted sm:inline">Pengaturan Akun</span>
            </div>

            <nav aria-label="Navigasi pengaturan" class="flex items-center gap-2 sm:gap-4">
                <a href="{{ route('dashboard') }}"
                    class="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-paper hover:text-ink sm:inline-flex">
                    Dashboard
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

    <main class="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section class="space-y-1.5">
            <p class="font-label text-xs uppercase tracking-wider text-accent">Pengaturan Akun</p>
            <h1 class="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Profil &amp; Preferensi
            </h1>
            <p class="max-w-xl text-sm text-muted">
                Ubah data akun, kata sandi, dan preferensi default halaman kamera.
            </p>
        </section>

        @if (session('status'))
            <div class="rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm font-medium text-accent"
                role="status">
                {{ session('status') }}
            </div>
        @endif

        {{-- Form Profil --}}
        <section class="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <h2 class="font-headline text-lg font-bold text-ink">Data Profil</h2>
            <p class="mt-1 text-xs text-muted">Nama dan email yang dipakai untuk masuk.</p>

            <form method="POST" action="{{ route('profile.update') }}" class="mt-5 space-y-4">
                @csrf
                @method('PUT')

                <div>
                    <label for="name" class="block text-sm font-medium text-ink">Nama Lengkap</label>
                    <input id="name" name="name" type="text" value="{{ old('name', $user->name) }}" required
                        autocomplete="name" maxlength="255"
                        class="mt-1.5 block w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
                        placeholder="Nama Anda" />
                    @error('name')
                        <p class="mt-1.5 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>

                <div>
                    <label for="email" class="block text-sm font-medium text-ink">Email</label>
                    <input id="email" name="email" type="email" value="{{ old('email', $user->email) }}" required
                        autocomplete="email" maxlength="255"
                        class="mt-1.5 block w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
                        placeholder="nama@contoh.com" />
                    @error('email')
                        <p class="mt-1.5 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>

                <p class="text-xs text-muted">
                    Perubahan email langsung berlaku untuk login berikutnya.
                </p>

                <button type="submit"
                    class="inline-flex items-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
                    Simpan Profil
                </button>
            </form>
        </section>

        {{-- Form Kata Sandi --}}
        <section class="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <h2 class="font-headline text-lg font-bold text-ink">Ubah Kata Sandi</h2>
            <p class="mt-1 text-xs text-muted">Masukkan kata sandi saat ini untuk verifikasi.</p>

            <form method="POST" action="{{ route('profile.password') }}" class="mt-5 space-y-4">
                @csrf
                @method('PUT')

                <div>
                    <label for="current_password" class="block text-sm font-medium text-ink">Kata Sandi Saat Ini</label>
                    <input id="current_password" name="current_password" type="password" required
                        autocomplete="current-password"
                        class="mt-1.5 block w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
                        placeholder="••••••••" />
                    @error('current_password')
                        <p class="mt-1.5 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>

                <div>
                    <label for="password" class="block text-sm font-medium text-ink">Kata Sandi Baru</label>
                    <input id="password" name="password" type="password" required autocomplete="new-password"
                        class="mt-1.5 block w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
                        placeholder="Minimal 8 karakter" />
                    @error('password')
                        <p class="mt-1.5 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>

                <div>
                    <label for="password_confirmation" class="block text-sm font-medium text-ink">Konfirmasi Kata Sandi
                        Baru</label>
                    <input id="password_confirmation" name="password_confirmation" type="password" required
                        autocomplete="new-password"
                        class="mt-1.5 block w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
                        placeholder="Ulangi kata sandi baru" />
                </div>

                <button type="submit"
                    class="inline-flex items-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
                    Simpan Kata Sandi
                </button>
            </form>
        </section>

        {{-- Form Preferensi Lab --}}
        <section class="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <h2 class="font-headline text-lg font-bold text-ink">Preferensi Lab Kamera</h2>
            <p class="mt-1 text-xs text-muted">Nilai awal yang dipakai saat membuka halaman kamera.</p>

            <form method="POST" action="{{ route('preferences.update') }}" class="mt-5 space-y-4">
                @csrf
                @method('PUT')

                <div>
                    <label for="mode" class="block text-sm font-medium text-ink">Mode Default</label>
                    <div class="relative mt-1.5">
                        <select id="mode" name="mode"
                            class="block w-full cursor-pointer appearance-none rounded-xl border border-border bg-canvas/50 py-2.5 pr-10 pl-3.5 text-sm font-medium text-ink transition-colors hover:border-accent/60 focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20">
                            <option value="dasar" @selected(old('mode', $preferences['mode']) === 'dasar')>Gestur Dasar</option>
                            <option value="bisindo" @selected(old('mode', $preferences['mode']) === 'bisindo')>Alfabet BISINDO</option>
                        </select>
                        <span
                            class="pointer-events-none absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted">
                            <svg aria-hidden="true" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2"
                                viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
                            </svg>
                        </span>
                    </div>
                    <p class="mt-1 text-xs text-muted">Mode yang langsung aktif saat halaman kamera dibuka.</p>
                    @error('mode')
                        <p class="mt-1.5 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>

                <div>
                    <input type="hidden" name="tampilkanNomor" value="0" />
                    <label for="tampilkanNomor" class="group inline-flex cursor-pointer items-center gap-3 text-sm text-ink">
                        <input id="tampilkanNomor" name="tampilkanNomor" type="checkbox" value="1" class="peer sr-only"
                            @checked(old('tampilkanNomor', $preferences['tampilkanNomor'])) />
                        <span aria-hidden="true"
                            class="relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-border bg-canvas transition-colors peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-checked:[&_svg]:opacity-100">
                            <svg class="h-3.5 w-3.5 text-white opacity-0 transition-opacity" fill="none"
                                stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg">
                                <path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7" />
                            </svg>
                        </span>
                        <span>Tampilkan nomor titik landmark (0–20)</span>
                    </label>
                    <p class="mt-1 text-xs text-muted">Matikan bila overlay terasa terlalu ramai.</p>
                    @error('tampilkanNomor')
                        <p class="mt-1.5 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>

                <div>
                    <label for="kecepatanSuara" class="block text-sm font-medium text-ink">
                        Kecepatan Suara ({{ number_format($preferences['kecepatanSuara'], 2) }}x)
                    </label>
                    <input id="kecepatanSuara" name="kecepatanSuara" type="number" min="0.5" max="2" step="0.1"
                        value="{{ old('kecepatanSuara', $preferences['kecepatanSuara']) }}"
                        class="mt-1.5 block w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20" />
                    <p class="mt-1 text-xs text-muted">Rentang 0.5 sampai 2.0.</p>
                    @error('kecepatanSuara')
                        <p class="mt-1.5 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>

                <button type="submit"
                    class="inline-flex items-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
                    Simpan Preferensi
                </button>
            </form>
        </section>
    </main>
</body>

</html>
