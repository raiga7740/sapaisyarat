/**
 * Paket soal Teka-Teki Silang (TTS) Isyarat.
 * Seluruh jawaban hanya menggunakan huruf BISINDO yang didukung (A–Y, tanpa Z).
 */
export const PAKET_TTS = [
    {
        id: "dasar-1",
        judul: "TTS Dasar 1",
        baris: 5,
        kolom: 6,
        entri: [
            {
                id: "1-mendatar",
                nomor: 1,
                arah: "mendatar",
                baris: 0,
                kolom: 0,
                jawaban: "BOLA",
                petunjuk: "Mainan bulat yang ditendang atau dilempar"
            },
            {
                id: "1-menurun",
                nomor: 1,
                arah: "menurun",
                baris: 0,
                kolom: 0,
                jawaban: "BALI",
                petunjuk: "Pulau wisata terkenal di Indonesia"
            },
            {
                id: "2-menurun",
                nomor: 2,
                arah: "menurun",
                baris: 0,
                kolom: 2,
                jawaban: "LABU",
                petunjuk: "Buah besar oranye untuk kolak"
            },
            {
                id: "3-mendatar",
                nomor: 3,
                arah: "mendatar",
                baris: 2,
                kolom: 2,
                jawaban: "BAWA",
                petunjuk: "Mengangkat dan memindahkan sesuatu"
            },
            {
                id: "4-menurun",
                nomor: 4,
                arah: "menurun",
                baris: 2,
                kolom: 5,
                jawaban: "ADA",
                petunjuk: "Lawan kata dari tidak ada"
            },
            {
                id: "5-mendatar",
                nomor: 5,
                arah: "mendatar",
                baris: 4,
                kolom: 3,
                jawaban: "DOA",
                petunjuk: "Permohonan kepada Tuhan"
            }
        ]
    },
    {
        id: "rumah-1",
        judul: "TTS Rumah",
        baris: 5,
        kolom: 6,
        entri: [
            {
                id: "1-mendatar",
                nomor: 1,
                arah: "mendatar",
                baris: 0,
                kolom: 0,
                jawaban: "PINTU",
                petunjuk: "Bagian rumah untuk keluar masuk"
            },
            {
                id: "1-menurun",
                nomor: 1,
                arah: "menurun",
                baris: 0,
                kolom: 0,
                jawaban: "PAKU",
                petunjuk: "Batang besi kecil untuk merekatkan kayu"
            },
            {
                id: "2-menurun",
                nomor: 2,
                arah: "menurun",
                baris: 0,
                kolom: 3,
                jawaban: "TIANG",
                petunjuk: "Penyangga bangunan yang berdiri tegak"
            },
            {
                id: "3-menurun",
                nomor: 3,
                arah: "menurun",
                baris: 1,
                kolom: 5,
                jawaban: "ALAS",
                petunjuk: "Lapisan bawah atau tatakan benda"
            },
            {
                id: "4-mendatar",
                nomor: 4,
                arah: "mendatar",
                baris: 2,
                kolom: 0,
                jawaban: "KACA",
                petunjuk: "Bahan bening pada jendela rumah"
            },
            {
                id: "5-mendatar",
                nomor: 5,
                arah: "mendatar",
                baris: 4,
                kolom: 3,
                jawaban: "GAS",
                petunjuk: "Bahan bakar untuk kompor di dapur"
            }
        ]
    },
    {
        id: "alam-1",
        judul: "TTS Alam",
        baris: 5,
        kolom: 6,
        entri: [
            {
                id: "1-mendatar",
                nomor: 1,
                arah: "mendatar",
                baris: 0,
                kolom: 0,
                jawaban: "AWAN",
                petunjuk: "Gumpalan putih di langit"
            },
            {
                id: "1-menurun",
                nomor: 1,
                arah: "menurun",
                baris: 0,
                kolom: 0,
                jawaban: "API",
                petunjuk: "Sumber panas dan cahaya"
            },
            {
                id: "2-menurun",
                nomor: 2,
                arah: "menurun",
                baris: 0,
                kolom: 2,
                jawaban: "AIR",
                petunjuk: "Cairan jernih kebutuhan makhluk hidup"
            },
            {
                id: "3-mendatar",
                nomor: 3,
                arah: "mendatar",
                baris: 2,
                kolom: 2,
                jawaban: "RUSA",
                petunjuk: "Hewan bertanduk yang lincah"
            },
            {
                id: "4-menurun",
                nomor: 4,
                arah: "menurun",
                baris: 2,
                kolom: 5,
                jawaban: "ABU",
                petunjuk: "Sisa pembakaran berwarna kelabu"
            },
            {
                id: "5-mendatar",
                nomor: 5,
                arah: "mendatar",
                baris: 4,
                kolom: 3,
                jawaban: "IBU",
                petunjuk: "Orang tua perempuan dalam keluarga"
            }
        ]
    }
];

