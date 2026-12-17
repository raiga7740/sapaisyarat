/**
 * Test kalibrasi classifier BISINDO.
 *
 * Dua angka dijaga di sini:
 * 1. Batas atas false positive pada landmark acak (pose yang bukan huruf apa pun).
 * 2. Batas bawah recall pada pose huruf asli yang diberi derau ringan.
 *
 * Test ini mencegah perubahan ambang di thresholds.js diam-diam merusak salah satu
 * sisi. Bila sengaja mengubah perilaku, sesuaikan batasnya dan catat alasannya.
 *
 * Angka acuan sebelum gerbang keyakinan ditambahkan: false positive 5.48%
 * (1096 dari 20.000 pasangan), hampir seluruhnya terbaca sebagai huruf G.
 */
import test from "node:test";
import assert from "node:assert/strict";

import { hitungJari, jarak2D, tebakIsyarat } from "../../resources/js/gesture.js";
import { tebakBisindoDuaTangan, tebakBisindoSatuTangan, skorKeyakinan } from "../../resources/js/bisindo.js";
import { KEYAKINAN } from "../../resources/js/thresholds.js";

const AR = 4 / 3;

function buatTangan(lm, index = 0) {
    const jari = hitungJari(lm, AR);
    return {
        index,
        lm,
        jari,
        isyarat: tebakIsyarat(jari, lm, AR),
        ukuranTelapak: jarak2D(lm[0], lm[9], AR),
        sisi: index === 0 ? "Kanan" : "Kiri",
        skorTangan: 0.95
    };
}

