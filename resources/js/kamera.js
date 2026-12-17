/**
 * Kontrol lifecycle kamera: izin, stream, track terputus, dan pembersihan.
 *
 * Modul ini sengaja bebas dari MediaPipe dan dari manipulasi DOM halaman lab.
 * Semua efek samping UI diserahkan lewat callback di `opsi`, sehingga logika
 * kamera bisa diuji tanpa browser.
 */

/** Pesan ramah untuk error getUserMedia yang umum ditemui. */
export const PESAN_ERROR_KAMERA = {
    NotAllowedError: "Izin kamera ditolak browser.",
    PermissionDeniedError: "Izin kamera ditolak browser.",
    NotReadableError: "Kamera sedang dipakai aplikasi atau tab lain.",
    TrackStartError: "Kamera sedang dipakai aplikasi atau tab lain.",
    NotFoundError: "Kamera tidak ditemukan pada perangkat.",
    DevicesNotFoundError: "Kamera tidak ditemukan pada perangkat.",
    OverconstrainedError: "Resolusi kamera tidak didukung perangkat.",
    SecurityError: "Akses kamera diblokir oleh kebijakan keamanan browser."
};

/** Batasan kamera yang diminta ke browser. */
export const BATASAN_VIDEO = {
    facingMode: { ideal: "user" },
    width: { ideal: 640 },
    height: { ideal: 480 }
};

/**
 * Menerjemahkan error getUserMedia menjadi pesan yang bisa ditampilkan ke pengguna.
 */
export function pesanErrorKamera(error) {
    if (!error) {
        return "Gagal menyalakan kamera (Error).";
    }
    return PESAN_ERROR_KAMERA[error.name] || `Gagal menyalakan kamera (${error.name || "Error"}).`;
}

/**
 * Menghentikan semua track pada stream dan melepas listener `ended`.
 */
export function hentikanTrackStream(targetStream, onEnded) {
    if (!targetStream) {
        return;
    }
    targetStream.getTracks().forEach((track) => {
        if (onEnded) {
            track.removeEventListener("ended", onEnded);
        }
        track.stop();
    });
}

/**
 * Memeriksa apakah stream sudah tidak punya track video yang hidup.
 */
export function streamSudahMati(targetStream) {
    if (!targetStream) {
        return true;
    }
    const tracks = targetStream.getVideoTracks?.() ?? [];
    if (tracks.length === 0) {
        return true;
    }
    return tracks.every((track) => track.readyState === "ended");
}

export function kameraDidukung() {
    return Boolean(globalThis.window?.isSecureContext && globalThis.navigator?.mediaDevices?.getUserMedia);
}

/**
 * Alasan kamera tidak bisa dipakai, atau null bila siap.
 */
export function alasanKameraTidakSiap() {
    if (!globalThis.window?.isSecureContext) {
        return "Akses kamera membutuhkan HTTPS atau localhost.";
    }
    if (!globalThis.navigator?.mediaDevices?.getUserMedia) {
        return "Browser ini tidak mendukung akses kamera.";
    }
    return null;
}

/**
 * Membuat pengendali kamera.
 *
 * @param {object} opsi
 * @param {HTMLVideoElement} opsi.video elemen video tujuan.
 * @param {() => void} opsi.onStreamAktif dipanggil setelah stream siap dan video bisa diputar.
 * @param {(pesan: string) => void} opsi.onStatus dipanggil dengan pesan status untuk UI.
 * @param {(alasan: object) => void} opsi.onTerputus dipanggil saat kamera berhenti mendadak.
 * @param {object} [opsi.mediaDevices] injeksi untuk pengujian.
 */
export function buatKendaliKamera({
    video,
    onStreamAktif = () => {},
    onStatus = () => {},
    onTerputus = () => {},
    mediaDevices = globalThis.navigator?.mediaDevices,
    batasan = BATASAN_VIDEO
}) {
    let stream = null;
    let sedangMenyalakan = false;

    function tanganiEnded() {
        if (!stream) {
            return;
        }
        matikan();
        onTerputus({
            statusMessage: "Kamera terputus atau izin dicabut.",
            statusType: "error"
        });
    }

    async function nyalakan() {
        const alasan = alasanKameraTidakSiap();
        if (alasan) {
            onStatus({ pesan: alasan, tipe: "error" });
            return { ok: false, alasan };
        }

        sedangMenyalakan = true;
        let mediaStream = null;
        try {
            mediaStream = await mediaDevices.getUserMedia({ video: batasan, audio: false });
            hentikanTrackStream(stream, tanganiEnded);
            stream = mediaStream;
            mediaStream.getVideoTracks().forEach((track) => {
                track.addEventListener("ended", tanganiEnded);
            });

            video.srcObject = mediaStream;
            await video.play();

            if (stream !== mediaStream || streamSudahMati(mediaStream)) {
                tanganiEnded();
                return { ok: false, alasan: "terputus" };
            }

            onStreamAktif();
            return { ok: true };
        } catch (err) {
            hentikanTrackStream(mediaStream, tanganiEnded);
            if (stream === mediaStream) {
                stream = null;
            }
            if (video) {
                video.srcObject = null;
            }
            onStatus({ pesan: pesanErrorKamera(err), tipe: "error" });
            return { ok: false, alasan: err?.name ?? "Error", error: err };
        } finally {
            sedangMenyalakan = false;
        }
    }

    function matikan() {
        hentikanTrackStream(stream, tanganiEnded);
        stream = null;
        if (video) {
            video.srcObject = null;
        }
    }

    return {
        nyalakan,
        matikan,
        tanganiEnded,
        sudahMati: () => streamSudahMati(stream),
        sedangMenyalakan: () => sedangMenyalakan,
        dapatkanStream: () => stream,
        punyaStream: () => stream !== null
    };
}
