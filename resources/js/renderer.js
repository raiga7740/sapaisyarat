/**
 * Penggambaran overlay landmark di atas video kamera.
 *
 * Bebas dari MediaPipe: koneksi sendi diterima sebagai parameter, bukan diimpor,
 * sehingga modul ini bisa diuji dengan konteks canvas tiruan.
 */

/** Warna sorotan tangan utama dan tangan pendukung. */
export const WARNA_TANGAN = {
    utama: "#14b8a6",
    pendukung: "#94a3b8",
    nomor: "#fde047"
};

export const KETEBALAN_GARIS = {
    utama: 2.5,
    pendukung: 1.5
};

export const GAYA_NOMOR = {
    font: "600 11px sans-serif",
    offsetX: 6,
    offsetY: -6
};

/**
 * Menyelaraskan ukuran canvas dengan ukuran intrinsik video.
 * Mengembalikan true bila ukuran berubah.
 */
export function sinkronkanUkuranCanvas(canvas, video) {
    if (!canvas || !video || !video.videoWidth || !video.videoHeight) {
        return false;
    }
    if (canvas.width === video.videoWidth && canvas.height === video.videoHeight) {
        return false;
    }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    return true;
}

/**
 * Menghitung rasio aspek yang benar-benar terlihat oleh pengguna.
 *
 * `element.clientWidth/clientHeight` adalah ukuran tampilan setelah CSS
 * `object-fit: cover` memotong video. Memakai `canvas.width/canvas.height`
 * (ukuran intrinsik) salah ketika kamera memberi rasio berbeda dari kotak
 * pratinjau, sehingga semua jarak ternormalisasi menjadi miring.
 *
 * Prioritas: ukuran tampilan -> ukuran canvas -> 1.
 */
export function rasioTampilan(canvas, video) {
    const lebar = video?.clientWidth || canvas?.clientWidth || 0;
    const tinggi = video?.clientHeight || canvas?.clientHeight || 0;
    if (lebar > 0 && tinggi > 0) {
        return lebar / tinggi;
    }
    if (canvas && canvas.width > 0 && canvas.height > 0) {
        return canvas.width / canvas.height;
    }
    return 1;
}

export function bersihkanCanvas(ctx, canvas) {
    if (!ctx || !canvas) {
        return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/**
 * Menggambar nomor titik sendi 0-20. Skala X dibalik agar angka tetap terbaca
 * meski elemen canvas dicerminkan oleh CSS `transform: scaleX(-1)`.
 */
export function gambarNomorTitik(ctx, canvas, landmarks) {
    if (!ctx || !canvas || !landmarks) {
        return;
    }
    ctx.font = GAYA_NOMOR.font;
    ctx.fillStyle = WARNA_TANGAN.nomor;
    for (let i = 0; i < landmarks.length; i += 1) {
        const titik = landmarks[i];
        ctx.save();
        ctx.translate(titik.x * canvas.width, titik.y * canvas.height);
        ctx.scale(-1, 1);
        ctx.fillText(String(i), GAYA_NOMOR.offsetX, GAYA_NOMOR.offsetY);
        ctx.restore();
    }
}

/**
 * Menggambar seluruh tangan hasil deteksi.
 *
 * @param {object} opsi
 * @param {CanvasRenderingContext2D} opsi.ctx
 * @param {HTMLCanvasElement} opsi.canvas
 * @param {Array<{lm: Array, index: number}>} opsi.analisisTangan
 * @param {object} opsi.drawingUtils instance DrawingUtils MediaPipe.
 * @param {Array} opsi.koneksi daftar koneksi sendi (HandLandmarker.HAND_CONNECTIONS).
 * @param {(tangan: object) => boolean} opsi.adalahUtama penentu tangan yang disorot.
 * @param {boolean} opsi.tampilkanNomor
 */
export function gambarTangan({ ctx, canvas, analisisTangan, drawingUtils, koneksi, adalahUtama, tampilkanNomor }) {
    for (const tangan of analisisTangan) {
        const disorot = adalahUtama(tangan);
        drawingUtils?.drawConnectors(tangan.lm, koneksi, {
            color: disorot ? WARNA_TANGAN.utama : WARNA_TANGAN.pendukung,
            lineWidth: disorot ? KETEBALAN_GARIS.utama : KETEBALAN_GARIS.pendukung
        });
        if (tampilkanNomor) {
            gambarNomorTitik(ctx, canvas, tangan.lm);
        }
    }
}
