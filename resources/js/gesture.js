import { EPSILON, JARI_LURUS, JEMPOL, PILIH_TANGAN, STABILISASI } from "./thresholds.js";

export const NAMA_JARI = ["jempol", "telunjuk", "tengah", "manis", "kelingking"];
export const RIWAYAT_JARI_MAX = STABILISASI.riwayatJariMax;
export const AMBANG_STABIL_AWAL = STABILISASI.ambangAwal;
export const AMBANG_STABIL_GANTI = STABILISASI.ambangGanti;
export const HILANG_BATAS_FRAME = STABILISASI.batasHilang;

const POLA_GESTUR_STATIS = {
    11111: {
        kode: "halo",
        nama: "Halo",
        desc: "Semua 5 jari terbuka lurus untuk menyapa."
    },
    "00000": {
        kode: "kepalan",
        nama: "Kepalan",
        desc: "Semua jari mengepal rapat (0 jari terbuka)."
    },
    "01000": {
        kode: "tunjuk",
        nama: "Tunjuk",
        desc: "Hanya jari telunjuk yang terbuka lurus."
    },
    "01100": {
        kode: "damai",
        nama: "Damai",
        desc: "Telunjuk dan jari tengah terbuka membentuk huruf V."
    },
    "01110": {
        kode: "tiga",
        nama: "Tiga",
        desc: "Telunjuk, jari tengah, dan jari manis terbuka lurus."
    },
    "01111": {
        kode: "empat",
        nama: "Empat",
        desc: "Empat jari terbuka lurus dengan jempol dilipat."
    },
    10001: {
        kode: "panggil",
        nama: "Panggil",
        desc: "Jempol dan kelingking terbuka membentuk gestur Shaka."
    },
    11001: {
        kode: "sayang",
        nama: "Sayang",
        desc: "Jempol, telunjuk, dan kelingking terbuka (I Love You)."
    }
};

/**
 * Menghitung jarak Euclidean 2D antara dua titik landmark dengan koreksi rasio aspek.
 */
export function jarak2D(a, b, aspectRatio = 1) {
    return Math.hypot((a.x - b.x) * aspectRatio, a.y - b.y);
}

/**
 * Menghitung nilai cosinus sudut pada titik tengah b untuk segmen a -> b -> c.
 */
export function kosinusSudut(a, b, c, aspectRatio = 1) {
    const abx = (b.x - a.x) * aspectRatio;
    const aby = b.y - a.y;
    const bcx = (c.x - b.x) * aspectRatio;
    const bcy = c.y - b.y;
    const lenAB = Math.hypot(abx, aby);
    const lenBC = Math.hypot(bcx, bcy);
    if (lenAB < EPSILON.panjangSegmen || lenBC < EPSILON.panjangSegmen) {
        return -1;
    }
    return (abx * bcx + aby * bcy) / (lenAB * lenBC);
}

/**
 * Menilai apakah satu jari (selain jempol) berada dalam posisi lurus terbuka.
 */
export function apakahJariLurus(landmarks, mcpIdx, pipIdx, tipIdx, aspectRatio = 1) {
    const wrist = landmarks[0];
    const mcp = landmarks[mcpIdx];
    const pip = landmarks[pipIdx];
    const tip = landmarks[tipIdx];

    return (
        jarak2D(tip, wrist, aspectRatio) > jarak2D(pip, wrist, aspectRatio) * JARI_LURUS.tipWristMin &&
        jarak2D(tip, mcp, aspectRatio) > jarak2D(pip, mcp, aspectRatio) * JARI_LURUS.tipMcpMin &&
        kosinusSudut(mcp, pip, tip, aspectRatio) > JARI_LURUS.pipCosineMin
    );
}

/**
 * Menghitung status terbuka untuk kelima jari berdasarkan 21 landmark tangan MediaPipe.
 */
