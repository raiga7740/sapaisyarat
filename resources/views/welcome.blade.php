<!DOCTYPE html>

<html class="scroll-smooth" lang="id"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>SapaIsyarat — Penerjemah Bahasa Isyarat &amp; Ekspresi Wajah Real-Time</title>
<link href="https://fonts.googleapis.com" rel="preconnect"/>
<link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&amp;family=JetBrains+Mono:wght@400;500&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<script id="tailwind-config">
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            canvas: "#FAFAFA",
            surface: "#FFFFFF",
            border: "#E4E4E7",
            ink: "#18181B",
            muted: "#52525B",
            accent: "#0F766E",
            "accent-hover": "#115E59"
          },
          fontFamily: {
            headline: ["Plus Jakarta Sans", "sans-serif"],
            display: ["Plus Jakarta Sans", "sans-serif"],
            body: ["DM Sans", "sans-serif"],
            label: ["JetBrains Mono", "monospace"]
          }
        }
      }
    }
  </script>
<style>
    .material-symbols-outlined {
      font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 20;
    }
  </style>
</head>
<body class="bg-canvas text-ink font-body antialiased selection:bg-accent/15 selection:text-ink">
<!-- Top Navigation -->
<header class="sticky top-0 w-full z-50 backdrop-blur-md border-b border-border bg-[#FFFFFF]/90">
<div class="flex justify-between items-center max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16">
<!-- Brand Wordmark -->
<a class="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md" href="#">
<svg aria-hidden="true" class="w-5 h-5 text-accent" fill="none" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
<rect height="18" rx="4" stroke="currentColor" stroke-width="2" width="18" x="3" y="3"></rect>
<circle cx="9.5" cy="9.5" fill="currentColor" r="1.5"></circle>
<path d="M9 15C10.5 16.2 13.5 16.2 15 15" stroke="currentColor" stroke-linecap="round" stroke-width="2"></path>
</svg>
<span class="text-lg font-headline font-bold tracking-tight text-ink">SapaIsyarat</span>
</a>
<!-- Navigation Links -->
<nav aria-label="Navigasi utama" class="hidden md:flex items-center gap-8">
<a class="text-sm font-medium text-muted hover:text-ink transition-colors" href="#cara-kerja">Cara Kerja</a>
<a class="text-sm font-medium text-muted hover:text-ink transition-colors" href="#teknologi">Teknologi</a>
<a class="text-sm font-medium text-muted hover:text-ink transition-colors" href="#dampak">Penerapan</a>
<a class="text-sm font-medium text-muted hover:text-ink transition-colors" href="#faq">FAQ</a>
</nav>
<!-- Primary CTA -->
<div>
<a class="inline-flex items-center px-4 py-2 text-sm font-medium bg-accent text-white rounded-lg hover:bg-accent-hover active:scale-[0.99] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2" href="{{ route('lab') }}">
          Coba Kamera
        </a>
</div>
</div>
</header>
<main>
<!-- Hero Section -->
<section class="py-16 lg:py-24 bg-[#EEF4F2]" id="demo-interaktif">
<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
<div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-start">
<!-- Left Column -->
<div class="lg:col-span-6 space-y-6 pt-2">
<p class="font-body text-xs font-medium uppercase tracking-[0.12em] text-muted">
              PENGENALAN BAHASA ISYARAT &amp; EKSPRESI WAJAH
            </p>
<h1 class="font-headline font-extrabold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] tracking-tight text-ink">
              Komunikasi dua arah bagi teman Tuli, langsung dari kamera browser.
            </h1>
<p class="text-base sm:text-lg text-muted leading-relaxed max-w-[65ch]">
              Terjemahkan bahasa isyarat BISINDO/SIBI dan ekspresi wajah secara real-time menggunakan MediaPipe Face Mesh dan Hand Landmarks—tanpa instalasi aplikasi.
            </p>
