import test from "node:test";
import assert from "node:assert/strict";

import {
    rasioTampilan,
    gambarNomorTitik,
    gambarTangan,
    sinkronkanUkuranCanvas,
    bersihkanCanvas,
    WARNA_TANGAN
} from "../../resources/js/renderer.js";

function buatCtx() {
    const panggilan = [];
    return {
        panggilan,
        font: "",
        fillStyle: "",
        clearRect: (...a) => panggilan.push(["clearRect", ...a]),
        save: () => panggilan.push(["save"]),
        restore: () => panggilan.push(["restore"]),
        translate: (...a) => panggilan.push(["translate", ...a]),
        scale: (...a) => panggilan.push(["scale", ...a]),
        fillText: (...a) => panggilan.push(["fillText", ...a])
    };
}

function buatCanvas(width = 640, height = 480) {
    return { width, height };
}

test("sinkronkanUkuranCanvas menyalin ukuran video dan melaporkan perubahan", () => {
    const canvas = buatCanvas(10, 10);
    const video = { videoWidth: 1280, videoHeight: 720 };
    assert.equal(sinkronkanUkuranCanvas(canvas, video), true);
    assert.equal(canvas.width, 1280);
    assert.equal(canvas.height, 720);
    assert.equal(sinkronkanUkuranCanvas(canvas, video), false, "ukuran sama tidak perlu ditulis");
});

test("sinkronkanUkuranCanvas mengabaikan video yang belum siap", () => {
    const canvas = buatCanvas(640, 480);
    assert.equal(sinkronkanUkuranCanvas(canvas, { videoWidth: 0, videoHeight: 0 }), false);
    assert.equal(sinkronkanUkuranCanvas(canvas, null), false);
    assert.equal(sinkronkanUkuranCanvas(null, { videoWidth: 640, videoHeight: 480 }), false);
    assert.equal(canvas.width, 640);
});

test("bersihkanCanvas aman untuk ctx atau canvas kosong", () => {
    const ctx = buatCtx();
    const canvas = buatCanvas(320, 240);
    bersihkanCanvas(ctx, canvas);
    assert.deepEqual(ctx.panggilan, [["clearRect", 0, 0, 320, 240]]);
    bersihkanCanvas(null, canvas);
    bersihkanCanvas(ctx, null);
    assert.equal(ctx.panggilan.length, 1);
});

test("gambarNomorTitik menulis satu label per landmark dengan skala X dibalik", () => {
    const ctx = buatCtx();
    const canvas = buatCanvas(400, 300);
    const landmarks = Array.from({ length: 21 }, (_, i) => ({ x: i / 40, y: i / 40 }));

    gambarNomorTitik(ctx, canvas, landmarks);

    const teks = ctx.panggilan.filter((p) => p[0] === "fillText");
    assert.equal(teks.length, 21);
    assert.equal(teks[0][1], "0");
    assert.equal(teks[20][1], "20");
    assert.equal(ctx.font, "600 11px sans-serif");
    assert.equal(ctx.fillStyle, WARNA_TANGAN.nomor);

    const saveCount = ctx.panggilan.filter((p) => p[0] === "save").length;
    const restoreCount = ctx.panggilan.filter((p) => p[0] === "restore").length;
    assert.equal(saveCount, 21);
    assert.equal(restoreCount, 21, "setiap save harus punya restore agar state canvas tidak bocor");

    const skala = ctx.panggilan.filter((p) => p[0] === "scale");
    assert.deepEqual(skala[0], ["scale", -1, 1]);
});

test("gambarTangan memakai warna utama untuk tangan yang disorot saja", () => {
    const ctx = buatCtx();
    const canvas = buatCanvas(640, 480);
    const dipanggil = [];
    const drawingUtils = {
        drawConnectors: (lm, koneksi, gaya) => dipanggil.push({ lm, koneksi, gaya })
    };
    const analisisTangan = [
        { index: 0, lm: Array.from({ length: 21 }, () => ({ x: 0.1, y: 0.1 })) },
        { index: 1, lm: Array.from({ length: 21 }, () => ({ x: 0.2, y: 0.2 })) }
    ];
    const koneksi = [["a", "b"]];

    gambarTangan({
        ctx,
        canvas,
        analisisTangan,
        drawingUtils,
        koneksi,
        adalahUtama: (tangan) => tangan.index === 1,
        tampilkanNomor: false
    });

    assert.equal(dipanggil.length, 2);
    assert.deepEqual(dipanggil[0].gaya, { color: WARNA_TANGAN.pendukung, lineWidth: 1.5 });
    assert.deepEqual(dipanggil[1].gaya, { color: WARNA_TANGAN.utama, lineWidth: 2.5 });
    assert.equal(dipanggil[0].koneksi, koneksi);
    assert.equal(ctx.panggilan.filter((p) => p[0] === "fillText").length, 0, "nomor tidak digambar saat dimatikan");
});

test("gambarTangan menggambar nomor bila diminta dan tetap aman tanpa drawingUtils", () => {
    const ctx = buatCtx();
    const canvas = buatCanvas(640, 480);
    const analisisTangan = [{ index: 0, lm: Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 })) }];

    gambarTangan({
        ctx,
        canvas,
        analisisTangan,
        drawingUtils: null,
        koneksi: [],
        adalahUtama: () => true,
        tampilkanNomor: true
    });

    assert.equal(ctx.panggilan.filter((p) => p[0] === "fillText").length, 21);
});

test("rasioTampilan memakai ukuran tampilan, bukan ukuran intrinsik video", () => {
    // Kamera 16:9 dipotong ke kotak pratinjau 4:3 oleh object-fit: cover.
    const video = { videoWidth: 1280, videoHeight: 720, clientWidth: 640, clientHeight: 480 };
    const canvas = { width: 1280, height: 720, clientWidth: 640, clientHeight: 480 };
    assert.equal(rasioTampilan(canvas, video), 640 / 480, "harus memakai rasio tampilan 4:3");
});

test("rasioTampilan jatuh ke ukuran canvas bila ukuran tampilan nol", () => {
    const canvas = { width: 800, height: 600, clientWidth: 0, clientHeight: 0 };
    assert.equal(rasioTampilan(canvas, { clientWidth: 0, clientHeight: 0 }), 800 / 600);
    assert.equal(rasioTampilan(null, null), 1);
    assert.equal(rasioTampilan({ width: 0, height: 0 }, null), 1);
});
