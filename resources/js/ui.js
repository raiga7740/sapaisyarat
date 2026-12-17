/**
 * Pembaruan DOM halaman lab dengan penghematan tulis (dirty check).
 *
 * Semua fungsi menerima elemen sebagai parameter sehingga tidak ada state global
 * yang tersembunyi; pembungkus state per elemen dibuat lewat `buatUiLab`.
 */
import { NAMA_JARI } from "./gesture.js";

export const TEKS_MODE = {
    dasar: {
        mendeteksiUlang: "Arahkan tangan untuk mendeteksi gestur kombinasi jari.",
        menungguKamera: "Nyalakan kamera lalu arahkan telapak tangan ke layar."
    },
    bisindo: {
        mendeteksiUlang: "Bentuk huruf BISINDO (1 atau 2 tangan) di depan kamera.",
        menungguKamera: "Nyalakan kamera lalu bentuk huruf BISINDO sesuai panduan."
    }
};

/**
 * Memformat skor keyakinan menjadi label singkat, atau string kosong bila
 * hasil tidak membawa skor (mis. fallback "N Jari Terbuka").
 */
export function formatKeyakinan(keyakinan) {
    if (typeof keyakinan !== "number" || !Number.isFinite(keyakinan)) {
        return "";
    }
    return `Keyakinan ${Math.round(Math.max(0, Math.min(1, keyakinan)) * 100)}%`;
}

/**
 * Membuat pembungkus UI lab.
 *
 * @param {object} elemen kumpulan elemen DOM yang sudah diambil pemanggil.
 */