<div class="flex flex-wrap items-center gap-5 pt-2">
<button class="inline-flex items-center gap-2 px-5 py-3 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover active:scale-[0.99] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2" onclick="toggleDemoSimulation()" type="button">
<span>Mulai Deteksi Kamera</span>
</button>
<a class="text-sm font-medium text-ink hover:text-accent transition-colors inline-flex items-center gap-1" href="#teknologi">
<span>Pelajari arsitektur MediaPipe</span>
<span aria-hidden="true">-&gt;</span>
</a>
</div>
<p class="font-label text-xs text-muted pt-4 border-t border-border leading-relaxed">
              Berjalan lokal di browser · MediaPipe Face Mesh (468 titik) &amp; Hand Landmarks (21 titik) · Video tidak dikirim ke server
            </p>
</div>
<!-- Right Column: Clean Photograph + Docked Translation Strip -->
<div class="lg:col-span-6">
<div class="rounded-xl border bg-surface overflow-hidden border-[#D5E2DF]">
<div class="aspect-[4/3] bg-zinc-100 overflow-hidden">
<img class="w-full h-full object-cover" data-alt="A friendly Indonesian young adult smiling warmly while performing Indonesian sign language in front of a laptop webcam in a bright, modern, minimalist room with soft natural daylight." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDLPOcalq3ZzvVwLOgvBjf2lP7Whpstdf_wq-r_oluusGmZWcQJHsAJoKi0E4tjAIXI7U5UKvqoGdQD6pYz43Ya2Yed2RhdFaL12yeWm9Rszj4no3PlsuQ6nFWKX8ZuKOXRCB6eyQKM-0L0SvAA3thO8HTCpCOWFH5MQGOuTiUk4AeBOZclnc-kd-m9cNGeTKXwwfpduTK4DJ61X3IOaFwdbndpyMscmp5iOLdTaEbkdIsFZHCaH7hNAPOn3mU"/>
</div>
<!-- Non-overlapping Docked Translation Strip -->
<div class="p-4 sm:p-5 bg-surface border-t flex items-center justify-between gap-4 border-[#D5E2DF]">
<div class="space-y-1.5 min-w-0">
<div class="flex items-center gap-2">
<span class="font-label text-[11px] uppercase tracking-wider text-muted" id="expression-tag">Ekspresi: Bertanya</span>
</div>
<p class="font-headline font-bold text-lg sm:text-xl text-ink truncate" id="transcript-text">
                    “Halo, apa kabar?”
                  </p>
</div>
<button aria-label="Putar suara terjemahan" class="w-10 h-10 rounded-lg border border-border bg-canvas text-ink hover:border-accent hover:text-accent flex items-center justify-center transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent" onclick="speakDemoText()" type="button">
<span class="material-symbols-outlined text-[20px]">volume_up</span>
</button>
</div>
</div>
</div>
</div>
</div>
</section>
<!-- How It Works & MediaPipe Architecture -->
<section class="py-20 border-t border-border bg-[#FFFFFF]" id="cara-kerja">
<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
<div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
<!-- Left Column -->
<div class="lg:col-span-5 space-y-4">
<h2 class="font-headline font-bold text-2xl sm:text-3xl tracking-tight text-ink">
              Bagaimana SapaIsyarat bekerja
            </h2>
<p class="text-base text-muted leading-relaxed max-w-[65ch]">
              Dalam bahasa isyarat, makna tidak hanya ditentukan oleh bentuk tangan. Penanda non-manual seperti gerakan alis, sorot mata, dan ekspresi wajah membedakan kalimat tanya, penegasan, atau emosi.
            </p>
</div>
<!-- Right Column: 3 Clean Vertical Rows -->
<div class="lg:col-span-7 divide-y border-t border-b divide-[#E4E4E7] border-[#E4E4E7]">
<div class="py-6 flex items-start gap-6">
<span class="font-label text-sm text-muted pt-0.5 shrink-0">01</span>
<div class="space-y-1.5">
<h3 class="font-headline font-semibold text-lg text-ink">Aktifkan Kamera Browser</h3>
<p class="text-sm text-muted leading-relaxed max-w-[65ch]">
                  Beri izin akses kamera langsung dari browser desktop atau seluler. Seluruh pemrosesan video berjalan lokal di perangkat Anda.
                </p>