export function hitungJari(landmarks, aspectRatio = 1) {
    const palmScale = jarak2D(landmarks[0], landmarks[9], aspectRatio);
    const jempol =
        palmScale > EPSILON.ukuranTelapak &&
        jarak2D(landmarks[4], landmarks[17], aspectRatio) >
            jarak2D(landmarks[3], landmarks[17], aspectRatio) * JEMPOL.tipVsIndexMcpMin &&
        jarak2D(landmarks[4], landmarks[9], aspectRatio) >
            jarak2D(landmarks[3], landmarks[9], aspectRatio) * JEMPOL.tipVsInfoMin &&
        jarak2D(landmarks[4], landmarks[5], aspectRatio) > palmScale * JEMPOL.tipVsPalmMin &&
        jarak2D(landmarks[4], landmarks[2], aspectRatio) >
            jarak2D(landmarks[3], landmarks[2], aspectRatio) * JEMPOL.tipsAgainstIndexTipMin &&
        kosinusSudut(landmarks[2], landmarks[3], landmarks[4], aspectRatio) > JEMPOL.pipCosineMin;

    const telunjuk = apakahJariLurus(landmarks, 5, 6, 8, aspectRatio);
    const tengah = apakahJariLurus(landmarks, 9, 10, 12, aspectRatio);
    const manis = apakahJariLurus(landmarks, 13, 14, 16, aspectRatio);
    const kelingking = apakahJariLurus(landmarks, 17, 18, 20, aspectRatio);
    const jumlah = [jempol, telunjuk, tengah, manis, kelingking].filter(Boolean).length;

    return { jempol, telunjuk, tengah, manis, kelingking, jumlah };
}

/**
 * Memastikan jempol benar-benar mengarah vertikal ke atas, bukan ke samping atau ke bawah.
 */
export function apakahJempolKeAtas(landmarks, aspectRatio = 1) {
    const dx = (landmarks[4].x - landmarks[2].x) * aspectRatio;
    const dy = landmarks[4].y - landmarks[2].y;
    return (
        dy < 0 &&
        landmarks[4].y < landmarks[3].y &&
        landmarks[4].y < landmarks[5].y &&
        -dy > Math.abs(dx) * JEMPOL.keAtasRasioVertikalMin
    );
}

function buatKunciJari(jari) {
    return NAMA_JARI.map((nama) => (jari[nama] ? "1" : "0")).join("");
}

/**
 * Mengklasifikasikan gestur kombinasi jari statis dari status jari dan posisi landmark tangan.
 */
export function tebakIsyarat(jari, landmarks, aspectRatio = 1) {
    if (jari.jempol && jari.jumlah === 1 && apakahJempolKeAtas(landmarks, aspectRatio)) {
        return {
            kode: "bagus",
            nama: "Bagus",
            desc: "Jempol (titik 4) mengarah lurus ke atas."
        };
    }

    const gestur = POLA_GESTUR_STATIS[buatKunciJari(jari)];
    if (gestur) {
        return { ...gestur };
    }

    return {
        kode: `jari-${jari.jumlah}`,
        nama: `${jari.jumlah} Jari Terbuka`,
        desc: "Coba salah satu gestur kombinasi jari pada daftar uji coba."
    };
}

/**
 * Menerjemahkan label handedness MediaPipe dari frame kamera mentah ke sisi fisik pengguna.
 */
export function terjemahkanSisiTangan(kategori) {
    const label = kategori?.categoryName || kategori?.displayName;
    if (label === "Left") {
        return "Kanan";
    }
    if (label === "Right") {
        return "Kiri";
    }
    return null;
}

export function adalahIsyaratBernama(isyarat) {
    return !isyarat.kode.startsWith("jari-") && isyarat.kode !== "kepalan";
}

/**
 * Memilih satu tangan utama saat terdeteksi lebih dari satu tangan agar analisis tetap stabil.
 */
export function pilihTanganUtama(daftarTangan, sisiSebelumnya = null) {
    if (!daftarTangan || daftarTangan.length === 0) {
        return null;
    }
    if (daftarTangan.length === 1) {
        return daftarTangan[0];
    }

    return daftarTangan.reduce((terbaik, kandidat) => {
        const terbaikBernama = adalahIsyaratBernama(terbaik.isyarat);
        const kandidatBernama = adalahIsyaratBernama(kandidat.isyarat);
        if (kandidatBernama !== terbaikBernama) {
            return kandidatBernama ? kandidat : terbaik;
        }

        const maksUkuran = Math.max(terbaik.ukuranTelapak, kandidat.ukuranTelapak);
        if (maksUkuran > 0) {
            const selisihRelatif = Math.abs(kandidat.ukuranTelapak - terbaik.ukuranTelapak) / maksUkuran;
            if (selisihRelatif > PILIH_TANGAN.selisihUkuranTelapakMin) {
                return kandidat.ukuranTelapak > terbaik.ukuranTelapak ? kandidat : terbaik;
            }
        }

        if (sisiSebelumnya && kandidat.sisi !== terbaik.sisi) {
            if (kandidat.sisi === sisiSebelumnya) {
                return kandidat;
            }
            if (terbaik.sisi === sisiSebelumnya) {
                return terbaik;
            }
        }

        return kandidat.skorTangan > terbaik.skorTangan ? kandidat : terbaik;
    });
}

