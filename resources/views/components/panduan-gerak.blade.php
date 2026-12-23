<details {{ $attributes->class(['motion-guide']) }} data-panduan-gerak data-video-base="{{ asset('videos/bisindo') }}"
    data-poster-base="{{ asset('images/bisindo') }}" hidden>
    <summary data-motion-label>Lihat animasi gerakan</summary>
    <video controls playsinline preload="none" width="340" height="280"
        aria-label="Animasi petunjuk gerakan BISINDO"></video>
    <p data-motion-description></p>
    <p>Animasi penunjuk arah berdasarkan poster alfabet GERKATIN Solo.</p>
    <p data-motion-error role="status" hidden>Video gagal diputar. Gunakan gambar pose dan petunjuk gerakan di atas.</p>
</details>

@once
    <script type="module">
        const descriptions = new Map([
            ['J', 'Ayunkan kelingking melengkung ke bawah, mengikuti penanda hijau.'],
            ['R', 'Jentikkan ibu jari dan jari tengah. Garis hijau menandai area jentikan.'],
        ]);

        for (const guide of document.querySelectorAll('[data-panduan-gerak]')) {
            const player = guide.querySelector('video');
            const label = guide.querySelector('[data-motion-label]');
            const description = guide.querySelector('[data-motion-description]');
            const error = guide.querySelector('[data-motion-error]');

            const update = () => {
                const letter = guide.dataset.huruf;
                guide.open = false;
                guide.hidden = !descriptions.has(letter);
                error.hidden = true;
                if (player.hasAttribute('src')) {
                    player.pause();
                    player.removeAttribute('src');
                    player.load();
                }
                if (guide.hidden) {
                    player.removeAttribute('poster');
                    return;
                }
                label.textContent = `Lihat animasi huruf ${letter}`;
                description.textContent = descriptions.get(letter);
                player.setAttribute('aria-label', `Animasi petunjuk gerakan huruf ${letter}`);
                player.poster = `${guide.dataset.posterBase}/${letter.toLowerCase()}.png`;
            };

            guide.addEventListener('toggle', () => {
                if (!guide.open) {
                    player.pause();
                } else if (!guide.hidden && !player.hasAttribute('src')) {
                    player.src = `${guide.dataset.videoBase}/${guide.dataset.huruf.toLowerCase()}.mp4`;
                }
            });
            player.addEventListener('error', () => {
                error.hidden = !player.hasAttribute('src');
            });
            new MutationObserver(update).observe(guide, {
                attributes: true,
                attributeFilter: ['data-huruf'],
            });
            update();
        }
    </script>
@endonce
