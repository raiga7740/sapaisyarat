import test from "node:test";
import assert from "node:assert/strict";

import { hitungJari, jarak2D } from "../../resources/js/gesture.js";
import {
    buatPelacakBisindo,
    deteksiBisindoDinamis,
    tebakBisindoDuaTangan,
    tebakBisindoSatuTangan
} from "../../resources/js/bisindo.js";

const AR = 4 / 3;

function buatAnalisisTangan(lm, { index = 0, sisi = "Kanan", skorTangan = 0.95 } = {}) {
    return {
        index,
        lm,
        jari: hitungJari(lm, AR),
        isyarat: { kode: "uji", nama: "Uji" },
        ukuranTelapak: jarak2D(lm[0], lm[9], AR),
        sisi,
        skorTangan
    };
}

function geser(points, dx, dy) {
    return points.map((pt) => ({ x: pt.x + dx, y: pt.y + dy }));
}

function cerminX(points, cx = 0.5) {
    return points.map((pt) => ({ x: cx * 2 - pt.x, y: pt.y }));
}

// Pose dasar 1 tangan.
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

const KEPALAN = [
    { x: 0.5, y: 0.78 },
    { x: 0.44, y: 0.72 },
    { x: 0.41, y: 0.64 },
    { x: 0.45, y: 0.58 },
    { x: 0.51, y: 0.57 },
    { x: 0.44, y: 0.56 },
    { x: 0.44, y: 0.49 },
    { x: 0.45, y: 0.56 },
    { x: 0.46, y: 0.62 },
    { x: 0.5, y: 0.55 },
    { x: 0.5, y: 0.48 },
    { x: 0.5, y: 0.56 },
    { x: 0.5, y: 0.62 },
    { x: 0.56, y: 0.56 },
    { x: 0.56, y: 0.5 },
    { x: 0.55, y: 0.57 },
    { x: 0.55, y: 0.63 },
    { x: 0.61, y: 0.59 },
    { x: 0.6, y: 0.54 },
    { x: 0.59, y: 0.6 },
    { x: 0.58, y: 0.65 }
];

function buatPose({ jempol = false, telunjuk = false, tengah = false, manis = false, kelingking = false }) {
    const sumber = [
        [jempol, 1, 4],
        [telunjuk, 5, 8],
        [tengah, 9, 12],
        [manis, 13, 16],
        [kelingking, 17, 20]
    ];
    const lm = [{ ...TELAPAK_TERBUKA[0] }];
    for (const [terbuka, awal, akhir] of sumber) {
        const ref = terbuka ? TELAPAK_TERBUKA : KEPALAN;
        for (let i = awal; i <= akhir; i += 1) {
            lm[i] = { ...ref[i] };
        }
    }
    return lm;
}