export function formatLabelTangan(jumlahTangan, sisi = null) {
    if (jumlahTangan === 0) {
        return "0 Tangan";
    }
    return sisi ? `${jumlahTangan} Tangan · ${sisi}` : `${jumlahTangan} Tangan`;
}

/**
 * Mengambil status mayoritas setiap jari dari jendela beberapa frame terakhir.
 */
export function stabilkanJari(riwayat) {
    const hasil = {};
    let jumlah = 0;
    for (const nama of NAMA_JARI) {
        let terbuka = 0;
        for (const item of riwayat) {
            if (item[nama]) {
                terbuka += 1;
            }
        }
        const status = terbuka > riwayat.length / 2;
        hasil[nama] = status;
        if (status) {
            jumlah += 1;
        }
    }
    hasil.jumlah = jumlah;
    return hasil;
}

/**
 * Membuat pengelola status temporal untuk meredam kedipan hasil deteksi antar-frame.
 */
export function buatPelacakStabil({
    riwayatMax = RIWAYAT_JARI_MAX,
    ambangAwal = AMBANG_STABIL_AWAL,
    ambangGanti = AMBANG_STABIL_GANTI,
    batasHilang = HILANG_BATAS_FRAME
} = {}) {
    let riwayatJari = [];
    let kandidatKode = null;
    let jumlahKandidatBeruntun = 0;
    let isyaratAktif = null;
    let frameTanpaTangan = 0;
    let sisiTanganUtama = null;

    function reset() {
        riwayatJari = [];
        kandidatKode = null;
        jumlahKandidatBeruntun = 0;
        isyaratAktif = null;
        frameTanpaTangan = 0;
        sisiTanganUtama = null;
    }

    function perbarui(tanganUtama, aspectRatio = 1) {
        frameTanpaTangan = 0;

        if (tanganUtama.sisi && sisiTanganUtama && tanganUtama.sisi !== sisiTanganUtama) {
            riwayatJari = [];
            kandidatKode = null;
            jumlahKandidatBeruntun = 0;
        }
        sisiTanganUtama = tanganUtama.sisi ?? null;

        riwayatJari.push(tanganUtama.jari);
        if (riwayatJari.length > riwayatMax) {
            riwayatJari.shift();
        }

        const jariStabil = stabilkanJari(riwayatJari);
        const isyaratKandidat = tebakIsyarat(jariStabil, tanganUtama.lm, aspectRatio);

        if (isyaratKandidat.kode === kandidatKode) {
            jumlahKandidatBeruntun += 1;
        } else {
            kandidatKode = isyaratKandidat.kode;
            jumlahKandidatBeruntun = 1;
        }

        const ambang = isyaratAktif ? ambangGanti : ambangAwal;
        if (jumlahKandidatBeruntun >= ambang || (isyaratAktif && isyaratAktif.kode === isyaratKandidat.kode)) {
            isyaratAktif = {
                ...isyaratKandidat,
                jari: jariStabil
            };
            return {
                berubah: true,
                isyarat: isyaratAktif
            };
        }

        return {
            berubah: false,
            isyarat: isyaratAktif
        };
    }

    function tanganiKosong() {
        frameTanpaTangan += 1;
        if (frameTanpaTangan < batasHilang && isyaratAktif) {
            return { harusResetUI: false };
        }
        reset();
        return { harusResetUI: true };
    }

    function dapatkanSisiUtama() {
        return sisiTanganUtama;
    }

    return {
        perbarui,
        tanganiKosong,
        reset,
        dapatkanSisiUtama
    };
}