</div>
</div>
<div class="py-6 flex items-start gap-6">
<span class="font-label text-sm text-muted pt-0.5 shrink-0">02</span>
<div class="space-y-1.5">
<h3 class="font-headline font-semibold text-lg text-ink">Deteksi Wajah &amp; Gestur Tangan Real-Time</h3>
<p class="text-sm text-muted leading-relaxed max-w-[65ch]">
                  MediaPipe memetakan 468 titik wajah dan 21 titik sendi tangan secara simultan untuk membaca kosakata isyarat beserta konteks ekspresinya.
                </p>
</div>
</div>
<div class="py-6 flex items-start gap-6">
<span class="font-label text-sm text-muted pt-0.5 shrink-0">03</span>
<div class="space-y-1.5">
<h3 class="font-headline font-semibold text-lg text-ink">Terjemahan Teks &amp; Suara Instan</h3>
<p class="text-sm text-muted leading-relaxed max-w-[65ch]">
                  Hasil terjemahan tampil sebagai teks ber-kontras tinggi dan dapat dibacakan melalui Web Speech API berbahasa Indonesia.
                </p>
</div>
</div>
</div>
</div>
<!-- Minimalist Monochrome Pipeline Strip -->
<div class="mt-14 pt-8 border-t border-border" id="teknologi">
<p class="font-label text-xs uppercase tracking-wider text-muted mb-3">Arsitektur Pipeline</p>
<div class="font-label text-xs sm:text-sm border rounded-lg px-4 py-3.5 overflow-x-auto whitespace-nowrap bg-[#132A27] text-[#F4F4F5] border-[#132A27]">
            WebRTC  -&gt;  Face Mesh 468 Titik  -&gt;  Hand Landmarks 21×2  -&gt;  Klasifikasi BISINDO  -&gt;  Web Speech API
          </div>
</div>
</div>
</section>
<!-- Capabilities / Features (Clean Hairline 2-Column Grid) -->
<section class="py-20 border-t border-border bg-[#EEF4F2]" id="fitur">
<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
<div class="max-w-2xl mb-12">
<h2 class="font-headline font-bold text-2xl sm:text-3xl tracking-tight text-ink">
            Dirancang untuk akurasi, privasi, dan aksesibilitas
          </h2>
<p class="text-base text-muted mt-3 leading-relaxed max-w-[65ch]">
            Setiap komponen SapaIsyarat dibangun bersama komunitas Tuli untuk mendukung percakapan sehari-hari yang alami.
          </p>
</div>
<div class="grid grid-cols-1 md:grid-cols-2 border-t border-l bg-surface border-[#D5E2DF]">
<!-- Capability 1 -->
<div class="p-7 sm:p-8 border-r border-b space-y-3 border-[#D5E2DF]">
<span class="material-symbols-outlined text-[20px] text-muted">sentiment_satisfied</span>
<h3 class="font-headline font-semibold text-base text-ink">Pengenalan Ekspresi Wajah</h3>
<p class="text-sm text-muted leading-relaxed max-w-[65ch]">
              Menangkap penanda non-manual seperti kalimat tanya, penegasan, atau emosi melalui analisis kontur wajah secara presisi.
            </p>
</div>
<!-- Capability 2 -->
<div class="p-7 sm:p-8 border-r border-b space-y-3 border-[#D5E2DF]">
<span class="material-symbols-outlined text-[20px] text-muted">back_hand</span>
<h3 class="font-headline font-semibold text-base text-ink">Deteksi 21 Titik Sendi Tangan</h3>
<p class="text-sm text-muted leading-relaxed max-w-[65ch]">
              Pelacakan koordinat 3D pada setiap ruas jari dan pergelangan tangan tetap stabil meski tangan bergerak cepat.
            </p>
