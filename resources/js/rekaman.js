/**
 * Format penyimpanan dan validasi rekaman landmark tangan.
 *
 * Tujuan: menggantikan pose sintetis di unit test dengan rekaman nyata dari
 * kamera pengguna. Alat rekam ada di halaman `/lab/rekaman` (resources/js/rekaman-halaman.js)
 * yang memakai modul ini untuk menyusun berkas JSON.
 *
 * Skema berkas (versi 1):
 * {
 *   "versi": 1,
 *   "label": "Huruf P" | "halo" | "tangan-bebas" ...,
 *   "sumber": "kamera",
 *   "dibuat": "2026-12-18T10:00:00.000Z",
 *   "aspekRasio": 1.3333,
 *   "catatan": "",
 *   "frames": [
 *     {
 *       "t": 1234,
 *       "tangan": 2,
 *       "lm": [ [x, y, z] x 21 ],
 *       "tangan2": [ [x, y, z] x 21 ] | null,
 *       "sisi": ["Kanan", "Kiri"],
 *       "skorTangan": [0.97, 0.93]
 *     }
 *   ]
 * }
 *
 * `lm` = tangan utama (atau tangan pertama), `tangan2` = tangan kedua bila ada.
 * Koordinat x,y,z adalah keluaran mentah MediaPipe (0..1 ternormalisasi).
 */

export const VERSI_REKAMAN = 1;
export const REKAMAN = {
    maksFrame: 90,
    minFrame: 8,
    jumlahLandmark: 21,
    /** Sumber yang dianggap data sintetis (tidak boleh dipakai sebagai bukti akurasi nyata). */
    sumberSintetis: "sintetis"
};

function ratakanLandmark(lm) {
    return lm.map((p) => [Number(p.x.toFixed(5)), Number(p.y.toFixed(5)), Number((p.z ?? 0).toFixed(5))]);
}

function segarkanLandmark(lm) {
    return lm.map((p) => ({ x: p[0], y: p[1], z: p[2] ?? 0 }));
}

/**
 * Membuat perekam frame landmark.
 *
 * @param {object} opsi
 * @param {string} opsi.label nama isyarat yang direkam, mis. "Huruf P" atau "halo".
 * @param {number} [opsi.maksFrame] batas jumlah frame sebelum berhenti otomatis.
 * @param {string} [opsi.catatan] catatan bebas (posisi tangan, pencahayaan, dsb).
 * @param {number} [opsi.aspekRasio] lebar/tinggi tampilan saat merekam.
 */
export function buatPerekam({ label, maksFrame = REKAMAN.maksFrame, catatan = "", aspekRasio = null } = {}) {
    const frame = [];
    const dibuat = new Date().toISOString();

    function tambah({ waktu = 0, landmark = [], landmarkKedua = null, sisi = [], skorTangan = [] } = {}) {
        if (frame.length >= maksFrame) {
            return frame.length;
        }
        if (!Array.isArray(landmark) || landmark.length !== REKAMAN.jumlahLandmark) {
            return frame.length;
        }
        frame.push({
            t: Math.round(waktu),
            tangan: landmarkKedua ? 2 : 1,
            lm: ratakanLandmark(landmark),
            tangan2: landmarkKedua ? ratakanLandmark(landmarkKedua) : null,
            sisi: sisi.map((s) => s ?? null).slice(0, 2),
            skorTangan: skorTangan.map((s) => Number((s ?? 0).toFixed(4))).slice(0, 2)
        });
        return frame.length;
    }

    function reset() {
        frame.length = 0;
    }

    function selesai() {
        return {
            versi: VERSI_REKAMAN,
            label: label ?? "",
            sumber: "kamera",
            dibuat,
            aspekRasio: aspekRasio ? Number(aspekRasio.toFixed(4)) : null,
            catatan,
            frames: frame.slice()
        };
    }

    return {
        tambah,
        reset,
        selesai,
        jumlahFrame: () => frame.length,
        penuh: () => frame.length >= maksFrame,
        cukup: () => frame.length >= REKAMAN.minFrame,
        label: () => label ?? "",
        batasFrame: () => maksFrame
    };
}

function titikLandmarkValid(titik) {
    return Array.isArray(titik) && titik.length === 3 && titik.every((koordinat) => Number.isFinite(koordinat));
}

/**
 * Memeriksa apakah sebuah objek JSON sesuai skema rekaman.
 * Mengembalikan { valid, kesalahan }.
 */
export function validasiRekaman(data) {
    const kesalahan = [];
    if (!data || typeof data !== "object") {
        return { valid: false, kesalahan: ["Berkas bukan objek JSON"] };
    }
    if (data.versi !== VERSI_REKAMAN) {
        kesalahan.push(`versi harus ${VERSI_REKAMAN}, ditemukan ${JSON.stringify(data.versi)}`);
    }
    if (typeof data.label !== "string" || data.label.trim() === "") {
        kesalahan.push("label harus string tidak kosong");
    }
    if (!Array.isArray(data.frames)) {
        kesalahan.push("frames harus array");
        return { valid: false, kesalahan };
    }
    if (data.frames.length < REKAMAN.minFrame) {
        kesalahan.push(`frames minimal ${REKAMAN.minFrame}, ditemukan ${data.frames.length}`);
    }
    data.frames.forEach((f, i) => {
        if (!Array.isArray(f.lm) || f.lm.length !== REKAMAN.jumlahLandmark) {
            kesalahan.push(`frame ${i}: lm harus ${REKAMAN.jumlahLandmark} titik`);
            return;
        }
        for (let j = 0; j < f.lm.length; j += 1) {
            if (!titikLandmarkValid(f.lm[j])) {
                kesalahan.push(`frame ${i}: titik lm ${j} harus berisi tiga koordinat numerik`);
                break;
            }
        }
        if (f.tangan2 !== null && f.tangan2 !== undefined) {
            if (!Array.isArray(f.tangan2) || f.tangan2.length !== REKAMAN.jumlahLandmark) {
                kesalahan.push(`frame ${i}: tangan2 harus ${REKAMAN.jumlahLandmark} titik atau null`);
            } else {
                for (let j = 0; j < f.tangan2.length; j += 1) {
                    if (!titikLandmarkValid(f.tangan2[j])) {
                        kesalahan.push(`frame ${i}: titik tangan2 ${j} harus berisi tiga koordinat numerik`);
                        break;
                    }
                }
            }
        }
    });
    return { valid: kesalahan.length === 0, kesalahan };
}

/**
 * Mengembalikan daftar frame dalam bentuk landmark siap pakai oleh klasifikasi:
 * `[{ t, lm, lm2 }]` dengan lm berupa array objek {x,y,z}.
 */
export function framesSiapPakai(data) {
    return data.frames.map((f) => ({
        t: f.t,
        lm: segarkanLandmark(f.lm),
        lm2: f.tangan2 ? segarkanLandmark(f.tangan2) : null
    }));
}

/**
 * Ringkasan singkat untuk ditampilkan di UI.
 */
export function ringkasRekaman(data) {
    const tangan2 = data.frames.filter((f) => f.tangan2).length;
    return {
        label: data.label,
        jumlahFrame: data.frames.length,
        frameDuaTangan: tangan2,
        sumber: data.sumber ?? "kamera",
        dibuat: data.dibuat ?? null
    };
}
