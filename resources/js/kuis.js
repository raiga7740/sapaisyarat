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
    let beruntun = 0;
    let terbaik = 0;
    let sudahBenar = false;
    let aktif = true;

    function pilihMode(modeBaru, targetBaru = null) {
        modeAktif = modeBaru;
        const daftar = daftarTarget(modeAktif);
        targetAktif = daftar.includes(targetBaru) ? targetBaru : pilihTarget(daftar, acak);
        benar = 0;
        percobaan = 0;
        beruntun = 0;
        terbaik = 0;
        sudahBenar = false;
    }

    function tebak(hasil) {
        if (!aktif || !hasil || sudahBenar) {
            return { diproses: false, benar: false, target: targetAktif };
        }
        percobaan += 1;
        const cocok = hasil.trim().toLowerCase() === targetAktif.toLowerCase();
        if (cocok) {
            benar += 1;
            beruntun += 1;
            terbaik = Math.max(terbaik, beruntun);
            sudahBenar = true;
        } else {
            beruntun = 0;
        }
        return {
            diproses: true,
            benar: cocok,
            target: targetAktif,
            benarTotal: benar,
            percobaan,
            beruntun,
            terbaik
        };
    }

    function targetBerikutnya() {
        const daftar = daftarTarget(modeAktif);
        const kandidat = daftar.length > 1 ? daftar.filter((item) => item !== targetAktif) : daftar;
        targetAktif = pilihTarget(kandidat, acak);
        sudahBenar = false;
        return targetAktif;
    }

    return {
        pilihMode,
        tebak,
        targetBerikutnya,
        target: () => targetAktif,
        mode: () => modeAktif,
        statistik: () => ({ benar, percobaan, beruntun, terbaik }),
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
