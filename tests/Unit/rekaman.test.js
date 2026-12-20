import test from "node:test";
import assert from "node:assert/strict";

import {
    REKAMAN,
    VERSI_REKAMAN,
    buatPerekam,
    framesSiapPakai,
    ringkasRekaman,
    validasiRekaman
} from "../../resources/js/rekaman.js";

function landmark(u = 0.5, v = 0.5) {
    return Array.from({ length: 21 }, (_, i) => ({ x: u + i * 0.001, y: v + i * 0.001, z: -0.02 }));
}

function rekamanValid(ubah = {}) {
    return {
        versi: VERSI_REKAMAN,
        label: "Huruf P",
        sumber: "kamera",
        dibuat: "2026-12-18T10:00:00.000Z",
        aspekRasio: 1.3333,
        catatan: "",
        frames: Array.from({ length: REKAMAN.minFrame }, (_, i) => ({
            t: i * 33,
            tangan: 1,
            lm: landmark().map((p) => [p.x, p.y, p.z]),
            tangan2: null,
            sisi: ["Kanan"],
            skorTangan: [0.97]
        })),
        ...ubah
    };
}

test("buatPerekam menolak landmark yang jumlahnya bukan 21", () => {
    const perekam = buatPerekam({ label: "uji" });
    assert.equal(perekam.tambah({ landmark: [{ x: 0, y: 0 }] }), 0);
    assert.equal(perekam.jumlahFrame(), 0);
    assert.equal(perekam.tambah({ landmark: landmark() }), 1);
    assert.equal(perekam.jumlahFrame(), 1);
});

test("buatPerekam berhenti di batas frame dan melaporkan status", () => {
    const perekam = buatPerekam({ label: "uji", maksFrame: 3 });
    assert.equal(perekam.batasFrame(), 3);
    assert.equal(perekam.penuh(), false);
    for (let i = 0; i < 5; i += 1) {
        perekam.tambah({ landmark: landmark(), waktu: i * 33 });
    }
    assert.equal(perekam.jumlahFrame(), 3);
    assert.equal(perekam.penuh(), true);
    assert.equal(perekam.cukup(), false, "3 frame masih di bawah minimum");
});

test("buatPerekam menyusun berkas sesuai skema dan membulatkan koordinat", () => {
    const perekam = buatPerekam({ label: "Huruf L", aspekRasio: 1.7777777, catatan: "lampu redup" });
    perekam.tambah({
        landmark: landmark(),
        landmarkKedua: landmark(0.2, 0.3),
        sisi: ["Kanan", "Kiri"],
        skorTangan: [0.971234, 0.912345],
        waktu: 123.7
    });
    const hasil = perekam.selesai();

    assert.equal(hasil.versi, VERSI_REKAMAN);
    assert.equal(hasil.label, "Huruf L");
    assert.equal(hasil.sumber, "kamera");
    assert.equal(hasil.aspekRasio, 1.7778);
    assert.equal(hasil.catatan, "lampu redup");
    assert.equal(hasil.frames.length, 1);

    const f = hasil.frames[0];
    assert.equal(f.t, 124);
    assert.equal(f.tangan, 2);
    assert.equal(f.lm.length, 21);
    assert.equal(f.lm[0].length, 3);
    assert.equal(f.tangan2.length, 21);
    assert.deepEqual(f.sisi, ["Kanan", "Kiri"]);
    assert.deepEqual(f.skorTangan, [0.9712, 0.9123]);
    assert.equal(f.lm[0][2], -0.02);
    assert.equal(f.tangan2[0][2], -0.02);
    assert.equal(validasiRekaman({ ...hasil, frames: Array.from({ length: 8 }, () => f) }).valid, true);
});

test("buatPerekam menandai frame satu tangan dengan tangan2 null", () => {
    const perekam = buatPerekam({ label: "satu" });
    perekam.tambah({ landmark: landmark(), sisi: ["Kanan"], skorTangan: [0.9] });
    const f = perekam.selesai().frames[0];
    assert.equal(f.tangan, 1);
    assert.equal(f.tangan2, null);
});

