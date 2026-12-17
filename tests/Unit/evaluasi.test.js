import test from "node:test";
import assert from "node:assert/strict";

import {
    analisisDariFrame,
    evaluasiRekaman,
    klasifikasiFrame,
    normalkanLabel,
    ringkasEvaluasi
} from "../../resources/js/evaluasi.js";
import { VERSI_REKAMAN, framesSiapPakai } from "../../resources/js/rekaman.js";

const AR = 4 / 3;

const HURUF_O = [
    { x: 0.52, y: 0.78 },
    { x: 0.46, y: 0.74 },
    { x: 0.41, y: 0.66 },
    { x: 0.37, y: 0.57 },
    { x: 0.35, y: 0.47 },
    { x: 0.47, y: 0.56 },
    { x: 0.44, y: 0.42 },
    { x: 0.39, y: 0.41 },
    { x: 0.35, y: 0.45 },
    { x: 0.51, y: 0.55 },
    { x: 0.49, y: 0.42 },
    { x: 0.43, y: 0.41 },
    { x: 0.39, y: 0.46 },
    { x: 0.55, y: 0.57 },
    { x: 0.54, y: 0.45 },
    { x: 0.48, y: 0.45 },
    { x: 0.44, y: 0.49 },
    { x: 0.59, y: 0.61 },
    { x: 0.58, y: 0.51 },
    { x: 0.52, y: 0.51 },
    { x: 0.48, y: 0.54 }
];

const TELAPAK_TERBUKA = [
    { x: 0.5, y: 0.8 },
    { x: 0.43, y: 0.74 },
    { x: 0.39, y: 0.66 },
    { x: 0.35, y: 0.59 },
    { x: 0.31, y: 0.53 },
    { x: 0.44, y: 0.56 },
    { x: 0.42, y: 0.44 },
    { x: 0.41, y: 0.36 },
    { x: 0.4, y: 0.29 },
    { x: 0.5, y: 0.54 },
    { x: 0.5, y: 0.41 },
    { x: 0.5, y: 0.32 },
    { x: 0.5, y: 0.24 },
    { x: 0.56, y: 0.56 },
    { x: 0.57, y: 0.44 },
    { x: 0.58, y: 0.36 },
    { x: 0.59, y: 0.29 },
    { x: 0.61, y: 0.6 },
    { x: 0.64, y: 0.5 },
    { x: 0.66, y: 0.43 },
    { x: 0.68, y: 0.37 }
];

function frame(lm, lm2 = null, sisi = ["Kanan"]) {
    return { lm, lm2, sisi, skorTangan: [0.95, 0.9] };
}

function berkasRekaman(label, frames) {
    return {
        versi: VERSI_REKAMAN,
        label,
        sumber: "kamera",
        dibuat: "2026-12-18T10:00:00.000Z",
        aspekRasio: 1.3333,
        catatan: "",
        frames: frames.map((f, i) => ({
            t: i * 33,
            tangan: f.lm2 ? 2 : 1,
            lm: f.lm.map((p) => [p.x, p.y, 0]),
            tangan2: f.lm2 ? f.lm2.map((p) => [p.x, p.y, 0]) : null,
            sisi: f.sisi,
            skorTangan: f.skorTangan
        }))
    };
}

test("normalkanLabel menerima huruf, 'Huruf X', dan kode isyarat", () => {
    assert.equal(normalkanLabel("Huruf P"), "P");
    assert.equal(normalkanLabel("huruf p"), "P");
    assert.equal(normalkanLabel("P"), "P");
    assert.equal(normalkanLabel(" p "), "P");
    assert.equal(normalkanLabel("halo"), "halo");
    assert.equal(normalkanLabel("Tangan Bebas"), "tangan bebas");
    assert.equal(normalkanLabel(null), "");
    assert.equal(normalkanLabel(42), "");
});

test("analisisDariFrame menghasilkan satu tangan untuk frame satu tangan", () => {
    const daftar = analisisDariFrame(frame(HURUF_O), AR);
    assert.equal(daftar.length, 1);
    assert.equal(daftar[0].index, 0);
    assert.equal(daftar[0].sisi, "Kanan");
    assert.equal(typeof daftar[0].ukuranTelapak, "number");
    assert.ok(daftar[0].ukuranTelapak > 0);
});

test("klasifikasiFrame memakai classifier 2 tangan bila frame punya dua tangan", () => {
    const satu = klasifikasiFrame(frame(HURUF_O), "bisindo", AR);
    assert.equal(satu?.huruf, "O");

    const dua = klasifikasiFrame(frame(HURUF_O, TELAPAK_TERBUKA, ["Kanan", "Kiri"]), "bisindo", AR);
    assert.ok(dua !== null, "dua tangan harus menghasilkan sesuatu atau null, bukan error");
});

test("evaluasiRekaman menghitung akurasi terhadap label harapan", () => {
    const frames = framesSiapPakai(
        berkasRekaman(
            "Huruf O",
            Array.from({ length: 10 }, () => frame(HURUF_O))
        )
    );
    const hasil = evaluasiRekaman(frames, "Huruf O", "bisindo", AR);
    assert.equal(hasil.total, 10);
    assert.equal(hasil.benar, 10);
    assert.equal(hasil.ditolak, 0);
    assert.equal(hasil.akurasi, 1);
    assert.equal(hasil.akurasiTerhadapDiterima, 1);
});

test("evaluasiRekaman memisahkan frame yang ditolak dari frame yang salah", () => {
    // Pose telapak terbuka satu tangan tidak dipetakan ke huruf apa pun (fallback jari-N).
    const frames = framesSiapPakai(
        berkasRekaman("Huruf P", [frame(TELAPAK_TERBUKA), frame(TELAPAK_TERBUKA), frame(HURUF_O)])
    );
    const hasil = evaluasiRekaman(frames, "Huruf P", "bisindo", AR);
    assert.equal(hasil.total, 3);
    assert.equal(hasil.benar, 0);
    assert.ok(hasil.ditolak > 0, "setidaknya satu frame harus ditolak sebagai bukan huruf");
    assert.equal(hasil.ditolak + Object.values(hasil.rincian).reduce((a, b) => a + b, 0), 3);
});

test("evaluasiRekaman aman untuk daftar frame kosong", () => {
    const hasil = evaluasiRekaman([], "Huruf O", "bisindo", AR);
    assert.equal(hasil.total, 0);
    assert.equal(hasil.akurasi, 0);
    assert.equal(hasil.akurasiTerhadapDiterima, 0);
});

test("ringkasEvaluasi menggabungkan beberapa rekaman per label", () => {
    const framesO = framesSiapPakai(
        berkasRekaman(
            "Huruf O",
            Array.from({ length: 4 }, () => frame(HURUF_O))
        )
    );
    const ringkas = ringkasEvaluasi([
        { label: "Huruf O", evaluasi: evaluasiRekaman(framesO, "Huruf O", "bisindo", AR) },
        { label: "huruf o", evaluasi: evaluasiRekaman(framesO, "Huruf O", "bisindo", AR) }
    ]);
    assert.equal(ringkas.jumlahRekaman, 2);
    assert.equal(ringkas.totalFrame, 8);
    assert.equal(ringkas.totalBenar, 8);
    assert.equal(ringkas.akurasi, 1);
    assert.equal(ringkas.perLabel.O.total, 8);
});
