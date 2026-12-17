import test from "node:test";
import assert from "node:assert/strict";

import { buatPenjadwalFrame, muatHandLandmarker } from "../../resources/js/mediapipe.js";

function buatModulTiruan({ gpuGagal = false, cpuGagal = false, panggilan = [] } = {}) {
    return async (url) => {
        panggilan.push({ jenis: "import", url });
        return {
            FilesetResolver: {
                forVisionTasks: async (wasmUrl) => {
                    panggilan.push({ jenis: "wasm", wasmUrl });
                    return { wasm: true };
                }
            },
            HandLandmarker: {
                HAND_CONNECTIONS: [
                    [0, 1],
                    [1, 2]
                ],
                createFromOptions: async (_vision, opsi) => {
                    const delegate = opsi.baseOptions.delegate;
                    panggilan.push({ jenis: "create", delegate, model: opsi.baseOptions.modelAssetPath });
                    if (delegate === "GPU" && gpuGagal) {
                        throw new Error("GPU tidak tersedia");
                    }
                    if (delegate === "CPU" && cpuGagal) {
                        throw new Error("CPU juga gagal");
                    }
                    return { delegate, detectForVideo: () => ({ landmarks: [] }) };
                }
            },
            DrawingUtils: class {
                constructor(ctx) {
                    this.ctx = ctx;
                }
            }
        };
    };
}

test("muatHandLandmarker memuat dari jalur lokal dan memanggil onStatus", async () => {
    const panggilan = [];
    const statusTercatat = [];
    const ctxPalsu = { canvas: true };

    const hasil = await muatHandLandmarker({
        ctx: ctxPalsu,
        baseUrl: "/vendor/mediapipe/",
        modelUrl: "/models/hand_landmarker.task?v=1",
        versi: "0.10.14",
        onStatus: (s) => statusTercatat.push(s),
        imporModul: buatModulTiruan({ panggilan })
    });

    assert.equal(hasil.handLandmarker.delegate, "GPU");
    assert.equal(hasil.drawingUtils.ctx, ctxPalsu);
    assert.ok(Array.isArray(hasil.HandLandmarker.HAND_CONNECTIONS));
    assert.deepEqual(statusTercatat, [{ pesan: "Menyiapkan MediaPipe...", tipe: "" }]);
    assert.deepEqual(panggilan, [
        { jenis: "import", url: "/vendor/mediapipe/vision_bundle.mjs?v=0.10.14" },
        { jenis: "wasm", wasmUrl: "/vendor/mediapipe/wasm" },
        { jenis: "create", delegate: "GPU", model: "/models/hand_landmarker.task?v=1" }
    ]);
});

test("muatHandLandmarker fallback dari GPU ke CPU saat delegate GPU gagal", async () => {
    const panggilan = [];
    const peringatanAsli = console.warn;
    console.warn = () => {};

    try {
        const hasil = await muatHandLandmarker({
            baseUrl: "/vendor/mediapipe",
            modelUrl: "/models/hand_landmarker.task?v=1",
            imporModul: buatModulTiruan({ gpuGagal: true, panggilan })
        });

        assert.equal(hasil.handLandmarker.delegate, "CPU");
        assert.deepEqual(
            panggilan.filter((p) => p.jenis === "create").map((p) => p.delegate),
            ["GPU", "CPU"]
        );
    } finally {
        console.warn = peringatanAsli;
    }
});

test("muatHandLandmarker melempar error bila GPU dan CPU sama-sama gagal", async () => {
    const peringatanAsli = console.warn;
    console.warn = () => {};

    try {
        await assert.rejects(
            () =>
                muatHandLandmarker({
                    baseUrl: "/vendor/mediapipe",
                    modelUrl: "/models/hand_landmarker.task?v=1",
                    imporModul: buatModulTiruan({ gpuGagal: true, cpuGagal: true })
                }),
            /CPU juga gagal/
        );
    } finally {
        console.warn = peringatanAsli;
    }
});

test("buatPenjadwalFrame memakai requestVideoFrameCallback bila tersedia dan membatalkannya saat henti", () => {
    const antrean = [];
    let dibatalkan = null;
    const videoPalsu = {
        requestVideoFrameCallback: (cb) => {
            antrean.push(cb);
            return 42;
        },
        cancelVideoFrameCallback: (id) => {
            dibatalkan = id;
        }
    };

    let terpanggil = 0;
    const penjadwal = buatPenjadwalFrame({
        video: videoPalsu,
        saatFrame: () => {
            terpanggil += 1;
        },
        now: () => 100
    });

    assert.equal(penjadwal.pakaiRVFC(), true);
    penjadwal.mulai();
    assert.equal(antrean.length, 1);

    antrean.shift()();
    assert.equal(terpanggil, 1);
    assert.equal(antrean.length, 1);

    penjadwal.henti();
    assert.equal(dibatalkan, 42);
    assert.equal(penjadwal.sedangBerjalan(), false);
});

test("buatPenjadwalFrame fallback ke requestAnimationFrame bila rVFC tidak ada", () => {
    const antrean = [];
    let dibatalkan = null;
    const penjadwal = buatPenjadwalFrame({
        video: {},
        saatFrame: () => {},
        reqAF: (cb) => {
            antrean.push(cb);
            return 99;
        },
        cancelAF: (id) => {
            dibatalkan = id;
        }
    });

    assert.equal(penjadwal.pakaiRVFC(), false);
    penjadwal.mulai();
    assert.equal(antrean.length, 1);
    penjadwal.henti();
    assert.equal(dibatalkan, 99);
});

test("buatPenjadwalFrame membatasi inferensi maksimal ~30 fps pada layar 60-120 Hz", () => {
    let waktu = 0;
    let callbackBerikutnya = null;
    let jumlahInferensi = 0;

    const penjadwal = buatPenjadwalFrame({
        video: {},
        now: () => waktu,
        saatFrame: () => {
            jumlahInferensi += 1;
        },
        reqAF: (cb) => {
            callbackBerikutnya = cb;
            return 1;
        },
        cancelAF: () => {
            callbackBerikutnya = null;
        }
    });

    penjadwal.mulai();
    // Simulasikan 120 tick dalam 1000 ms (120 Hz, langkah ~8.33 ms).
    for (let i = 0; i < 120; i += 1) {
        waktu = i * (1000 / 120);
        callbackBerikutnya?.();
    }
    penjadwal.henti();

    // Pada 1000 ms dengan interval 33.33 ms, inferensi harus berada di kisaran 29-31 kali (bukan 120).
    assert.ok(jumlahInferensi >= 29 && jumlahInferensi <= 31, `Inferensi terukur ${jumlahInferensi} kali`);
});