/**
 * Mengembalikan daftar koordinat sel untuk satu entri kata.
 *
 * @param {{ baris: number, kolom: number, arah: "mendatar"|"menurun", jawaban: string }} entri
 * @returns {Array<{ r: number, c: number, huruf: string, indeks: number }>}
 */
export function selUntukEntri(entri) {
    const hasil = [];
    const hurufList = entri.jawaban.toUpperCase().split("");
    for (let i = 0; i < hurufList.length; i++) {
        hasil.push({
            r: entri.arah === "menurun" ? entri.baris + i : entri.baris,
            c: entri.arah === "mendatar" ? entri.kolom + i : entri.kolom,
            huruf: hurufList[i],
            indeks: i
        });
    }
    return hasil;
}

/**
 * Mengembalikan seluruh huruf unik yang dipakai pada satu paket TTS (terurut A–Y).
 *
 * @param {typeof PAKET_TTS[number]} paket
 * @returns {string[]}
 */
export function hurufUnikPaket(paket) {
    const unik = new Set();
    for (const entri of paket.entri) {
        for (const ch of entri.jawaban.toUpperCase()) {
            unik.add(ch);
        }
    }
    return [...unik].sort();
}

/**
 * Membuat kunci string untuk koordinat sel grid.
 */
export function kunciSel(r, c) {
    return `${r},${c}`;
}

/**
 * Membangun indeks sel aktif beserta daftar entri yang melaluinya.
 */
function bangunPetaSel(paket) {
    const peta = new Map();
    for (const entri of paket.entri) {
        for (const sel of selUntukEntri(entri)) {
            const k = kunciSel(sel.r, sel.c);
            const lama = peta.get(k);
            if (lama) {
                lama.entriIds.push(entri.id);
                if (sel.indeks === 0 && lama.nomor === null) {
                    lama.nomor = entri.nomor;
                }
            } else {
                peta.set(k, {
                    r: sel.r,
                    c: sel.c,
                    hurufKunci: sel.huruf,
                    nomor: sel.indeks === 0 ? entri.nomor : null,
                    entriIds: [entri.id]
                });
            }
        }
    }
    return peta;
}

/**
 * State machine murni untuk permainan Teka-Teki Silang (TTS) Isyarat.
 *
 * @param {typeof PAKET_TTS[number]} [paket]
 */
