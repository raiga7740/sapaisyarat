import test from "node:test";
import assert from "node:assert/strict";

import { TARGET_BISINDO, buatKuis, daftarTarget } from "../../resources/js/kuis.js";

test("daftarTarget mengembalikan target sesuai mode", () => {
    assert.equal(daftarTarget("dasar").length, 9);
    assert.equal(daftarTarget("bisindo").length, 25);
    assert.deepEqual(TARGET_BISINDO.slice(0, 2), ["Huruf A", "Huruf B"]);
});

test("kuis memilih target deterministik dan menghitung jawaban", () => {
    const kuis = buatKuis({ mode: "dasar", target: "Halo" });
    assert.equal(kuis.target(), "Halo");
    assert.deepEqual(kuis.tebak("Tunjuk"), {
        diproses: true,
        benar: false,
        target: "Halo",
        benarTotal: 0,
        percobaan: 1
    });
    assert.deepEqual(kuis.tebak(" halo "), {
        diproses: true,
        benar: true,
        target: "Halo",
        benarTotal: 1,
        percobaan: 2
    });
});

test("kuis mengganti mode dan mereset statistik", () => {
    const kuis = buatKuis({ target: "Halo" });
    kuis.tebak("Halo");
    kuis.pilihMode("bisindo");
    assert.equal(kuis.mode(), "bisindo");
    assert.equal(kuis.statistik().benar, 0);
    assert.equal(kuis.statistik().percobaan, 0);
    assert.match(kuis.target(), /^Huruf [A-Y]$/);
});

test("kuis tidak memproses hasil setelah dihentikan", () => {
    const kuis = buatKuis({ target: "Halo" });
    kuis.hentikan();
    assert.equal(kuis.tebak("Halo").diproses, false);
    kuis.mulai();
    assert.equal(kuis.tebak("Halo").benar, true);
});