</div>
<!-- Capability 3 -->
<div class="p-7 sm:p-8 border-r border-b space-y-3 border-[#D5E2DF]">
<span class="material-symbols-outlined text-[20px] text-muted">record_voice_over</span>
<h3 class="font-headline font-semibold text-base text-ink">Konversi Teks &amp; Suara Dua Arah</h3>
<p class="text-sm text-muted leading-relaxed max-w-[65ch]">
              Isyarat diubah menjadi suara bagi teman dengar, sementara ucapan lawan bicara ditranskrip menjadi teks di layar.
            </p>
</div>
<!-- Capability 4 -->
<div class="p-7 sm:p-8 border-r border-b space-y-3 border-[#D5E2DF]">
<span class="material-symbols-outlined text-[20px] text-muted">verified_user</span>
<h3 class="font-headline font-semibold text-base text-ink">Pemrosesan Lokal di Browser</h3>
<p class="text-sm text-muted leading-relaxed max-w-[65ch]">
              Aliran video kamera tidak pernah dikirim atau disimpan ke server eksternal. Seluruh inferensi berjalan aman di perangkat Anda.
            </p>
</div>
<!-- Capability 5 -->
<div class="p-7 sm:p-8 border-r border-b space-y-3 border-[#D5E2DF]">
<span class="material-symbols-outlined text-[20px] text-muted">menu_book</span>
<h3 class="font-headline font-semibold text-base text-ink">Mode Belajar Kamus Isyarat</h3>
<p class="text-sm text-muted leading-relaxed max-w-[65ch]">
              Latih kosakata dasar BISINDO dan SIBI dengan umpan balik gestur langsung dari kamera untuk pemula maupun keluarga.
            </p>
</div>
<!-- Capability 6 -->
<div class="p-7 sm:p-8 border-r border-b space-y-3 border-[#D5E2DF]">
<span class="material-symbols-outlined text-[20px] text-muted">accessibility_new</span>
<h3 class="font-headline font-semibold text-base text-ink">Kontras Tinggi &amp; Ramah Pembaca Layar</h3>
<p class="text-sm text-muted leading-relaxed max-w-[65ch]">
              Mematuhi standar WCAG 2.1 AA dengan tipografi jelas, navigasi keyboard penuh, dan dukungan atribut ARIA.
            </p>
</div>
</div>
</div>
</section>
<!-- Real-World Use Cases & Community Quote -->
<section class="py-20 border-t border-border bg-[#FFFFFF]" id="dampak">
<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
<div class="max-w-2xl mb-12">
<h2 class="font-headline font-bold text-2xl sm:text-3xl tracking-tight text-[#18181B]">
            Hadir di berbagai ruang kehidupan
          </h2>
<p class="text-base mt-3 leading-relaxed max-w-[65ch] text-[#52525B]">
            Membantu layanan publik, institusi pendidikan, dan lingkungan kerja menjadi lebih inklusif.
          </p>
</div>
<!-- Asymmetric Showcase: 1 Featured Wide Horizontal + 2 Supporting -->
<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-14">
<!-- Featured Wide Horizontal Card -->
<div class="lg:col-span-12 rounded-xl border overflow-hidden grid grid-cols-1 md:grid-cols-12 bg-[#EEF4F2] border-[#D5E2DF]">
<div class="md:col-span-7 aspect-[16/10] md:aspect-auto bg-zinc-100">
<img class="w-full h-full object-cover" data-alt="A bright, modern hospital reception desk in Indonesia where a healthcare staff member and a deaf patient communicate warmly using a tablet displaying sign language translation." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDLTTXYqbeDofIlx70SnNYGIm5QwdXjzw0OdcwQ2Cis1G8lNZnpdRVGEpFYFFjIyi6irTgv8XMM1vyaRTCxT8An2-2ixmC122CpZskvk-Y7NervgHaSkGSzA3-DALA1UyZ3uXOSUkwXsmLul0PspDOOWCTM6ie2et_NftnAYj19hVKocthcJXpuGDhBsdH5sSvwS4MKxAMs6DPEDnky1ooHArwpv-_q1lTjIXA5uTda6GncQVizlxRMDz1wCwE"/>
</div>
<div class="md:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-3">
<span class="font-label text-xs uppercase tracking-wider text-[#52525B]">01 / Layanan Publik</span>
<h3 class="font-headline font-bold text-xl text-[#18181B]">Layanan Publik &amp; Kesehatan</h3>
<p class="text-sm leading-relaxed max-w-[65ch] text-[#52525B]">
                Mempercepat proses administrasi, konsultasi medis awal, dan pelayanan loket rumah sakit tanpa hambatan komunikasi.
              </p>