const HURUF_C = [
    { x: 0.52, y: 0.78 },
    { x: 0.46, y: 0.74 },
    { x: 0.41, y: 0.66 },
    { x: 0.37, y: 0.6 },
    { x: 0.34, y: 0.56 },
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

const HURUF_L = [
    { x: 0.5, y: 0.8 },
    { x: 0.56, y: 0.76 },
    { x: 0.62, y: 0.73 },
    { x: 0.68, y: 0.72 },
    { x: 0.74, y: 0.72 },
    { x: 0.47, y: 0.56 },
    { x: 0.47, y: 0.43 },
    { x: 0.47, y: 0.34 },
    { x: 0.47, y: 0.25 },
    { x: 0.51, y: 0.55 },
    { x: 0.51, y: 0.48 },
    { x: 0.51, y: 0.56 },
    { x: 0.51, y: 0.62 },
    { x: 0.55, y: 0.56 },
    { x: 0.55, y: 0.5 },
    { x: 0.55, y: 0.57 },
    { x: 0.55, y: 0.63 },
    { x: 0.6, y: 0.59 },
    { x: 0.59, y: 0.54 },
    { x: 0.59, y: 0.6 },
    { x: 0.58, y: 0.65 }
];

const HURUF_I = buatPose({ telunjuk: true });
const HURUF_V = buatPose({ telunjuk: true, tengah: true });
const HURUF_U_POSTER = buatPose({ jempol: true, kelingking: true });

const HURUF_U_RAPAT = [
    { x: 0.5, y: 0.8 },
    { x: 0.44, y: 0.74 },
    { x: 0.42, y: 0.65 },
    { x: 0.47, y: 0.6 },
    { x: 0.52, y: 0.6 },
    { x: 0.46, y: 0.56 },
    { x: 0.46, y: 0.44 },
    { x: 0.46, y: 0.35 },
    { x: 0.46, y: 0.26 },
    { x: 0.5, y: 0.55 },
    { x: 0.5, y: 0.43 },
    { x: 0.5, y: 0.34 },
    { x: 0.5, y: 0.25 },
    { x: 0.55, y: 0.56 },
    { x: 0.55, y: 0.5 },
    { x: 0.55, y: 0.57 },
    { x: 0.55, y: 0.63 },
    { x: 0.6, y: 0.59 },
    { x: 0.59, y: 0.54 },
    { x: 0.59, y: 0.6 },
    { x: 0.58, y: 0.65 }
];

// Helper pembuat jari telunjuk arah bebas untuk huruf 2-tangan.
function buatTelunjukArah(tipX, tipY, mcpX, mcpY, jempol = null) {
    const pipX = mcpX + (tipX - mcpX) * 0.42;
    const pipY = mcpY + (tipY - mcpY) * 0.42;
    const dipX = mcpX + (tipX - mcpX) * 0.72;
    const dipY = mcpY + (tipY - mcpY) * 0.72;
    const wristX = mcpX - (tipX - mcpX) * 0.75;
    const wristY = mcpY - (tipY - mcpY) * 0.75 + 0.08;

    const j = jempol ?? [
        { x: wristX + 0.02, y: wristY - 0.04 },
        { x: mcpX + 0.01, y: mcpY + 0.05 },
        { x: mcpX + 0.03, y: mcpY + 0.03 },
        { x: mcpX + 0.04, y: mcpY + 0.02 }
    ];

    return [
        { x: wristX, y: wristY },
        j[0],
        j[1],
        j[2],
        j[3],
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

test("tebakBisindoSatuTangan mengenali 6 huruf 1-tangan (C, I, L, O, U, V) tanpa bentrok dengan kepalan", () => {
    const kasus = [
        ["C", HURUF_C],
        ["I", HURUF_I],
        ["L", HURUF_L],
        ["O", HURUF_O],
        ["U", HURUF_U_POSTER],
        ["U", HURUF_U_RAPAT],
        ["V", HURUF_V]
    ];

    for (const [huruf, lm] of kasus) {
        const hasil = tebakBisindoSatuTangan(buatAnalisisTangan(lm), AR);
        assert.equal(hasil.huruf, huruf, `Gagal mengenali huruf ${huruf}`);
        assert.equal(hasil.nama, `Huruf ${huruf}`);
    }

    const hasilKepalan = tebakBisindoSatuTangan(buatAnalisisTangan(KEPALAN), AR);
    assert.equal(hasilKepalan.huruf, null);
    assert.equal(hasilKepalan.kode, "jari-0");
});

test("tebakBisindoDuaTangan mengenali seluruh 17 huruf 2-tangan dari poster", () => {
    // A: segitiga telunjuk bertemu di atas, jempol di bawah.
    const aKiri = [
        { x: 0.34, y: 0.72 },
        { x: 0.38, y: 0.68 },
        { x: 0.41, y: 0.63 },
        { x: 0.45, y: 0.63 },
        { x: 0.49, y: 0.63 },
        { x: 0.4, y: 0.56 },
        { x: 0.43, y: 0.48 },
        { x: 0.46, y: 0.41 },
        { x: 0.49, y: 0.35 },
        { x: 0.38, y: 0.58 },
        { x: 0.35, y: 0.53 },
        { x: 0.37, y: 0.6 },
        { x: 0.39, y: 0.65 },
        { x: 0.36, y: 0.61 },
        { x: 0.33, y: 0.56 },
        { x: 0.35, y: 0.63 },
        { x: 0.37, y: 0.68 },
        { x: 0.34, y: 0.64 },
        { x: 0.31, y: 0.59 },
        { x: 0.33, y: 0.66 },
        { x: 0.35, y: 0.7 }
    ];
    const aKanan = cerminX(aKiri, 0.5);
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(aKiri), buatAnalisisTangan(aKanan, { index: 1, sisi: "Kiri" }), AR)
            ?.huruf,
        "A"
    );

    // Batang vertikal standar untuk B, D, F, K, P, T.
    const batang = buatTelunjukArah(0.42, 0.25, 0.42, 0.56);

    // B: telunjuk tegak + dua lengkungan menempel di atas & tengah batang.
    const bKanan = geser(KEPALAN, 0.08, -0.14);
    bKanan[8] = { x: 0.44, y: 0.27 };
    bKanan[12] = { x: 0.44, y: 0.43 };
    bKanan[4] = { x: 0.52, y: 0.52 };
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(batang), buatAnalisisTangan(bKanan, { index: 1 }), AR)?.huruf,
        "B"
    );

    // D: telunjuk tegak + lengkungan C penuh atas-bawah.
    const dKanan = cerminX(HURUF_C, 0.48);
    dKanan[8] = { x: 0.44, y: 0.27 };
    dKanan[4] = { x: 0.44, y: 0.55 };
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(batang), buatAnalisisTangan(dKanan, { index: 1 }), AR)?.huruf,
        "D"
    );

    // E: bentuk C + telunjuk horizontal di tengah bukaan C.
    const eKanan = buatTelunjukArah(0.36, 0.48, 0.6, 0.48);
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(HURUF_C), buatAnalisisTangan(eKanan, { index: 1 }), AR)?.huruf,
        "E"
    );

    // F: telunjuk tegak + dua jari horizontal melintang atas.
    const fKanan = buatTelunjukArah(0.36, 0.3, 0.62, 0.3);
    fKanan[9] = { x: 0.62, y: 0.36 };
    fKanan[10] = { x: 0.51, y: 0.36 };
    fKanan[11] = { x: 0.43, y: 0.36 };
    fKanan[12] = { x: 0.36, y: 0.36 };
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(batang), buatAnalisisTangan(fKanan, { index: 1 }), AR)?.huruf,
        "F"
    );

    // G: dua kepalan ditumpuk vertikal.
    assert.equal(
        tebakBisindoDuaTangan(
            buatAnalisisTangan(geser(KEPALAN, 0, -0.18)),
            buatAnalisisTangan(geser(KEPALAN, 0, 0.08), { index: 1 }),
            AR
        )?.huruf,
        "G"
    );

    // H: dua telunjuk tegak sejajar dihubungkan jempol horizontal.
    const hKiri = buatTelunjukArah(0.38, 0.25, 0.38, 0.56, [
        { x: 0.41, y: 0.62 },
        { x: 0.43, y: 0.45 },
        { x: 0.49, y: 0.45 },
        { x: 0.55, y: 0.45 }
    ]);
    const hKanan = buatTelunjukArah(0.58, 0.25, 0.58, 0.56);
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(hKiri), buatAnalisisTangan(hKanan, { index: 1 }), AR)?.huruf,
        "H"
    );

    // K: telunjuk tegak disentuh tengah batang oleh telunjuk tangan lain.
    const kKanan = buatTelunjukArah(0.43, 0.43, 0.62, 0.48);
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(batang), buatAnalisisTangan(kKanan, { index: 1 }), AR)?.huruf,
        "K"
    );

    // M & N: telapak terbuka ditumpangi 3 jari (M) atau 2 jari (N).
    const tigaJariDepan = buatPose({ telunjuk: true, tengah: true, manis: true });
    const duaJariDepan = buatPose({ telunjuk: true, tengah: true });
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(TELAPAK_TERBUKA), buatAnalisisTangan(tigaJariDepan, { index: 1 }), AR)
            ?.huruf,
        "M"
    );
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(TELAPAK_TERBUKA), buatAnalisisTangan(duaJariDepan, { index: 1 }), AR)
            ?.huruf,
        "N"
    );

    // P: telunjuk tegak + lingkaran kecil di bagian atas saja.
    const pKanan = geser(HURUF_O, 0.11, -0.17);
    pKanan[8] = { x: 0.44, y: 0.27 };
    pKanan[4] = { x: 0.44, y: 0.36 };
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(batang), buatAnalisisTangan(pKanan, { index: 1 }), AR)?.huruf,
        "P"
    );

    // Q: bentuk O + telunjuk menunjuk bagian bawah lingkaran.
    const qKanan = buatTelunjukArah(0.37, 0.49, 0.48, 0.7);
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(HURUF_O), buatAnalisisTangan(qKanan, { index: 1 }), AR)?.huruf,
        "Q"
    );

    // S: dua lengkungan C ditumpuk vertikal.
    assert.equal(
        tebakBisindoDuaTangan(
            buatAnalisisTangan(geser(HURUF_C, 0, -0.18)),
            buatAnalisisTangan(geser(HURUF_C, 0, 0.1), { index: 1 }),
            AR
        )?.huruf,
        "S"
    );

    // T: telunjuk tegak + telunjuk horizontal tepat di puncaknya.
    const tKanan = buatTelunjukArah(0.35, 0.25, 0.6, 0.25);
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(batang), buatAnalisisTangan(tKanan, { index: 1 }), AR)?.huruf,
        "T"
    );

    // W: dua tangan U/V berdampingan.
    assert.equal(
        tebakBisindoDuaTangan(
            buatAnalisisTangan(geser(HURUF_U_POSTER, -0.16, 0)),
            buatAnalisisTangan(geser(HURUF_U_POSTER, 0.16, 0), { index: 1 }),
            AR
        )?.huruf,
        "W"
    );

    // X: dua telunjuk saling menyilang di tengah.
    const xKiri = buatTelunjukArah(0.6, 0.3, 0.4, 0.56);
    const xKanan = buatTelunjukArah(0.4, 0.3, 0.6, 0.56);
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(xKiri), buatAnalisisTangan(xKanan, { index: 1 }), AR)?.huruf,
        "X"
    );

    // Y: V di atas disangga telunjuk tegak di pangkal bawah.
    const yAtas = geser(HURUF_V, 0, -0.2);
    const yBawah = buatTelunjukArah(0.5, 0.6, 0.5, 0.84);
    assert.equal(
        tebakBisindoDuaTangan(buatAnalisisTangan(yAtas), buatAnalisisTangan(yBawah, { index: 1 }), AR)?.huruf,
        "Y"
    );
});

