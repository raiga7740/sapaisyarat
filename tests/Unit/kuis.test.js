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
        percobaan: 1,
        beruntun: 0,
        terbaik: 0
    });
    assert.deepEqual(kuis.tebak(" halo "), {
        diproses: true,
        benar: true,
        target: "Halo",
        benarTotal: 1,
        percobaan: 2,
        beruntun: 1,
        terbaik: 1
    });
});

test("kuis melacak combo beruntun, mengunci target yang sudah benar, dan menghindari target sama berurutan", () => {
    const kuis = buatKuis({ mode: "dasar", target: "Halo", acak: () => 0 });
    assert.equal(kuis.tebak("Halo").beruntun, 1);
    assert.equal(kuis.tebak("Halo").diproses, false);
    assert.equal(kuis.statistik().benar, 1);
    assert.equal(kuis.statistik().percobaan, 1);

    const berikutnya = kuis.targetBerikutnya();
    assert.notEqual(berikutnya, "Halo");
    assert.equal(kuis.tebak(berikutnya).beruntun, 2);
    assert.equal(kuis.statistik().terbaik, 2);

    kuis.targetBerikutnya();
    assert.equal(kuis.tebak("Tunjuk").beruntun, 0);
    assert.equal(kuis.statistik().terbaik, 2);

    kuis.pilihMode("bisindo");
    assert.equal(kuis.statistik().beruntun, 0);
    assert.equal(kuis.statistik().terbaik, 0);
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