</div>
</div>
<!-- Supporting Item 1 -->
<div class="lg:col-span-6 rounded-xl border overflow-hidden flex flex-col bg-[#EEF4F2] border-[#D5E2DF]">
<div class="aspect-[16/10] bg-zinc-100">
<img class="w-full h-full object-cover" data-alt="An inclusive university classroom in Indonesia with students collaborating around a laptop, bright natural lighting." src="https://lh3.googleusercontent.com/aida-public/AB6AXuB3uDmaNw6Ymhyu13y_sQLmiskpvyjjyptc29rQwgumRav3itrlXh_dOEB72e3_eQNNLPneTw9HgTvS-jMqFz12mnvxnvYJnZjWmKp2KCPo-KCGLwDmsyZzaSfuBcD2W2S0l1YoCa2Yco_OT3ONLmyTV_JO-lQ3JnhhD2h38EeqFxat7T5FRdSTWdXX-c15Rpwrzii_Ujs0ECmbCMidV81ckAIWi9-LH7Te3MPXqKD75PkfBKqdAYrK6IiFbXU"/>
</div>
<div class="p-6 space-y-2">
<h3 class="font-headline font-bold text-lg text-[#18181B]">Pendidikan Inklusif</h3>
<p class="text-sm leading-relaxed max-w-[65ch] text-[#52525B]">
                Mendukung diskusi kelas, bimbingan tugas akhir, dan kolaborasi antara mahasiswa Tuli dan teman dengar.
              </p>
</div>
</div>
<!-- Supporting Item 2 -->
<div class="lg:col-span-6 rounded-xl border overflow-hidden flex flex-col bg-[#EEF4F2] border-[#D5E2DF]">
<div class="aspect-[16/10] bg-zinc-100">
<img class="w-full h-full object-cover" data-alt="Two colleagues having an engaging conversation in a bright, modern Indonesian coworking space with a laptop open on the desk." src="https://lh3.googleusercontent.com/aida-public/AB6AXuD33CUcTxJNg3yZozgGdrmIWrLXAP-E6aDMvjgiP74doAflxfMJ5i3m5k1-t9QbY4TR2LAZOrEBw0JbzqI5X7kMC1cq3fsezB6B6KtwnVSbgg7aANfpLD3LJI03m2O9O2Uikrg3VbEp5RGvFh4DY-nc2lt29Oz9eB-aDKE6JENGMFKSIuqS48Yl9sN0UoTB82PWW6EXhXUP6TjC1VY6PbTGqzBhzPRg3lE82I1PD8-m5zaUOkJWBn25Q61QyGs"/>
</div>
<div class="p-6 space-y-2">
<h3 class="font-headline font-bold text-lg text-[#18181B]">Ruang Kerja</h3>
<p class="text-sm leading-relaxed max-w-[65ch] text-[#52525B]">
                Memudahkan rapat tim harian, wawancara kerja, serta interaksi profesional di lingkungan kantor.
              </p>
</div>
</div>
</div>
<!-- Editorial Pull-Quote -->
<div class="max-w-3xl">
<blockquote class="border-l-2 pl-6 py-1 space-y-3 border-[#0F766E]">
<p class="font-headline font-semibold text-lg sm:text-xl leading-relaxed text-[#18181B]">
              “SapaIsyarat membantu saya berkomunikasi lebih mandiri saat mengurus dokumen di bank dan berkonsultasi dengan dokter. Pengenalan ekspresi wajahnya membuat arti kalimat isyarat tersampaikan dengan utuh.”
            </p>
<footer class="text-sm text-[#52525B]">
              Rina Kusuma — Advokat Komunitas Tuli &amp; Pengajar BISINDO
            </footer>
