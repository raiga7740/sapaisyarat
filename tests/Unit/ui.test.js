import test from "node:test";
import assert from "node:assert/strict";

import { buatUiLab, formatKeyakinan } from "../../resources/js/ui.js";
import { NAMA_JARI } from "../../resources/js/gesture.js";

function buatElemen(opsi = {}) {
    const kelas = new Set(opsi.kelas ?? []);
    const catatan = { toggle: [], setAttribute: [], tulis: [] };
    return {
        _teks: opsi.teks ?? "",
        catatan,
        className: opsi.className ?? "",
        disabled: false,
        title: "",
        get textContent() {
            return this._teks;
        },
        set textContent(nilai) {
            catatan.tulis.push(nilai);
            this._teks = String(nilai);
        },
        classList: {
            toggle: (k, paksa) => {
                catatan.toggle.push([k, paksa]);
                if (paksa) {
                    kelas.add(k);
                } else {
                    kelas.delete(k);
                }
                return paksa;
            },
            contains: (k) => kelas.has(k)
        },
        setAttribute: (nama, nilai) => catatan.setAttribute.push([nama, nilai])
    };
}

function buatKumpulanElemen() {
    const elemen = {
        statusText: buatElemen(),
        statusDot: buatElemen({ className: "status-dot" }),
        handTag: buatElemen({ teks: "0 Tangan" }),
        gestureName: buatElemen(),
        gestureDesc: buatElemen(),
        fingerCount: buatElemen(),
        btnKamera: buatElemen(),
        placeholder: buatElemen(),
        btnSuara: buatElemen(),
        modeBasicBtn: buatElemen(),
        modeBisindoBtn: buatElemen(),
        guideBasic: buatElemen(),
        guideBisindo: buatElemen(),
        keyakinanBadge: buatElemen({ kelas: ["hidden"] }),
        fingerPills: Object.fromEntries(NAMA_JARI.map((n) => [n, buatElemen()]))
    };
    return elemen;
}

test("aturStatus hanya menulis DOM saat pesan atau tipe berubah", () => {
    const elemen = buatKumpulanElemen();
    const ui = buatUiLab(elemen);

    const awal = elemen.statusText.catatan.tulis.length;
    ui.aturStatus("Menyiapkan", "");
    assert.equal(elemen.statusText.catatan.tulis.length, awal + 1);
    assert.equal(elemen.statusText.textContent, "Menyiapkan");
    assert.equal(elemen.statusDot.className, "status-dot");

    ui.aturStatus("Menyiapkan", "");
    assert.equal(elemen.statusText.catatan.tulis.length, awal + 1, "panggilan identik tidak boleh menulis ulang");

    ui.aturStatus("Menyiapkan", "active");
    assert.equal(elemen.statusText.catatan.tulis.length, awal + 1, "teks sama, tipe beda: teks tidak perlu ditulis");
    assert.equal(elemen.statusDot.className, "status-dot active");

    ui.aturStatus("AI Siap", "ready");
    assert.equal(elemen.statusText.catatan.tulis.length, awal + 2);
    assert.equal(elemen.statusDot.className, "status-dot ready");
});

test("aturTagTangan mengabaikan teks yang sama", () => {
    const elemen = buatKumpulanElemen();
    const ui = buatUiLab(elemen);
    const awal = elemen.handTag.catatan.tulis.length;
    ui.aturTagTangan("0 Tangan");
    assert.equal(elemen.handTag.catatan.tulis.length, awal, "teks awal sudah 0 Tangan, tidak perlu ditulis");
    ui.aturTagTangan("0 Tangan");
    assert.equal(elemen.handTag.catatan.tulis.length, awal);
    ui.aturTagTangan("1 Tangan · Kanan");
    assert.equal(elemen.handTag.catatan.tulis.length, awal + 1);
    assert.equal(elemen.handTag.textContent, "1 Tangan · Kanan");
});

test("tampilkanHasil memperbarui pil jari hanya ketika status berubah", () => {
    const elemen = buatKumpulanElemen();
    const ui = buatUiLab(elemen);
    const jari = { jempol: true, telunjuk: false, tengah: false, manis: false, kelingking: false, jumlah: 1 };

    ui.tampilkanHasil("Bagus", "Jempol ke atas", jari);
    assert.equal(elemen.gestureName.textContent, "Bagus");
    assert.equal(elemen.fingerCount.textContent, "1");
    const toggleJempol = elemen.fingerPills.jempol.catatan.toggle.length;
    assert.deepEqual(elemen.fingerPills.jempol.catatan.toggle.at(-1), ["open", true]);

    ui.tampilkanHasil("Bagus", "Jempol ke atas", jari);
    assert.equal(elemen.fingerPills.jempol.catatan.toggle.length, toggleJempol, "status sama tidak boleh toggle ulang");
    assert.equal(elemen.gestureName.catatan.tulis.filter((t) => t === "Bagus").length, 1);
});

