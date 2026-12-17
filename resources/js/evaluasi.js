/**
 * Evaluasi akurasi klasifikasi memakai rekaman landmark.
 *
 * Dipakai oleh:
 * - halaman /lab/rekaman (menampilkan akurasi langsung setelah merekam), dan
 * - skrip Node `npm run evaluasi` (membaca fixtures/rekaman/*.json).
 *
 * Modul ini murni: tidak menyentuh DOM maupun kamera.
 */
import { hitungJari, jarak2D, tebakIsyarat } from "./gesture.js";
import { tebakBisindoDuaTangan, tebakBisindoSatuTangan } from "./bisindo.js";

/**
 * Mengubah satu frame rekaman menjadi objek analisis tangan yang dipakai classifier.
 */
export function analisisDariFrame(frame, aspectRatio = 1) {
    const daftar = [];
    const tambah = (lm, index, sisi, skorTangan) => {
        const jari = hitungJari(lm, aspectRatio);
        daftar.push({
            index,
            lm,
            jari,
            isyarat: tebakIsyarat(jari, lm, aspectRatio),
            ukuranTelapak: jarak2D(lm[0], lm[9], aspectRatio),
            sisi: sisi ?? null,
            skorTangan: skorTangan ?? 0
        });
    };

    tambah(frame.lm, 0, frame.sisi?.[0], frame.skorTangan?.[0]);
    if (frame.lm2) {
        tambah(frame.lm2, 1, frame.sisi?.[1], frame.skorTangan?.[1]);
    }
    return daftar;
}

/**
 * Mengklasifikasikan satu frame rekaman.
 *
 * @param {{lm: Array, lm2: Array|null, sisi?: Array, skorTangan?: Array}} frame
 * @param {"bisindo"|"dasar"} mode
 * @param {number} aspectRatio
 */
export function klasifikasiFrame(frame, mode = "bisindo", aspectRatio = 1) {
    const tangan = analisisDariFrame(frame, aspectRatio);
    if (tangan.length === 0) {
        return null;
    }
    if (mode === "bisindo") {
        if (tangan.length >= 2) {
            const dua = tebakBisindoDuaTangan(tangan[0], tangan[1], aspectRatio);
            if (dua) {
                return dua;
            }
        }
        return tebakBisindoSatuTangan(tangan[0], aspectRatio);
    }
    return tangan[0].isyarat;
}

/**
 * Menghitung akurasi rekaman terhadap label yang diharapkan.
 *
 * `labelHarapan` boleh berupa huruf ("P"), "Huruf P", atau kode isyarat ("halo").
 * Sebuah frame dihitung benar bila hasil klasifikasi punya huruf/kode yang sama.
 *
 * @returns {{total, benar, ditolak, akurasi, akurasiTerhadapDiterima, rincian}}
 */
export function evaluasiRekaman(frames, labelHarapan, mode = "bisindo", aspectRatio = 1) {
    const harapan = normalkanLabel(labelHarapan);
    let benar = 0;
    let ditolak = 0;
    const rincian = {};

    for (const frame of frames) {
        const hasil = klasifikasiFrame(frame, mode, aspectRatio);
        // Mode BISINDO: hasil dengan huruf null (fallback "N Jari Terbuka") berarti pose
        // belum dikenali sebagai huruf, jadi dihitung sebagai ditolak, bukan salah.
        const kunci = mode === "bisindo" ? (hasil?.huruf ?? null) : (hasil?.kode ?? null);
        if (kunci === null) {
            ditolak += 1;
            continue;
        }
        if (kunci === harapan) {
            benar += 1;
        } else {
            rincian[kunci] = (rincian[kunci] ?? 0) + 1;
        }
    }

    const total = frames.length;
    const diterima = total - ditolak;
    return {
        total,
        benar,
        ditolak,
        akurasi: total > 0 ? benar / total : 0,
        akurasiTerhadapDiterima: diterima > 0 ? benar / diterima : 0,
        rincian
    };
}

/**
 * Menormalkan label rekaman menjadi kunci pembanding.
 * "Huruf P" -> "P", "huruf p" -> "P", "halo" -> "halo".
 */
export function normalkanLabel(label) {
    if (typeof label !== "string") {
        return "";
    }
    const bersih = label.trim();
    const cocokHuruf = bersih.match(/^huruf\s+([a-z])$/i);
    if (cocokHuruf) {
        return cocokHuruf[1].toUpperCase();
    }
    if (/^[a-z]$/i.test(bersih)) {
        return bersih.toUpperCase();
    }
    return bersih.toLowerCase();
}

/**
 * Menggabungkan hasil beberapa rekaman menjadi satu ringkasan.
 */
export function ringkasEvaluasi(daftar) {
    const perLabel = {};
    let totalFrame = 0;
    let totalBenar = 0;

    for (const item of daftar) {
        totalFrame += item.evaluasi.total;
        totalBenar += item.evaluasi.benar;
        const kunci = normalkanLabel(item.label);
        if (!perLabel[kunci]) {
            perLabel[kunci] = { total: 0, benar: 0, ditolak: 0 };
        }
        perLabel[kunci].total += item.evaluasi.total;
        perLabel[kunci].benar += item.evaluasi.benar;
        perLabel[kunci].ditolak += item.evaluasi.ditolak;
    }

    return {
        jumlahRekaman: daftar.length,
        totalFrame,
        totalBenar,
        akurasi: totalFrame > 0 ? totalBenar / totalFrame : 0,
        perLabel
    };
}