test("validasiRekaman menolak berkas yang salah versi, label kosong, atau kurang frame", () => {
    assert.equal(validasiRekaman(rekamanValid()).valid, true);

    const versiSalah = validasiRekaman(rekamanValid({ versi: 99 }));
    assert.equal(versiSalah.valid, false);
    assert.match(versiSalah.kesalahan.join("; "), /versi/);

    const labelKosong = validasiRekaman(rekamanValid({ label: "   " }));
    assert.equal(labelKosong.valid, false);
    assert.match(labelKosong.kesalahan.join("; "), /label/);

    const kurangFrame = validasiRekaman(rekamanValid({ frames: [] }));
    assert.equal(kurangFrame.valid, false);
    assert.match(kurangFrame.kesalahan.join("; "), /minimal/);

    assert.equal(validasiRekaman(null).valid, false);
    assert.equal(validasiRekaman("teks").valid, false);
});

test("validasiRekaman menolak landmark rusak dan melaporkan nomor frame", () => {
    const rusak = rekamanValid();
    rusak.frames[2].lm = rusak.frames[2].lm.slice(0, 10);
    const hasil = validasiRekaman(rusak);
    assert.equal(hasil.valid, false);
    assert.match(hasil.kesalahan.join("; "), /frame 2/);

    const nan = rekamanValid();
    nan.frames[1].lm[0] = [Number.NaN, 0.5, 0];
    const hasilNan = validasiRekaman(nan);
    assert.equal(hasilNan.valid, false);
    assert.match(hasilNan.kesalahan.join("; "), /frame 1/);
});

test("validasiRekaman menolak titik lm yang tidak memiliki tiga koordinat numerik", () => {
    const duaKoordinat = rekamanValid();
    duaKoordinat.frames[0].lm[0] = [0.5, 0.5];
    const hasilDuaKoordinat = validasiRekaman(duaKoordinat);
    assert.equal(hasilDuaKoordinat.valid, false);
    assert.match(hasilDuaKoordinat.kesalahan.join("; "), /frame 0/);

    const zBukanAngka = rekamanValid();
    zBukanAngka.frames[1].lm[0] = [0.5, 0.5, "tidak-valid"];
    const hasilZ = validasiRekaman(zBukanAngka);
    assert.equal(hasilZ.valid, false);
    assert.match(hasilZ.kesalahan.join("; "), /frame 1/);
});

test("validasiRekaman menolak titik tangan2 yang tidak sesuai skema", () => {
    const duaKoordinat = rekamanValid();
    duaKoordinat.frames[0].tangan2 = duaKoordinat.frames[0].lm.map((p) => [...p]);
    duaKoordinat.frames[0].tangan2[0] = [0.4, 0.4];
    const hasilDuaKoordinat = validasiRekaman(duaKoordinat);
    assert.equal(hasilDuaKoordinat.valid, false);
    assert.match(hasilDuaKoordinat.kesalahan.join("; "), /tangan2/);

    const zBukanAngka = rekamanValid();
    zBukanAngka.frames[1].tangan2 = zBukanAngka.frames[1].lm.map((p) => [...p]);
    zBukanAngka.frames[1].tangan2[0] = [0.4, 0.4, null];
    const hasilZ = validasiRekaman(zBukanAngka);
    assert.equal(hasilZ.valid, false);
    assert.match(hasilZ.kesalahan.join("; "), /tangan2/);
});

test("framesSiapPakai mengubah array koordinat menjadi objek landmark", () => {
    const data = rekamanValid();
    const frames = framesSiapPakai(data);
    assert.equal(frames.length, REKAMAN.minFrame);
    assert.equal(typeof frames[0].lm[0].x, "number");
    assert.equal(frames[0].lm.length, 21);
    assert.equal(frames[0].lm2, null);

    const dua = rekamanValid();
    dua.frames = dua.frames.map((f) => ({ ...f, tangan2: f.lm }));
    const framesDua = framesSiapPakai(dua);
    assert.equal(framesDua[0].lm2.length, 21);
});

test("ringkasRekaman menghitung frame dua tangan", () => {
    const data = rekamanValid();
    data.frames[0].tangan2 = data.frames[0].lm;
    data.frames[1].tangan2 = data.frames[1].lm;
    const ringkas = ringkasRekaman(data);
    assert.equal(ringkas.jumlahFrame, REKAMAN.minFrame);
    assert.equal(ringkas.frameDuaTangan, 2);
    assert.equal(ringkas.label, "Huruf P");
});