test("aturMode menyetel aria-pressed, panduan, dan teks sesuai mode", () => {
    const elemen = buatKumpulanElemen();
    const ui = buatUiLab(elemen);

    ui.aturMode("bisindo", false);
    assert.deepEqual(elemen.modeBisindoBtn.catatan.setAttribute.at(-1), ["aria-pressed", "true"]);
    assert.deepEqual(elemen.modeBasicBtn.catatan.setAttribute.at(-1), ["aria-pressed", "false"]);
    assert.deepEqual(elemen.guideBisindo.catatan.toggle.at(-1), ["hidden", false]);
    assert.deepEqual(elemen.guideBasic.catatan.toggle.at(-1), ["hidden", true]);
    assert.equal(elemen.gestureName.textContent, "Menunggu Kamera");
    assert.match(elemen.gestureDesc.textContent, /BISINDO/);

    ui.aturMode("dasar", true);
    assert.equal(elemen.gestureName.textContent, "Mendeteksi Ulang");
    assert.match(elemen.gestureDesc.textContent, /gestur kombinasi/);
    assert.equal(elemen.handTag.textContent, "0 Tangan");
    assert.equal(elemen.statusText.textContent, "Mencari tangan...");
});

test("aturTombolSuara mematikan tombol saat tidak didukung atau belum ada hasil", () => {
    const elemen = buatKumpulanElemen();
    const ui = buatUiLab(elemen);

    ui.aturTombolSuara({ didukung: false, bisaDibacakan: true, suaraDicek: true, adaSuaraIndonesia: true });
    assert.equal(elemen.btnSuara.disabled, true);
    assert.match(elemen.btnSuara.title, /tidak mendukung/);

    ui.aturTombolSuara({ didukung: true, bisaDibacakan: false, suaraDicek: true, adaSuaraIndonesia: true });
    assert.equal(elemen.btnSuara.disabled, true);
    assert.match(elemen.btnSuara.title, /Tampilkan isyarat/);

    ui.aturTombolSuara({ didukung: true, bisaDibacakan: true, suaraDicek: true, adaSuaraIndonesia: false });
    assert.equal(elemen.btnSuara.disabled, false);
    assert.match(elemen.btnSuara.title, /suara id-ID tidak terpasang/);

    ui.aturTombolSuara({ didukung: true, bisaDibacakan: true, suaraDicek: true, adaSuaraIndonesia: true });
    assert.equal(elemen.btnSuara.disabled, false);
    assert.equal(elemen.btnSuara.title, "Bacakan hasil isyarat dengan suara");
});

test("formatKeyakinan membulatkan ke persen dan kosong untuk nilai tidak valid", () => {
    assert.equal(formatKeyakinan(0.347), "Keyakinan 35%");
    assert.equal(formatKeyakinan(1), "Keyakinan 100%");
    assert.equal(formatKeyakinan(0), "Keyakinan 0%");
    assert.equal(formatKeyakinan(1.7), "Keyakinan 100%", "nilai di atas 1 dijepit");
    assert.equal(formatKeyakinan(-2), "Keyakinan 0%", "nilai negatif dijepit");
    assert.equal(formatKeyakinan(null), "");
    assert.equal(formatKeyakinan(undefined), "");
    assert.equal(formatKeyakinan(Number.NaN), "");
});

test("badge keyakinan tampil saat ada skor dan disembunyikan saat tidak ada", () => {
    const elemen = buatKumpulanElemen();
    const ui = buatUiLab(elemen);
    const jari = { jempol: false, telunjuk: true, tengah: false, manis: false, kelingking: false, jumlah: 1 };

    ui.tampilkanHasil("Huruf P", "deskripsi", jari, 0.82);
    assert.equal(elemen.keyakinanBadge.textContent, "Keyakinan 82%");
    assert.deepEqual(elemen.keyakinanBadge.catatan.toggle.at(-1), ["hidden", false]);

    ui.tampilkanHasil("Tangan Tidak Terlihat", "dekatkan tangan", {}, null);
    assert.equal(elemen.keyakinanBadge.textContent, "");
    assert.deepEqual(elemen.keyakinanBadge.catatan.toggle.at(-1), ["hidden", true]);
});
