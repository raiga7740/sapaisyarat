import test from "node:test";
import assert from "node:assert/strict";
import { PAKET_TTS, buatPermainanTts, hurufUnikPaket, kunciSel, selUntukEntri } from "../../resources/js/tts.js";

test("seluruh paket TTS hanya memakai huruf A-Y dan persimpangan konsisten", () => {
    assert.ok(PAKET_TTS.length >= 3, "minimal tersedia 3 paket soal TTS");
    for (const paket of PAKET_TTS) {
        const petaHuruf = new Map();
        for (const entri of paket.entri) {
            assert.match(entri.jawaban, /^[A-Y]+$/);
            for (const sel of selUntukEntri(entri)) {
                assert.ok(sel.r >= 0 && sel.r < paket.baris, `baris keluar batas: ${entri.id}`);
                assert.ok(sel.c >= 0 && sel.c < paket.kolom, `kolom keluar batas: ${entri.id}`);
                const k = kunciSel(sel.r, sel.c);
                if (petaHuruf.has(k)) {
                    assert.equal(petaHuruf.get(k), sel.huruf, `konflik persimpangan pada ${k}`);
                } else {
                    petaHuruf.set(k, sel.huruf);
                }
            }
        }
    }
});

test("hurufUnikPaket mengembalikan daftar huruf unik terurut A-Y", () => {
    const unik = hurufUnikPaket(PAKET_TTS[0]);
    assert.deepEqual(unik, ["A", "B", "D", "I", "L", "O", "U", "W"]);
});

test("mengisi huruf Z ditolak", () => {
    const game = buatPermainanTts();
    const hasil = game.isiHuruf("Z");
    assert.equal(hasil.berubah, false);
    assert.equal(hasil.status, "tidak-valid");
});

test("kata benar mengunci kotak dan pindah otomatis ke soal berikutnya", () => {
    const game = buatPermainanTts();
    assert.equal(game.dapatkanState().entriAktif.id, "1-mendatar");

    assert.equal(game.isiHuruf("B").status, "terisi");
    assert.equal(game.isiHuruf("O").status, "terisi");
    assert.equal(game.isiHuruf("L").status, "terisi");
    const akhir = game.isiHuruf("A");

    assert.equal(akhir.status, "benar");
    assert.equal(akhir.entriBaruSelesai.length, 1);
    assert.equal(akhir.entriBaruSelesai[0].id, "1-mendatar");

    const state = game.dapatkanState();
    assert.equal(state.grid[0][0].terkunci, true);
    assert.equal(state.grid[0][3].terkunci, true);
    assert.equal(state.entriAktif.id, "1-menurun");
    assert.deepEqual(state.selAktif, { r: 1, c: 0 });
});

test("kata salah ditandai salah dan dapat dikoreksi dengan hapusKotak", () => {
    const game = buatPermainanTts();
    game.isiHuruf("B");
    game.isiHuruf("O");
    game.isiHuruf("L");
    const salah = game.isiHuruf("E");

    assert.equal(salah.status, "salah");
    assert.deepEqual(game.dapatkanState().entriSalahIds, ["1-mendatar"]);

    const terhapus = game.hapusKotak();
    assert.equal(terhapus, true);
    const stateSetelahHapus = game.dapatkanState();
    assert.equal(stateSetelahHapus.entriSalahIds.length, 0);
    assert.equal(stateSetelahHapus.jumlahKoreksi, 1);
    assert.equal(stateSetelahHapus.grid[0][3].huruf, "");

    const benar = game.isiHuruf("A");
    assert.equal(benar.status, "benar");
});

test("klik ulang kotak persimpangan menukar arah soal aktif", () => {
    const game = buatPermainanTts();
    game.pilihSel(0, 0);
    assert.equal(game.dapatkanState().entriAktif.id, "1-menurun");
    game.pilihSel(0, 0);
    assert.equal(game.dapatkanState().entriAktif.id, "1-mendatar");
});

test("menyelesaikan seluruh soal dan mereset kembali", () => {
    const game = buatPermainanTts();
    for (const h of "BOLA") {
        game.isiHuruf(h);
    }
    for (const h of "ALI") {
        game.isiHuruf(h);
    }
    for (const h of "ABU") {
        game.isiHuruf(h);
    }
    for (const h of "AWA") {
        game.isiHuruf(h);
    }
    for (const h of "DA") {
        game.isiHuruf(h);
    }
    const selesai = game.isiHuruf("D");
    assert.equal(selesai.status, "terisi");
    const selesaiAkhir = game.isiHuruf("O");
    assert.equal(selesaiAkhir.status, "selesai-semua");
    assert.equal(game.dapatkanState().selesaiSemua, true);

    game.reset();
    const stateReset = game.dapatkanState();
    assert.equal(stateReset.selesaiSemua, false);
    assert.equal(stateReset.jumlahSelesai, 0);
    assert.equal(stateReset.jumlahKoreksi, 0);
    assert.equal(stateReset.jumlahHint, 0);
    assert.equal(stateReset.grid[0][0].huruf, "");
});

test("gunakanHint mengisi huruf benar maksimal 2 kali dan mengurangi bintang", () => {
    const game = buatPermainanTts();
    assert.equal(game.dapatkanState().sisaHint, 2);

    const h1 = game.gunakanHint();
    assert.equal(h1.status, "terisi");
    assert.equal(game.dapatkanState().grid[0][0].huruf, "B");
    assert.equal(game.dapatkanState().sisaHint, 1);

    const h2 = game.gunakanHint();
    assert.equal(h2.status, "terisi");
    assert.equal(game.dapatkanState().grid[0][1].huruf, "O");
    assert.equal(game.dapatkanState().sisaHint, 0);

    const h3 = game.gunakanHint();
    assert.equal(h3.status, "hint-habis");

    for (const h of "LAALIABUAWADADO") {
        game.isiHuruf(h);
    }
    const akhir = game.dapatkanState();
    assert.equal(akhir.selesaiSemua, true);
    assert.equal(akhir.bintang, 2);
});

test("pindahArah memindahkan fokus ke kotak aktif berikutnya", () => {
    const game = buatPermainanTts();
    assert.deepEqual(game.dapatkanState().selAktif, { r: 0, c: 0 });
    assert.equal(game.pindahArah(0, 1), true);
    assert.deepEqual(game.dapatkanState().selAktif, { r: 0, c: 1 });
    assert.equal(game.pindahArah(0, 1), true);
    assert.deepEqual(game.dapatkanState().selAktif, { r: 0, c: 2 });
    assert.equal(game.pindahArah(1, 0), true);
    assert.deepEqual(game.dapatkanState().selAktif, { r: 1, c: 2 });
    assert.equal(game.pindahArah(-1, 0), true);
    assert.deepEqual(game.dapatkanState().selAktif, { r: 0, c: 2 });
});