test("deteksiBisindoDinamis mendeteksi J dan R tanpa false positive saat membuka kepalan ke C", () => {
    // J: kelingking terbuka bergerak turun melengkung menyamping.
    const frameJ = [0, 1, 2, 3].map((step) => {
        const lm = geser(buatPose({ kelingking: true }), -step * 0.03, step * 0.04);
        return buatAnalisisTangan(lm);
    });
    assert.equal(deteksiBisindoDinamis(frameJ, AR)?.huruf, "J");

    // R: jempol & jari tengah rapat lalu cepat membuka (jentikan jari).
    const rRapat = buatPose({});
    rRapat[4] = { x: 0.49, y: 0.56 };
    rRapat[12] = { x: 0.5, y: 0.57 };

    const rTerbuka = buatPose({ tengah: true });
    rTerbuka[4] = { x: 0.37, y: 0.6 };
    assert.equal(
        deteksiBisindoDinamis(
            [
                buatAnalisisTangan(rRapat),
                buatAnalisisTangan(rRapat),
                buatAnalisisTangan(rRapat),
                buatAnalisisTangan(rTerbuka)
            ],
            AR
        )?.huruf,
        "R"
    );

    // Transisi Kepalan -> C TIDAK boleh memicu R secara keliru.
    const transisiC = [
        buatAnalisisTangan(KEPALAN),
        buatAnalisisTangan(KEPALAN),
        buatAnalisisTangan(KEPALAN),
        buatAnalisisTangan(HURUF_C)
    ];
    assert.equal(deteksiBisindoDinamis(transisiC, AR), null);
});