</blockquote>
</div>
</div>
</section>
<!-- Closing CTA Band -->
<section class="py-16 sm:py-20 border-t border-border bg-[#EEF4F2]" id="faq">
<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
<div class="space-y-2 max-w-xl">
<h2 class="font-headline font-bold text-2xl sm:text-3xl tracking-tight text-ink">
            Mulai percakapan yang lebih setara hari ini.
          </h2>
<p class="text-base leading-relaxed text-[#52525B]">
            Coba langsung deteksi bahasa isyarat dan ekspresi wajah berbasis MediaPipe di browser Anda—gratis dan aman.
          </p>
</div>
<div class="shrink-0">
<a class="inline-flex items-center px-6 py-3.5 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover active:scale-[0.99] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2" href="{{ route('lab') }}">
            Buka Aplikasi Deteksi
          </a>
</div>
</div>
</section>
</main>
<!-- Footer -->
<footer class="border-t bg-[#FFFFFF] border-[#E4E4E7] text-[#52525B]">
<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
<!-- Brand Summary -->
<div class="space-y-3">
<div class="flex items-center gap-2 text-ink">
<span class="text-base font-headline font-bold">SapaIsyarat</span>
</div>
<p class="text-sm leading-relaxed">
          Platform web penerjemah bahasa isyarat BISINDO/SIBI dan ekspresi wajah real-time berbasis browser.
        </p>
</div>
<!-- Quick Links -->
<div>
<h4 class="font-headline font-semibold text-ink text-sm mb-3">Tautan</h4>
<ul class="space-y-2 text-sm">
<li><a class="transition-colors hover:text-ink" href="#cara-kerja">Cara Kerja</a></li>
<li><a class="transition-colors hover:text-ink" href="#teknologi">Teknologi</a></li>
<li><a class="transition-colors hover:text-ink" href="#fitur">Fitur</a></li>
<li><a class="transition-colors hover:text-ink" href="#dampak">Penerapan</a></li>
</ul>
</div>
<!-- Technology -->
<div>
<h4 class="font-headline font-semibold text-ink text-sm mb-3">Teknologi</h4>
<ul class="space-y-2 text-xs font-label">
<li>MediaPipe Holistic</li>
<li>Face Mesh (468 titik)</li>
<li>Hand Landmarks (21 titik)</li>
<li>Web Speech API</li>
</ul>
</div>
<!-- Accessibility -->
<div>
<h4 class="font-headline font-semibold text-ink text-sm mb-3">Aksesibilitas</h4>
<p class="text-sm leading-relaxed">
          Dirancang sesuai standar WCAG 2.1 AA dengan kontras tinggi dan dukungan pembaca layar untuk akses setara bagi semua pengguna.
        </p>
</div>
</div>
<div class="border-t border-[#E4E4E7]">
<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
<p>© 2026 SapaIsyarat</p>
<div class="flex items-center gap-6">
<a class="transition-colors hover:text-ink" href="#fitur">Privasi</a>
<a class="transition-colors hover:text-ink" href="#fitur">Aksesibilitas</a>
</div>
</div>
</div>
</footer>
<script>
    const demoPhrases = [
      { text: "“Halo, apa kabar?”", expression: "Ekspresi: Bertanya" },
      { text: "“Terima kasih banyak!”", expression: "Ekspresi: Ramah" },
      { text: "“Di mana ruang pendaftaran?”", expression: "Ekspresi: Bertanya" }
    ];
    let currentPhraseIndex = 0;

    function toggleDemoSimulation() {
      currentPhraseIndex = (currentPhraseIndex + 1) % demoPhrases.length;
      const phrase = demoPhrases[currentPhraseIndex];
      document.getElementById("transcript-text").textContent = phrase.text;
      document.getElementById("expression-tag").textContent = phrase.expression;
    }

    function speakDemoText() {
      if ("speechSynthesis" in window) {
        const text = document.getElementById("transcript-text").textContent.replace(/[“”]/g, "");
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "id-ID";
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }
    }
  </script>
</body></html>