export function buatUiLab(elemen) {
    const {
        statusText,
        statusDot,
        handTag,
        gestureName,
        gestureDesc,
        fingerCount,
        fingerPills,
        btnKamera,
        placeholder,
        btnSuara,
        modeBasicBtn,
        modeBisindoBtn,
        guideBasic,
        guideBisindo,
        keyakinanBadge
    } = elemen;

    const terakhir = {
        statusPesan: statusText?.textContent ?? "",
        statusTipe: "",
        tagTangan: handTag?.textContent ?? "",
        nama: gestureName?.textContent ?? "",
        desc: gestureDesc?.textContent ?? "",
        jumlahJari: fingerCount?.textContent ?? "",
        keyakinan: "",
        jari: Object.fromEntries(NAMA_JARI.map((nama) => [nama, false]))
    };

    function aturStatus(pesan, tipe = "") {
        if (pesan !== terakhir.statusPesan) {
            terakhir.statusPesan = pesan;
            if (statusText) {
                statusText.textContent = pesan;
            }
        }
        if (tipe !== terakhir.statusTipe) {
            terakhir.statusTipe = tipe;
            if (statusDot) {
                statusDot.className = tipe ? `status-dot ${tipe}` : "status-dot";
            }
        }
    }

    function aturTagTangan(teks) {
        if (teks === terakhir.tagTangan) {
            return;
        }
        terakhir.tagTangan = teks;
        if (handTag) {
            handTag.textContent = teks;
        }
    }

    function tampilkanHasil(nama, desc, jari = {}, keyakinan = null) {
        if (nama !== terakhir.nama) {
            terakhir.nama = nama;
            if (gestureName) {
                gestureName.textContent = nama;
            }
        }
        if (desc !== terakhir.desc) {
            terakhir.desc = desc;
            if (gestureDesc) {
                gestureDesc.textContent = desc;
            }
        }

        const jumlahTeks = String(jari.jumlah || 0);
        if (jumlahTeks !== terakhir.jumlahJari) {
            terakhir.jumlahJari = jumlahTeks;
            if (fingerCount) {
                fingerCount.textContent = jumlahTeks;
            }
        }

        for (const namaJari of NAMA_JARI) {
            const terbuka = Boolean(jari[namaJari]);
            if (terbuka !== terakhir.jari[namaJari]) {
                terakhir.jari[namaJari] = terbuka;
                fingerPills?.[namaJari]?.classList.toggle("open", terbuka);
            }
        }

        const teksKeyakinan = formatKeyakinan(keyakinan);
        if (teksKeyakinan !== terakhir.keyakinan) {
            terakhir.keyakinan = teksKeyakinan;
            if (keyakinanBadge) {
                keyakinanBadge.textContent = teksKeyakinan;
                keyakinanBadge.classList.toggle("hidden", teksKeyakinan === "");
            }
        }
    }

    function aturTombolKamera(teks, kelas) {
        if (btnKamera) {
            btnKamera.textContent = teks;
            if (kelas) {
                btnKamera.className = kelas;
            }
        }
    }

    function kunciTombolKamera(kunci) {
        if (btnKamera) {
            btnKamera.disabled = kunci;
        }
    }

    function tampilkanPlaceholder(tampil) {
        placeholder?.classList.toggle("hidden", !tampil);
    }

    function aturMode(mode, punyaStream) {
        const modeBisindo = mode === "bisindo";
        modeBasicBtn?.classList.toggle("active", !modeBisindo);
        modeBasicBtn?.setAttribute("aria-pressed", String(!modeBisindo));
        modeBisindoBtn?.classList.toggle("active", modeBisindo);
        modeBisindoBtn?.setAttribute("aria-pressed", String(modeBisindo));

        guideBasic?.classList.toggle("hidden", modeBisindo);
        guideBisindo?.classList.toggle("hidden", !modeBisindo);

        const teks = TEKS_MODE[modeBisindo ? "bisindo" : "dasar"];
        if (punyaStream) {
            aturTagTangan("0 Tangan");
            aturStatus("Mencari tangan...", "active");
            tampilkanHasil("Mendeteksi Ulang", teks.mendeteksiUlang, {});
        } else {
            tampilkanHasil("Menunggu Kamera", teks.menungguKamera, {});
        }
    }

    function aturTombolSuara({ didukung, bisaDibacakan, suaraDicek, adaSuaraIndonesia }) {
        if (!btnSuara) {
            return;
        }
        if (!didukung) {
            btnSuara.disabled = true;
            btnSuara.title = "Browser tidak mendukung fitur suara (Web Speech API).";
            return;
        }
        btnSuara.disabled = !bisaDibacakan;
        if (!bisaDibacakan) {
            btnSuara.title = "Tampilkan isyarat tangan terlebih dahulu untuk membacakan hasil.";
        } else if (suaraDicek && !adaSuaraIndonesia) {
            btnSuara.title = "Bacakan hasil isyarat (suara id-ID tidak terpasang, memakai suara bawaan browser).";
        } else {
            btnSuara.title = "Bacakan hasil isyarat dengan suara";
        }
    }

    return {
        aturStatus,
        aturTagTangan,
        tampilkanHasil,
        aturTombolKamera,
        kunciTombolKamera,
        tampilkanPlaceholder,
        aturMode,
        aturTombolSuara,
        ambilTeksHasil: () => gestureName?.textContent?.trim() ?? "",
        statusTerakhir: () => ({ ...terakhir })
    };
}

/**
 * Mengambil semua elemen yang dibutuhkan halaman lab.
 */
export function ambilElemenLab(dokumen = globalThis.document) {
    const perId = (id) => dokumen.getElementById(id);
    return {
        video: perId("webcam"),
        canvas: perId("overlay"),
        btnKamera: perId("toggleCameraBtn"),
        cekNomor: perId("showNumbersCheckbox"),
        placeholder: perId("cameraPlaceholder"),
        statusDot: perId("statusDot"),
        statusText: perId("statusText"),
        handTag: perId("handCountTag"),
        gestureName: perId("gestureName"),
        gestureDesc: perId("gestureDesc"),
        fingerCount: perId("fingerCount"),
        btnSuara: perId("speakResultBtn"),
        modeBasicBtn: perId("modeBasicBtn"),
        modeBisindoBtn: perId("modeBisindoBtn"),
        guideBasic: perId("guideBasic"),
        guideBisindo: perId("guideBisindo"),
        keyakinanBadge: perId("keyakinanBadge"),
        fingerPills: Object.fromEntries(NAMA_JARI.map((nama) => [nama, perId(`pill-${nama}`)]))
    };
}
