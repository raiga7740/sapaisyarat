import test from "node:test";
import assert from "node:assert/strict";

import { PREFERENSI_DEFAULT, bacaPreferensiDariMeta, normalisasiPreferensi } from "../../resources/js/preferensi.js";

test("normalisasiPreferensi mengembalikan default untuk data kosong", () => {
    assert.deepEqual(normalisasiPreferensi(null), PREFERENSI_DEFAULT);
    assert.deepEqual(normalisasiPreferensi({}), PREFERENSI_DEFAULT);
});

test("normalisasiPreferensi menolak mode tak dikenal", () => {
    assert.equal(normalisasiPreferensi({ mode: "bebas" }).mode, "dasar");
    assert.equal(normalisasiPreferensi({ mode: "bisindo" }).mode, "bisindo");
});

test("normalisasiPreferensi membatasi kecepatan suara 0.5 sampai 2", () => {
    assert.equal(normalisasiPreferensi({ kecepatanSuara: 9 }).kecepatanSuara, 2);
    assert.equal(normalisasiPreferensi({ kecepatanSuara: 0.1 }).kecepatanSuara, 0.5);
    assert.equal(normalisasiPreferensi({ kecepatanSuara: "1.25" }).kecepatanSuara, 1.25);
    assert.equal(normalisasiPreferensi({ kecepatanSuara: "abc" }).kecepatanSuara, 1.0);
});

test("bacaPreferensiDariMeta mem-parse JSON dan jatuh ke default saat rusak", () => {
    assert.deepEqual(bacaPreferensiDariMeta('{"mode":"bisindo","tampilkanNomor":false,"kecepatanSuara":1.5}'), {
        mode: "bisindo",
        tampilkanNomor: false,
        kecepatanSuara: 1.5
    });
    assert.deepEqual(bacaPreferensiDariMeta("bukan json"), PREFERENSI_DEFAULT);
    assert.deepEqual(bacaPreferensiDariMeta(""), PREFERENSI_DEFAULT);
});
