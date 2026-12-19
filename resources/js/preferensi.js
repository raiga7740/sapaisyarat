/**
 * Preferensi Lab halaman kamera.
 *
 * Nilai disimpan server per akun dan ditanam sebagai JSON di meta tag
 * `user-preferences`. Modul ini memvalidasi ulang nilai agar data lama atau
 * rusak tidak merusak UI.
 */

export const PREFERENSI_DEFAULT = {
    mode: "dasar",
    tampilkanNomor: true,
    kecepatanSuara: 1.0
};

export const MODE_VALID = ["dasar", "bisindo"];

export function normalisasiPreferensi(data) {
    const sumber = data && typeof data === "object" ? data : {};
    const mode = MODE_VALID.includes(sumber.mode) ? sumber.mode : PREFERENSI_DEFAULT.mode;
    const tampilkanNomor =
        sumber.tampilkanNomor === undefined || sumber.tampilkanNomor === null
            ? PREFERENSI_DEFAULT.tampilkanNomor
            : Boolean(sumber.tampilkanNomor);
    const angka = Number(sumber.kecepatanSuara);
    const kecepatanSuara = Number.isFinite(angka)
        ? Math.min(2, Math.max(0.5, Math.round(angka * 100) / 100))
        : PREFERENSI_DEFAULT.kecepatanSuara;

    return { mode, tampilkanNomor, kecepatanSuara };
}

export function bacaPreferensiDariMeta(teks) {
    if (typeof teks !== "string" || teks.trim() === "") {
        return { ...PREFERENSI_DEFAULT };
    }
    try {
        return normalisasiPreferensi(JSON.parse(teks));
    } catch {
        return { ...PREFERENSI_DEFAULT };
    }
}