export function buatPermainanTts(paket = PAKET_TTS[0]) {
    const petaSel = bangunPetaSel(paket);
    const petaEntri = new Map(paket.entri.map((e) => [e.id, e]));

    let isi = new Map();
    let selTerkunci = new Set();
    let entriSelesai = new Set();
    let entriSalah = new Set();
    let entriAktifId = paket.entri[0]?.id ?? null;
    let selAktif = paket.entri[0] ? { r: paket.entri[0].baris, c: paket.entri[0].kolom } : null;
    let jumlahKoreksi = 0;
    let jumlahHint = 0;
    const batasHint = 2;
    let pesanTerakhir = "";

    function dapatkanEntriAktif() {
        return entriAktifId ? (petaEntri.get(entriAktifId) ?? null) : null;
    }

    function cariSelKosongPertama(entri) {
        const daftar = selUntukEntri(entri);
        for (const s of daftar) {
            const k = kunciSel(s.r, s.c);
            if (!selTerkunci.has(k) && !isi.get(k)) {
                return { r: s.r, c: s.c };
            }
        }
        for (const s of daftar) {
            if (!selTerkunci.has(kunciSel(s.r, s.c))) {
                return { r: s.r, c: s.c };
            }
        }
        return daftar[0] ? { r: daftar[0].r, c: daftar[0].c } : null;
    }

    function cariSelBerikutnya(entri, dariR, dariC) {
        const daftar = selUntukEntri(entri);
        const indeksSaatIni = daftar.findIndex((s) => s.r === dariR && s.c === dariC);
        for (let i = indeksSaatIni + 1; i < daftar.length; i++) {
            const k = kunciSel(daftar[i].r, daftar[i].c);
            if (!selTerkunci.has(k) && !isi.get(k)) {
                return { r: daftar[i].r, c: daftar[i].c };
            }
        }
        for (let i = indeksSaatIni + 1; i < daftar.length; i++) {
            const k = kunciSel(daftar[i].r, daftar[i].c);
            if (!selTerkunci.has(k)) {
                return { r: daftar[i].r, c: daftar[i].c };
            }
        }
        return selAktif;
    }

    function cariEntriBerikutnyaBelumSelesai(setelahId) {
        const daftar = paket.entri;
        const idx = daftar.findIndex((e) => e.id === setelahId);
        for (let offset = 1; offset <= daftar.length; offset++) {
            const calon = daftar[(idx + offset) % daftar.length];
            if (!entriSelesai.has(calon.id)) {
                return calon;
            }
        }
        return null;
    }

    function periksaEntri(entri) {
        if (entriSelesai.has(entri.id)) {
            return "selesai";
        }
        const daftar = selUntukEntri(entri);
        const terisiSemua = daftar.every((s) => Boolean(isi.get(kunciSel(s.r, s.c))));
        if (!terisiSemua) {
            entriSalah.delete(entri.id);
            return "belum";
        }
        const kataUser = daftar.map((s) => isi.get(kunciSel(s.r, s.c))).join("");
        if (kataUser === entri.jawaban.toUpperCase()) {
            entriSelesai.add(entri.id);
            entriSalah.delete(entri.id);
            for (const s of daftar) {
                selTerkunci.add(kunciSel(s.r, s.c));
            }
            return "benar";
        }
        entriSalah.add(entri.id);
        return "salah";
    }

    function pilihEntri(id) {
        const entri = petaEntri.get(id);
        if (!entri) {
            return false;
        }
        entriAktifId = entri.id;
        selAktif = cariSelKosongPertama(entri);
        pesanTerakhir = "";
        return true;
    }

    function pilihSel(r, c) {
        const info = petaSel.get(kunciSel(r, c));
        if (!info) {
            return false;
        }
        const sudahDiSelIni = selAktif && selAktif.r === r && selAktif.c === c;
        if (sudahDiSelIni && info.entriIds.length > 1) {
            const idx = info.entriIds.indexOf(entriAktifId);
            entriAktifId = info.entriIds[(idx + 1) % info.entriIds.length];
        } else if (!info.entriIds.includes(entriAktifId)) {
            entriAktifId = info.entriIds[0];
        }
        selAktif = { r, c };
        pesanTerakhir = "";
        return true;
    }

    function isiHuruf(hurufMentah) {
        const huruf = String(hurufMentah ?? "")
            .trim()
            .toUpperCase();
        if (!/^[A-Y]$/.test(huruf)) {
            return { berubah: false, status: "tidak-valid", entriBaruSelesai: [] };
        }
        const entriAktif = dapatkanEntriAktif();
        if (!entriAktif || !selAktif) {
            return { berubah: false, status: "selesai-semua", entriBaruSelesai: [] };
        }

        const targetSel = selTerkunci.has(kunciSel(selAktif.r, selAktif.c))
            ? cariSelKosongPertama(entriAktif)
            : selAktif;
        if (!targetSel || selTerkunci.has(kunciSel(targetSel.r, targetSel.c))) {
            return { berubah: false, status: "terkunci", entriBaruSelesai: [] };
        }

        const k = kunciSel(targetSel.r, targetSel.c);
        isi.set(k, huruf);
        selAktif = targetSel;

        const infoSel = petaSel.get(k);
        const entriBaruSelesai = [];
        let adaSalah = false;

        for (const id of infoSel?.entriIds ?? []) {
            const e = petaEntri.get(id);
            if (!e) {
                continue;
            }
            const hasilCek = periksaEntri(e);
            if (hasilCek === "benar") {
                entriBaruSelesai.push(e);
            } else if (hasilCek === "salah") {
                adaSalah = true;
            }
        }

        if (entriSelesai.size === paket.entri.length) {
            pesanTerakhir = "Selamat! Semua soal TTS berhasil diselesaikan.";
            return { berubah: true, status: "selesai-semua", entriBaruSelesai };
        }

        if (entriSelesai.has(entriAktif.id)) {
            const berikut = cariEntriBerikutnyaBelumSelesai(entriAktif.id);
            if (berikut) {
                entriAktifId = berikut.id;
                selAktif = cariSelKosongPertama(berikut);
            }
            pesanTerakhir = `Benar! "${entriAktif.jawaban}" terkunci.`;
            return { berubah: true, status: "benar", entriBaruSelesai };
        }

        if (adaSalah) {
            pesanTerakhir = "Belum tepat, periksa kembali huruf pada kotak yang disorot.";
            return { berubah: true, status: "salah", entriBaruSelesai };
        }

        selAktif = cariSelBerikutnya(entriAktif, targetSel.r, targetSel.c);
        pesanTerakhir = "";
        return { berubah: true, status: "terisi", entriBaruSelesai };
    }

    function hapusKotak() {
        const entriAktif = dapatkanEntriAktif();
        if (!entriAktif || !selAktif) {
            return false;
        }
        const kAktif = kunciSel(selAktif.r, selAktif.c);
        if (!selTerkunci.has(kAktif) && isi.get(kAktif)) {
            isi.delete(kAktif);
            jumlahKoreksi++;
            for (const id of petaSel.get(kAktif)?.entriIds ?? []) {
                entriSalah.delete(id);
            }
            pesanTerakhir = "";
            return true;
        }

        const daftar = selUntukEntri(entriAktif);
        const indeks = daftar.findIndex((s) => s.r === selAktif.r && s.c === selAktif.c);
        for (let i = indeks - 1; i >= 0; i--) {
            const s = daftar[i];
            const k = kunciSel(s.r, s.c);
            if (!selTerkunci.has(k)) {
                selAktif = { r: s.r, c: s.c };
                if (isi.get(k)) {
                    isi.delete(k);
                    jumlahKoreksi++;
                    for (const id of petaSel.get(k)?.entriIds ?? []) {
                        entriSalah.delete(id);
                    }
                    pesanTerakhir = "";
                    return true;
                }
                return false;
            }
        }
        return false;
    }

    function hitungBintang() {
        const beban = jumlahKoreksi + jumlahHint * 2;
        if (beban <= 1) {
            return 3;
        }
        if (beban <= 4) {
            return 2;
        }
        return 1;
    }

    function gunakanHint() {
        if (jumlahHint >= batasHint) {
            pesanTerakhir = "Bantuan pada papan ini sudah habis.";
            return { berubah: false, status: "hint-habis", entriBaruSelesai: [] };
        }
        const entriAktif = dapatkanEntriAktif();
        if (!entriAktif || entriSelesai.size === paket.entri.length) {
            return { berubah: false, status: "selesai-semua", entriBaruSelesai: [] };
        }
        const targetSel =
            selAktif && !selTerkunci.has(kunciSel(selAktif.r, selAktif.c))
                ? selAktif
                : cariSelKosongPertama(entriAktif);
        if (!targetSel || selTerkunci.has(kunciSel(targetSel.r, targetSel.c))) {
            return { berubah: false, status: "terkunci", entriBaruSelesai: [] };
        }
        const infoSel = petaSel.get(kunciSel(targetSel.r, targetSel.c));
        if (!infoSel) {
            return { berubah: false, status: "tidak-valid", entriBaruSelesai: [] };
        }
        jumlahHint++;
        selAktif = { r: targetSel.r, c: targetSel.c };
        return isiHuruf(infoSel.hurufKunci);
    }

    function pindahArah(dr, dc) {
        if (!selAktif) {
            return false;
        }
        let r = selAktif.r + dr;
        let c = selAktif.c + dc;
        while (r >= 0 && r < paket.baris && c >= 0 && c < paket.kolom) {
            const info = petaSel.get(kunciSel(r, c));
            if (info) {
                selAktif = { r, c };
                const arahDiinginkan = dc !== 0 ? "mendatar" : "menurun";
                const cocokArah = info.entriIds.find((id) => petaEntri.get(id)?.arah === arahDiinginkan);
                if (cocokArah) {
                    entriAktifId = cocokArah;
                } else if (!info.entriIds.includes(entriAktifId)) {
                    entriAktifId = info.entriIds[0];
                }
                pesanTerakhir = "";
                return true;
            }
            r += dr;
            c += dc;
        }
        return false;
    }

    function reset() {
        isi = new Map();
        selTerkunci = new Set();
        entriSelesai = new Set();
        entriSalah = new Set();
        entriAktifId = paket.entri[0]?.id ?? null;
        selAktif = paket.entri[0] ? { r: paket.entri[0].baris, c: paket.entri[0].kolom } : null;
        jumlahKoreksi = 0;
        jumlahHint = 0;
        pesanTerakhir = "";
    }

    function dapatkanState() {
        const entriAktif = dapatkanEntriAktif();
        const selEntriAktifSet = new Set(entriAktif ? selUntukEntri(entriAktif).map((s) => kunciSel(s.r, s.c)) : []);
        const grid = [];

        for (let r = 0; r < paket.baris; r++) {
            const barisSel = [];
            for (let c = 0; c < paket.kolom; c++) {
                const k = kunciSel(r, c);
                const info = petaSel.get(k);
                if (!info) {
                    barisSel.push({ r, c, aktif: false });
                    continue;
                }
                const terkunci = selTerkunci.has(k);
                const salah = info.entriIds.some((id) => entriSalah.has(id));
                barisSel.push({
                    r,
                    c,
                    aktif: true,
                    nomor: info.nomor,
                    huruf: isi.get(k) ?? "",
                    terkunci,
                    salah: !terkunci && salah,
                    diEntriAktif: selEntriAktifSet.has(k),
                    fokus: Boolean(selAktif && selAktif.r === r && selAktif.c === c)
                });
            }
            grid.push(barisSel);
        }

        return {
            paket,
            grid,
            entriAktif,
            selAktif: selAktif ? { ...selAktif } : null,
            entriSelesaiIds: [...entriSelesai],
            entriSalahIds: [...entriSalah],
            selesaiSemua: entriSelesai.size === paket.entri.length,
            jumlahSelesai: entriSelesai.size,
            totalEntri: paket.entri.length,
            jumlahKoreksi,
            jumlahHint,
            sisaHint: Math.max(0, batasHint - jumlahHint),
            bintang: entriSelesai.size === paket.entri.length ? hitungBintang() : 0,
            pesan: pesanTerakhir,
            hurufUnik: hurufUnikPaket(paket)
        };
    }

    return {
        pilihEntri,
        pilihSel,
        pindahArah,
        gunakanHint,
        isiHuruf,
        hapusKotak,
        reset,
        dapatkanState
    };
}
