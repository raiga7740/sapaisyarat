import test from "node:test";
import assert from "node:assert/strict";

import { buatIdPeristiwa, buatPencatatLatihan } from "../../resources/js/statistik.js";

test("buatIdPeristiwa menghasilkan id unik berbasis waktu dan angka acak", () => {
    const a = buatIdPeristiwa(() => 0.5, 1000);
    const b = buatIdPeristiwa(() => 0.25, 1000);
    assert.notEqual(a, b);
    assert.match(a, /^[0-9a-z]+-[0-9a-f]{8}$/);
});

test("catat mengabaikan peristiwa tanpa mode atau simbol", () => {
    const pencatat = buatPencatatLatihan({ kirim: async () => {} });
    assert.equal(pencatat.catat({ mode: "dasar", symbol: "" }), 0);
    assert.equal(pencatat.catat({ mode: "", symbol: "Halo" }), 0);
    assert.equal(pencatat.jumlahAntrean(), 0);
});

test("catatDanMungkinKirim mengirim batch saat batas tercapai", async () => {
    const terkirim = [];
    let urutan = 0;
    const pencatat = buatPencatatLatihan({
        batasBatch: 2,
        kirim: async (batch) => {
            terkirim.push(batch);
        },
        buatId: () => `id-${(urutan += 1)}`
    });

    await pencatat.catatDanMungkinKirim({ mode: "bisindo", symbol: "Huruf A", confidence: 0.8 });
    assert.equal(terkirim.length, 0);
    assert.equal(pencatat.jumlahAntrean(), 1);

    await pencatat.catatDanMungkinKirim({ mode: "bisindo", symbol: "Huruf B", confidence: 0.9 });
    assert.equal(terkirim.length, 1);
    assert.equal(terkirim[0].length, 2);
    assert.equal(terkirim[0][0].clientId, "id-1");
    assert.equal(pencatat.jumlahAntrean(), 0);
});

test("kegagalan kirim mengembalikan peristiwa ke antrean", async () => {
    let percobaan = 0;
    const pencatat = buatPencatatLatihan({
        batasBatch: 1,
        kirim: async () => {
            percobaan += 1;
            throw new Error("jaringan putus");
        },
        buatId: () => `id-${percobaan}`
    });

    await pencatat.catatDanMungkinKirim({ mode: "dasar", symbol: "Halo" });
    assert.equal(percobaan, 1);
    assert.equal(pencatat.jumlahAntrean(), 1);

    await pencatat.kirimSekarang();
    assert.equal(percobaan, 2);
    assert.equal(pencatat.jumlahAntrean(), 1);
});

test("kirimSekarang tidak berjalan saat antrean kosong", async () => {
    let dipanggil = 0;
    const pencatat = buatPencatatLatihan({
        kirim: async () => {
            dipanggil += 1;
        }
    });
    assert.equal(await pencatat.kirimSekarang(), 0);
    assert.equal(dipanggil, 0);
});

test("kirimSekarang meneruskan opsi keepalive ke pengirim", async () => {
    const opsiDiterima = [];
    const pencatat = buatPencatatLatihan({
        batasBatch: 5,
        kirim: async (batch, opsi = {}) => {
            opsiDiterima.push(opsi);
        }
    });

    pencatat.catat({ mode: "dasar", symbol: "Halo" });
    await pencatat.kirimSekarang({ keepalive: true });

    assert.equal(opsiDiterima.length, 1);
    assert.equal(opsiDiterima[0].keepalive, true, "batch pagehide harus dikirim dengan keepalive");

    pencatat.catat({ mode: "dasar", symbol: "Halo" });
    await pencatat.kirimSekarang();
    assert.equal(opsiDiterima[1].keepalive, false, "pengiriman biasa tidak memakai keepalive");
});

test("jawaban tantangan langsung dikirim meski batch deteksi masih berjalan", async () => {
    const pengiriman = [];
    let selesaikanDeteksi;
    const menungguDeteksi = new Promise((resolve) => {
        selesaikanDeteksi = resolve;
    });
    const pencatat = buatPencatatLatihan({
        batasBatch: 1,
        kirim: async (events, opsi) => {
            pengiriman.push({ events, opsi });
            if (!opsi.keepalive) {
                await menungguDeteksi;
            }
        }
    });

    const deteksi = pencatat.catatDanMungkinKirim({ mode: "bisindo", symbol: "Huruf B" });
    await pencatat.catatDanMungkinKirim({ mode: "bisindo", symbol: "Huruf A", challengeTarget: "A" });

    assert.equal(pengiriman.length, 2);
    assert.equal(pengiriman[0].events[0].challengeTarget, undefined);
    assert.equal(pengiriman[1].events[0].challengeTarget, "A");
    assert.equal(pengiriman[1].opsi.keepalive, true);
    selesaikanDeteksi();
    await deteksi;
});
