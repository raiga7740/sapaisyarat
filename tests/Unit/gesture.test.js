import test from "node:test";
import assert from "node:assert/strict";

import {
    buatPelacakStabil,
    formatLabelTangan,
    hitungJari,
    pilihTanganUtama,
    stabilkanJari,
    tebakIsyarat,
    terjemahkanSisiTangan
} from "../../resources/js/gesture.js";

function putarLandmark(points, derajat, aspectRatio = 4 / 3) {
    const rad = (derajat * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    return points.map((pt) => {
        const dx = (pt.x - 0.5) * aspectRatio;
        const dy = pt.y - 0.5;
        return {
            x: 0.5 + (dx * cos - dy * sin) / aspectRatio,
            y: 0.5 + (dx * sin + dy * cos)
        };
    });
}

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

const TELAPAK_TERBUKA_SANTAI = [
    { x: 0.5, y: 0.8 },
    { x: 0.43, y: 0.74 },
    { x: 0.39, y: 0.66 },
    { x: 0.36, y: 0.58 },
    { x: 0.34, y: 0.5 },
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

const JEMPOL_ATAS = [
    { x: 0.6, y: 0.56 },
    { x: 0.55, y: 0.5 },
    { x: 0.52, y: 0.43 },
    { x: 0.51, y: 0.34 },
    { x: 0.51, y: 0.25 },
    { x: 0.46, y: 0.48 },
    { x: 0.4, y: 0.49 },
    { x: 0.44, y: 0.51 },
    { x: 0.48, y: 0.52 },
    { x: 0.46, y: 0.54 },
    { x: 0.39, y: 0.55 },
    { x: 0.44, y: 0.57 },
    { x: 0.49, y: 0.57 },
    { x: 0.47, y: 0.6 },
    { x: 0.41, y: 0.61 },
    { x: 0.45, y: 0.62 },
    { x: 0.5, y: 0.62 },
    { x: 0.49, y: 0.66 },
    { x: 0.44, y: 0.66 },
    { x: 0.48, y: 0.67 },
    { x: 0.52, y: 0.67 }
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

const KEPALAN_JEMPOL_SAMPING = [
    { x: 0.5, y: 0.78 },
    { x: 0.43, y: 0.72 },
    { x: 0.4, y: 0.64 },
    { x: 0.4, y: 0.57 },
    { x: 0.42, y: 0.5 },
    { x: 0.45, y: 0.56 },
    { x: 0.45, y: 0.49 },
    { x: 0.46, y: 0.56 },
    { x: 0.47, y: 0.62 },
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

const KEPALAN_JEMPOL_MENEMPEL = [
    { x: 0.5, y: 0.78 },
    { x: 0.43, y: 0.72 },
    { x: 0.4, y: 0.64 },
    { x: 0.4, y: 0.56 },
    { x: 0.41, y: 0.48 },
    { x: 0.45, y: 0.56 },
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

const DUA_JARI = [
    { x: 0.5, y: 0.8 },
    { x: 0.44, y: 0.74 },
    { x: 0.42, y: 0.65 },
    { x: 0.47, y: 0.6 },
    { x: 0.52, y: 0.6 },
    { x: 0.45, y: 0.56 },
    { x: 0.42, y: 0.44 },
    { x: 0.4, y: 0.36 },
    { x: 0.38, y: 0.28 },
    { x: 0.5, y: 0.54 },
    { x: 0.52, y: 0.41 },
    { x: 0.54, y: 0.32 },
    { x: 0.55, y: 0.24 },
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

test("hitungJari dan tebakIsyarat mengenali Halo di berbagai sudut rotasi", () => {
    for (const aspectRatio of [4 / 3, 16 / 9]) {
        for (const sudut of [0, 30, 45, 60, 90, 180]) {
            for (const pose of [TELAPAK_TERBUKA, TELAPAK_TERBUKA_SANTAI]) {
                const lm = putarLandmark(pose, sudut, aspectRatio);
                const jari = hitungJari(lm, aspectRatio);
                const isyarat = tebakIsyarat(jari, lm, aspectRatio);

                assert.equal(jari.jumlah, 5, `Harus 5 jari terbuka pada sudut ${sudut}°`);
                assert.equal(isyarat.kode, "halo");
                assert.equal(isyarat.nama, "Halo");
            }
        }
    }
});

test("tebakIsyarat membedakan jempol ke atas (Bagus) vs jempol miring atau ke bawah", () => {
    const ar = 4 / 3;

    const jariBagus = hitungJari(JEMPOL_ATAS, ar);
    assert.deepEqual(jariBagus, {
        jempol: true,
        telunjuk: false,
        tengah: false,
        manis: false,
        kelingking: false,
        jumlah: 1
    });
    assert.equal(tebakIsyarat(jariBagus, JEMPOL_ATAS, ar).kode, "bagus");

    for (const sudut of [75, 180]) {
        const lmMiring = putarLandmark(JEMPOL_ATAS, sudut, ar);
        const jari = hitungJari(lmMiring, ar);
        const isyarat = tebakIsyarat(jari, lmMiring, ar);

        assert.equal(jari.jumlah, 1);
        assert.equal(isyarat.kode, "jari-1");
        assert.equal(isyarat.nama, "1 Jari Terbuka");
    }
});

test("hitungJari dan tebakIsyarat mengenali semua gestur kombinasi jari statis dan fallback", () => {
    const ar = 4 / 3;

    for (const kepalan of [KEPALAN, KEPALAN_JEMPOL_SAMPING, KEPALAN_JEMPOL_MENEMPEL]) {
        const jari = hitungJari(kepalan, ar);
        assert.equal(jari.jumlah, 0);
        assert.equal(tebakIsyarat(jari, kepalan, ar).kode, "kepalan");
        assert.equal(tebakIsyarat(jari, kepalan, ar).nama, "Kepalan");
    }

    const jariDua = hitungJari(DUA_JARI, ar);
    assert.deepEqual(jariDua, {
        jempol: false,
        telunjuk: true,
        tengah: true,
        manis: false,
        kelingking: false,
        jumlah: 2
    });
    assert.equal(tebakIsyarat(jariDua, DUA_JARI, ar).kode, "damai");
    assert.equal(tebakIsyarat(jariDua, DUA_JARI, ar).nama, "Damai");

    const daftarKombinasi = [
        {
            pose: { telunjuk: true },
            kode: "tunjuk",
            nama: "Tunjuk",
            jumlah: 1
        },
        {
            pose: { telunjuk: true, tengah: true },
            kode: "damai",
            nama: "Damai",
            jumlah: 2
        },
        {
            pose: { telunjuk: true, tengah: true, manis: true },
            kode: "tiga",
            nama: "Tiga",
            jumlah: 3
        },
        {
            pose: { telunjuk: true, tengah: true, manis: true, kelingking: true },
            kode: "empat",
            nama: "Empat",
            jumlah: 4
        },
        {
            pose: { jempol: true, kelingking: true },
            kode: "panggil",
            nama: "Panggil",
            jumlah: 2
        },
        {
            pose: { jempol: true, telunjuk: true, kelingking: true },
            kode: "sayang",
            nama: "Sayang",
            jumlah: 3
        }
    ];

    for (const item of daftarKombinasi) {
        for (const sudut of [0, 45]) {
            const lm = putarLandmark(buatPose(item.pose), sudut, ar);
            const jari = hitungJari(lm, ar);
            const isyarat = tebakIsyarat(jari, lm, ar);

            assert.equal(jari.jumlah, item.jumlah, `${item.nama} pada sudut ${sudut}°`);
            assert.equal(isyarat.kode, item.kode);
            assert.equal(isyarat.nama, item.nama);
        }
    }

    // Kombinasi di luar daftar tetap memakai fallback "X Jari Terbuka".
    const lmHurufL = buatPose({ jempol: true, telunjuk: true });
    const jariL = hitungJari(lmHurufL, ar);
    assert.equal(jariL.jumlah, 2);
    assert.equal(tebakIsyarat(jariL, lmHurufL, ar).kode, "jari-2");
    assert.equal(tebakIsyarat(jariL, lmHurufL, ar).nama, "2 Jari Terbuka");
});

test("terjemahkanSisiTangan dan formatLabelTangan menangani handedness kamera mentah", () => {
    assert.equal(terjemahkanSisiTangan({ categoryName: "Left" }), "Kanan");
    assert.equal(terjemahkanSisiTangan({ displayName: "Right" }), "Kiri");
    assert.equal(terjemahkanSisiTangan(undefined), null);

    assert.equal(formatLabelTangan(0, null), "0 Tangan");
    assert.equal(formatLabelTangan(1, "Kanan"), "1 Tangan · Kanan");
    assert.equal(formatLabelTangan(2, null), "2 Tangan");
});

test("pilihTanganUtama memprioritaskan gestur bernama lalu ukuran telapak dan histeresis", () => {
    const tanganDiam = {
        index: 0,
        isyarat: { kode: "kepalan", nama: "Kepalan" },
        ukuranTelapak: 0.3,
        sisi: "Kiri",
        skorTangan: 0.99
    };
    const tanganHalo = {
        index: 1,
        isyarat: { kode: "halo", nama: "Halo" },
        ukuranTelapak: 0.22,
        sisi: "Kanan",
        skorTangan: 0.85
    };

    assert.equal(pilihTanganUtama([tanganDiam, tanganHalo], null).index, 1);

    const tanganDekat = {
        index: 0,
        isyarat: { kode: "jari-2", nama: "2 Jari Terbuka" },
        ukuranTelapak: 0.32,
        sisi: "Kiri",
        skorTangan: 0.8
    };
    const tanganJauh = {
        index: 1,
        isyarat: { kode: "jari-3", nama: "3 Jari Terbuka" },
        ukuranTelapak: 0.2,
        sisi: "Kanan",
        skorTangan: 0.95
    };
    assert.equal(pilihTanganUtama([tanganJauh, tanganDekat], "Kanan").index, 0);

    const tanganSeimbangA = { ...tanganDekat, index: 0, ukuranTelapak: 0.25, sisi: "Kiri" };
    const tanganSeimbangB = { ...tanganJauh, index: 1, ukuranTelapak: 0.24, sisi: "Kanan" };
    assert.equal(pilihTanganUtama([tanganSeimbangA, tanganSeimbangB], "Kanan").index, 1);
});

test("stabilkanJari dan buatPelacakStabil meredam kedipan 1 frame dan jeda singkat tanpa tangan", () => {
    const lima = { jempol: true, telunjuk: true, tengah: true, manis: true, kelingking: true, jumlah: 5 };
    const satu = { jempol: true, telunjuk: false, tengah: false, manis: false, kelingking: false, jumlah: 1 };

    assert.equal(stabilkanJari([lima, lima, satu, lima, lima]).jumlah, 5);

    const pelacak = buatPelacakStabil();
    const frameHalo = { lm: TELAPAK_TERBUKA, jari: lima, sisi: "Kanan" };
    const frameBagus = { lm: JEMPOL_ATAS, jari: satu, sisi: "Kanan" };

    // Butuh 2 frame awal yang konsisten sebelum menampilkan hasil.
    assert.equal(pelacak.perbarui(frameHalo, 4 / 3).berubah, false);
    const aktifAwal = pelacak.perbarui(frameHalo, 4 / 3);
    assert.equal(aktifAwal.berubah, true);
    assert.equal(aktifAwal.isyarat.kode, "halo");

    // 1 frame gangguan tidak mengubah gestur aktif.
    const gangguan = pelacak.perbarui(frameBagus, 4 / 3);
    assert.equal(gangguan.isyarat.kode, "halo");

    // Hilang 1..3 frame tidak langsung mereset UI; frame ke-4 baru reset.
    assert.equal(pelacak.tanganiKosong().harusResetUI, false);
    assert.equal(pelacak.tanganiKosong().harusResetUI, false);
    assert.equal(pelacak.tanganiKosong().harusResetUI, false);
    assert.equal(pelacak.tanganiKosong().harusResetUI, true);
});