test("buatPelacakBisindo mengutamakan huruf 2 tangan dan menahan huruf dinamis J/R", () => {
    const pelacak = buatPelacakBisindo();
    const xKiri = buatAnalisisTangan(buatTelunjukArah(0.6, 0.3, 0.4, 0.56), { index: 0, sisi: "Kiri" });
    const xKanan = buatAnalisisTangan(buatTelunjukArah(0.4, 0.3, 0.6, 0.56), { index: 1, sisi: "Kanan" });

    assert.equal(pelacak.perbarui([xKiri, xKanan], AR).berubah, false);
    const terdeteksi = pelacak.perbarui([xKiri, xKanan], AR);
    assert.equal(terdeteksi.berubah, true);
    assert.equal(terdeteksi.isyarat.huruf, "X");
    assert.equal(terdeteksi.isyarat.modeDuaTangan, true);

    pelacak.reset();
    const kelingkingDiam = buatAnalisisTangan(buatPose({ kelingking: true }));
    for (let step = 0; step < 4; step += 1) {
        const lm = geser(buatPose({ kelingking: true }), -step * 0.03, step * 0.04);
        pelacak.perbarui([buatAnalisisTangan(lm)], AR);
    }
    const tahanJ = pelacak.perbarui([kelingkingDiam], AR);
    assert.equal(tahanJ.isyarat?.huruf, "J");
});