/** PRNG deterministik agar kegagalan bisa direproduksi persis. */
function buatAcak(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

function landmarkAcak(acak) {
    const cx = 0.2 + acak() * 0.6;
    const cy = 0.2 + acak() * 0.6;
    return Array.from({ length: 21 }, (_, i) => ({
        x: cx + (acak() - 0.5) * (i === 0 ? 0.12 : 0.3),
        y: cy + (acak() - 0.5) * (i === 0 ? 0.12 : 0.3)
    }));
}

function buatDerau(acak) {
    return (sigma) => {
        const gauss = () => {
            let u = 0;
            let v = 0;
            while (u === 0) u = acak();
            while (v === 0) v = acak();
            return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
        };
        return (lm) => lm.map((p) => ({ x: p.x + sigma * gauss(), y: p.y + sigma * gauss() }));
    };
}

function buatTelunjukArah(tipX, tipY, mcpX, mcpY) {
    const pipX = mcpX + (tipX - mcpX) * 0.42;
    const pipY = mcpY + (tipY - mcpY) * 0.42;
    const dipX = mcpX + (tipX - mcpX) * 0.72;
    const dipY = mcpY + (tipY - mcpY) * 0.72;
    const wristX = mcpX - (tipX - mcpX) * 0.75;
    const wristY = mcpY - (tipY - mcpY) * 0.75 + 0.08;
    return [
        { x: wristX, y: wristY },
        { x: wristX + 0.02, y: wristY - 0.04 },
        { x: mcpX + 0.01, y: mcpY + 0.05 },
        { x: mcpX + 0.03, y: mcpY + 0.03 },
        { x: mcpX + 0.04, y: mcpY + 0.02 },
        { x: mcpX, y: mcpY },
        { x: pipX, y: pipY },
        { x: dipX, y: dipY },
        { x: tipX, y: tipY },
        { x: mcpX + 0.04, y: mcpY + 0.02 },
        { x: mcpX + 0.04, y: mcpY - 0.03 },
        { x: mcpX + 0.04, y: mcpY + 0.03 },
        { x: mcpX + 0.04, y: mcpY + 0.08 },
        { x: mcpX + 0.08, y: mcpY + 0.03 },
        { x: mcpX + 0.08, y: mcpY - 0.02 },
        { x: mcpX + 0.08, y: mcpY + 0.04 },
        { x: mcpX + 0.08, y: mcpY + 0.09 },
        { x: mcpX + 0.12, y: mcpY + 0.05 },
        { x: mcpX + 0.12, y: mcpY },
        { x: mcpX + 0.12, y: mcpY + 0.06 },
        { x: mcpX + 0.12, y: mcpY + 0.1 }
    ];
}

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

const HURUF_C = [
    { x: 0.5, y: 0.8 },
    { x: 0.45, y: 0.74 },
    { x: 0.42, y: 0.66 },
    { x: 0.4, y: 0.58 },
    { x: 0.39, y: 0.5 },
    { x: 0.47, y: 0.56 },
    { x: 0.44, y: 0.42 },
    { x: 0.38, y: 0.38 },
    { x: 0.34, y: 0.41 },
    { x: 0.51, y: 0.55 },
    { x: 0.49, y: 0.42 },
    { x: 0.42, y: 0.39 },
    { x: 0.38, y: 0.43 },
    { x: 0.55, y: 0.57 },
    { x: 0.54, y: 0.45 },
    { x: 0.47, y: 0.43 },
    { x: 0.43, y: 0.46 },
    { x: 0.59, y: 0.61 },
    { x: 0.58, y: 0.51 },
    { x: 0.52, y: 0.49 },
    { x: 0.48, y: 0.52 }
];

const batang = buatTelunjukArah(0.42, 0.25, 0.42, 0.56);
const pKanan = HURUF_O.map((p) => ({ x: p.x + 0.11, y: p.y - 0.17 }));
pKanan[8] = { x: 0.44, y: 0.27 };
pKanan[4] = { x: 0.44, y: 0.36 };

const POSE_DUA_TANGAN = [
    ["T", batang, buatTelunjukArah(0.35, 0.25, 0.6, 0.25)],
    ["P", batang, pKanan],
    ["Q", HURUF_O, buatTelunjukArah(0.37, 0.49, 0.48, 0.7)],
    ["E", HURUF_C, buatTelunjukArah(0.36, 0.48, 0.6, 0.48)]
];

test("skorKeyakinan menjepit nilai ke rentang 0..1 dan aman untuk input kosong", () => {
    assert.equal(skorKeyakinan([]), 0);
    assert.equal(skorKeyakinan(null), 0);
    assert.equal(skorKeyakinan([0, 0, 0]), 0);
    assert.equal(skorKeyakinan([1, 1, 1]), 1);
    assert.equal(skorKeyakinan([2, -3]), 0.5, "nilai di luar rentang harus dijepit");
    assert.equal(skorKeyakinan([0.5]), 0.5);
});

test("huruf hasil klasifikasi membawa skor keyakinan yang melewati ambang", () => {
    const hasil = tebakBisindoDuaTangan(buatTangan(batang), buatTangan(pKanan, 1), AR);
    assert.equal(hasil?.huruf, "P");
    assert.equal(typeof hasil.keyakinan, "number");
    assert.ok(hasil.keyakinan >= KEYAKINAN.duaTanganMin, "skor yang diterima harus >= ambang");
    assert.ok(hasil.keyakinan <= 1, "skor tidak boleh melebihi 1");

    const satu = tebakBisindoSatuTangan(buatTangan(HURUF_O), AR);
    assert.equal(satu?.huruf, "O");
    assert.equal(satu.keyakinan, 1);
});

test("false positive pada 20.000 pasangan landmark acak di bawah 1,5%", () => {
    const acak = buatAcak(987654321);
    const N = 20000;
    let diterima = 0;
    const sebaran = {};

    for (let i = 0; i < N; i += 1) {
        const h1 = buatTangan(landmarkAcak(acak), 0);
        const h2 = buatTangan(landmarkAcak(acak), 1);
        const hasil = tebakBisindoDuaTangan(h1, h2, AR);
        if (hasil?.huruf) {
            diterima += 1;
            sebaran[hasil.huruf] = (sebaran[hasil.huruf] ?? 0) + 1;
        }
    }

    const persen = (diterima / N) * 100;
    assert.ok(
        persen < 1.5,
        `false positive ${persen.toFixed(2)}% melewati batas 1.5% (sebaran: ${JSON.stringify(sebaran)})`
    );
    assert.ok(diterima < 1096, "harus lebih baik daripada baseline tanpa gerbang keyakinan (1096)");
});

test("recall pose huruf asli dengan derau ringan tetap di atas 75%", () => {
    const acak = buatAcak(24680);
    const derau = buatDerau(acak);
    const ITER = 200;
    const sigma = 0.004;
    const laporan = [];

    for (const [huruf, kiri, kanan] of POSE_DUA_TANGAN) {
        let benar = 0;
        for (let i = 0; i < ITER; i += 1) {
            const h1 = buatTangan(derau(sigma)(kiri), 0);
            const h2 = buatTangan(derau(sigma)(kanan), 1);
            if (tebakBisindoDuaTangan(h1, h2, AR)?.huruf === huruf) {
                benar += 1;
            }
        }
        const recall = (benar / ITER) * 100;
        laporan.push(`${huruf}=${recall.toFixed(0)}%`);
        assert.ok(recall >= 75, `recall huruf ${huruf} hanya ${recall.toFixed(1)}% (${laporan.join(", ")})`);
    }
});

test("pose yang bukan huruf ditolak, bukan dipaksa menjadi huruf terdekat", () => {
    const acak = buatAcak(555);
    const derau = buatDerau(acak);
    // Dua telapak terbuka acak berdekatan: dulu sering terbaca G atau S.
    const telapak = [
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

    let salahKepalan = 0;
    const ITER = 200;
    for (let i = 0; i < ITER; i += 1) {
        const digeser = derau(0.03)(telapak);
        const h1 = buatTangan(digeser, 0);
        const h2 = buatTangan(
            digeser.map((p) => ({ x: p.x + 0.1, y: p.y + 0.1 })),
            1
        );
        const hasil = tebakBisindoDuaTangan(h1, h2, AR);
        if (hasil?.huruf === "G") {
            salahKepalan += 1;
        }
    }
    assert.equal(salahKepalan, 0, "telapak terbuka tidak boleh dianggap dua kepalan (huruf G)");
});
