/**
 * State machine latihan/kuis untuk hasil klasifikasi di halaman Lab.
 */

export const TARGET_DASAR = ["Bagus", "Damai", "Empat", "Halo", "Kepalan", "Panggil", "Sayang", "Tiga", "Tunjuk"];
export const TARGET_BISINDO = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXY", (huruf) => `Huruf ${huruf}`);

export function daftarTarget(mode) {
    return mode === "bisindo" ? TARGET_BISINDO : TARGET_DASAR;
}

export function buatKuis({ mode = "dasar", acak = Math.random, target = null } = {}) {
    let modeAktif = mode;
    let targetAktif = target ?? pilihTarget(daftarTarget(modeAktif), acak);
    let benar = 0;
    let percobaan = 0;
    let aktif = true;

    function pilihMode(modeBaru) {
        modeAktif = modeBaru;
        targetAktif = pilihTarget(daftarTarget(modeAktif), acak);
        benar = 0;
        percobaan = 0;
    }

    function tebak(hasil) {
        if (!aktif || !hasil) {
            return { diproses: false, benar: false, target: targetAktif };
        }
        percobaan += 1;
        const cocok = hasil.trim().toLowerCase() === targetAktif.toLowerCase();
        if (cocok) {
            benar += 1;
        }
        return { diproses: true, benar: cocok, target: targetAktif, benarTotal: benar, percobaan };
    }

    function targetBerikutnya() {
        targetAktif = pilihTarget(daftarTarget(modeAktif), acak);
        return targetAktif;
    }

    return {
        pilihMode,
        tebak,
        targetBerikutnya,
        target: () => targetAktif,
        mode: () => modeAktif,
        statistik: () => ({ benar, percobaan }),
        hentikan: () => {
            aktif = false;
        },
        mulai: () => {
            aktif = true;
        }
    };
}

function pilihTarget(daftar, acak) {
    return daftar[Math.min(daftar.length - 1, Math.floor(acak() * daftar.length))];
}
