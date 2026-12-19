/**
 * Pencatat latihan untuk halaman Lab.
 *
 * Mengumpulkan peristiwa hasil klasifikasi (mode, simbol, keyakinan) secara lokal
 * lalu mengirimnya dalam batch ke server. Modul ini tidak bergantung DOM agar
 * bisa diuji di Node.
 */

export function buatIdPeristiwa(acak = Math.random, waktu = Date.now()) {
    const angka = Math.floor(acak() * 0xffffffff)
        .toString(16)
        .padStart(8, "0");
    return `${waktu.toString(36)}-${angka}`;
}

/**
 * @param {object} opsi
 * @param {number} [opsi.batasBatch] jumlah peristiwa sebelum dikirim otomatis.
 * @param {(peristiwa: object[]) => Promise<void>} opsi.kirim pengirim batch ke server.
 * @param {() => string} [opsi.buatId] pembuat id unik peristiwa.
 */
export function buatPencatatLatihan({ batasBatch = 10, kirim, buatId = buatIdPeristiwa } = {}) {
    let antrean = [];
    let sedangMengirim = false;

    function catat({ mode, symbol, confidence = null, accepted = true, occurredAt = null } = {}) {
        if (!mode || !symbol) {
            return 0;
        }
        antrean.push({
            mode,
            symbol,
            confidence,
            accepted: Boolean(accepted),
            clientId: buatId(),
            occurredAt: occurredAt ?? new Date().toISOString()
        });
        return antrean.length;
    }

    async function kirimSekarang(opsi = {}) {
        if (sedangMengirim || antrean.length === 0 || typeof kirim !== "function") {
            return 0;
        }
        sedangMengirim = true;
        const batch = antrean.slice();
        antrean = [];
        try {
            await kirim(batch, { keepalive: Boolean(opsi.keepalive) });
            return batch.length;
        } catch {
            // Kembalikan ke antrean agar dicoba lagi nanti, maksimal 200.
            antrean = [...batch, ...antrean].slice(-200);
            return 0;
        } finally {
            sedangMengirim = false;
        }
    }

    async function catatDanMungkinKirim(peristiwa) {
        const jumlah = catat(peristiwa);
        if (jumlah >= batasBatch) {
            await kirimSekarang();
        }
        return jumlah;
    }

    return {
        catat,
        catatDanMungkinKirim,
        kirimSekarang,
        jumlahAntrean: () => antrean.length,
        antrean: () => antrean.slice()
    };
}

export function ringkasPayloadLatihan(events) {
    return { events };
}
