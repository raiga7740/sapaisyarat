import {
    AMBANG_STABIL_AWAL,
    AMBANG_STABIL_GANTI,
    HILANG_BATAS_FRAME,
    RIWAYAT_JARI_MAX,
    apakahJempolKeAtas,
    jarak2D,
    kosinusSudut,
    pilihTanganUtama,
    stabilkanJari
} from "./gesture.js";

const RIWAYAT_GERAK_MAX = 12;
const TAHAN_HURUF_DINAMIS_FRAME = 14;

const DESKRIPSI_HURUF = {
    A: { kategori: "2 Tangan", desc: "Kedua telunjuk dan jempol saling bertemu membentuk segitiga huruf A." },
    B: { kategori: "2 Tangan", desc: "Satu telunjuk tegak dan dua jari tangan lainnya melengkung menempel di sisi." },
    C: { kategori: "1 Tangan", desc: "Jari-jari dan jempol melengkung terbuka membentuk huruf C." },
    D: { kategori: "2 Tangan", desc: "Satu telunjuk tegak dipadukan lengkungan tangan lainnya dari atas ke pangkal." },
    E: { kategori: "2 Tangan", desc: "Satu tangan membentuk lengkungan C dan telunjuk lainnya menunjuk di tengah." },
    F: { kategori: "2 Tangan", desc: "Satu telunjuk tegak disilang dua jari horizontal di bagian atas." },
    G: { kategori: "2 Tangan", desc: "Dua kepalan tangan ditumpuk vertikal membentuk huruf G." },
    H: { kategori: "2 Tangan", desc: "Dua telunjuk tegak sejajar dihubungkan jempol secara horizontal di tengah." },
    I: { kategori: "1 Tangan", desc: "Hanya jari telunjuk tegak lurus ke atas (sesuai poster GERKATIN Solo)." },
    J: { kategori: "1 Tangan · Gerakan", desc: "Jari kelingking digerakkan melengkung turun membentuk huruf J." },
    K: { kategori: "2 Tangan", desc: "Satu telunjuk tegak dan telunjuk tangan lainnya menyentuh bagian tengah batang." },
    L: { kategori: "1 Tangan", desc: "Jempol ke samping dan telunjuk ke atas membentuk sudut siku-siku L." },
    M: { kategori: "2 Tangan", desc: "Telapak terbuka menghadap depan dengan 3 jari tangan lain menempel di depannya." },
    N: { kategori: "2 Tangan", desc: "Telapak terbuka menghadap depan dengan 2 jari tangan lain menempel di depannya." },
    O: { kategori: "1 Tangan", desc: "Ujung jempol dan ujung telunjuk bertemu membentuk lingkaran tertutup O." },
    P: { kategori: "2 Tangan", desc: "Satu telunjuk tegak dengan lingkaran/lengkungan kecil di bagian atas." },
    Q: { kategori: "2 Tangan", desc: "Satu tangan membentuk O dan telunjuk tangan lainnya menyentuh bagian bawah lingkaran." },
    R: { kategori: "1 Tangan · Gerakan", desc: "Gerakan menjentikkan jempol dan jari tengah untuk huruf R." },
    S: { kategori: "2 Tangan", desc: "Dua lengkungan tangan ditumpuk atas-bawah membentuk kurva huruf S." },
    T: { kategori: "2 Tangan", desc: "Satu telunjuk tegak disentuh telunjuk horizontal tepat di puncak membentuk T." },
    U: { kategori: "1 Tangan", desc: "Jempol & kelingking ke atas atau telunjuk & tengah rapat sejajar membentuk U." },
    V: { kategori: "1 Tangan", desc: "Jari telunjuk dan jari tengah terbuka merenggang membentuk huruf V." },
    W: { kategori: "2 Tangan", desc: "Dua tangan terbuka berdampingan membentuk huruf W." },
    X: { kategori: "2 Tangan", desc: "Kedua jari telunjuk saling menyilang di tengah membentuk huruf X." },
    Y: { kategori: "2 Tangan", desc: "Satu tangan membentuk V di atas dan telunjuk tangan lainnya menyangga di pangkal." }
};

function buatHasilHuruf(huruf, modeDuaTangan = false) {
    const info = DESKRIPSI_HURUF[huruf];
    return {
        kode: `bisindo-${huruf.toLowerCase()}`,
        nama: `Huruf ${huruf}`,
        huruf,
        desc: `${info.desc} (${info.kategori})`,
        modeDuaTangan
    };
}

export function jarakTitikKeSegmen(p, a, b, aspectRatio = 1) {
    const px = p.x * aspectRatio;
    const py = p.y;
    const ax = a.x * aspectRatio;
    const ay = a.y;
    const bx = b.x * aspectRatio;
    const by = b.y;
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-8) {
        return Math.hypot(px - ax, py - ay);
    }
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
    return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
}

export function segmenBerpotongan(a1, a2, b1, b2) {
    const ccw = (p, q, r) => (r.y - p.y) * (q.x - p.x) > (q.y - p.y) * (r.x - p.x);
    return ccw(a1, b1, b2) !== ccw(a2, b1, b2) && ccw(a1, a2, b1) !== ccw(a1, a2, b2);
}

function pusatTelapak(lm) {
    const indeks = [0, 5, 9, 13, 17];
    let x = 0;
    let y = 0;
    for (const i of indeks) {
        x += lm[i].x;
        y += lm[i].y;
    }
    return { x: x / indeks.length, y: y / indeks.length };
}

function titikTengah(a, b) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function kosinusDuaVektor(a1, a2, b1, b2, aspectRatio = 1) {
    const ax = (a2.x - a1.x) * aspectRatio;
    const ay = a2.y - a1.y;
    const bx = (b2.x - b1.x) * aspectRatio;
    const by = b2.y - b1.y;
    const lenA = Math.hypot(ax, ay);
    const lenB = Math.hypot(bx, by);
    if (lenA < 1e-6 || lenB < 1e-6) {
        return 0;
    }
    return (ax * bx + ay * by) / (lenA * lenB);
}

function apakahVertikalKeAtas(a, b, aspectRatio = 1) {
    const dx = (b.x - a.x) * aspectRatio;
    const dy = b.y - a.y;
    return dy < 0 && -dy > Math.abs(dx) * 1.1;
}

function apakahHorizontal(a, b, aspectRatio = 1) {
    const dx = (b.x - a.x) * aspectRatio;
    const dy = b.y - a.y;
    return Math.abs(dx) > Math.abs(dy) * 1.15;
}

function hanyaTelunjuk(jari) {
    return jari.telunjuk && !jari.tengah && !jari.manis && !jari.kelingking;
}

function hanyaTelunjukLurus(tangan, aspectRatio = 1) {
    return hanyaTelunjuk(tangan.jari) &&
        kosinusSudut(tangan.lm[5], tangan.lm[6], tangan.lm[8], aspectRatio) > 0.62 &&
        !apakahHurufC(tangan, aspectRatio);
}

function telunjukTegak(tangan, aspectRatio) {
    return hanyaTelunjukLurus(tangan, aspectRatio) && apakahVertikalKeAtas(tangan.lm[5], tangan.lm[8], aspectRatio);
}

function telunjukTengah(jari) {
    return jari.telunjuk && jari.tengah && !jari.manis && !jari.kelingking;
}

export function apakahHurufO(tangan, aspectRatio = 1) {
    const { lm, jari, ukuranTelapak: palm } = tangan;
    if (palm < 1e-4 || jari.manis || jari.kelingking) {
        return false;
    }
    const telunjukMelengkung = kosinusSudut(lm[5], lm[6], lm[8], aspectRatio) < 0.65;
    const tengahMelengkung = kosinusSudut(lm[9], lm[10], lm[12], aspectRatio) < 0.65;
    if (!telunjukMelengkung || !tengahMelengkung) {
        return false;
    }
    const jarakUjung = jarak2D(lm[4], lm[8], aspectRatio);
    const jarakTipWrist = jarak2D(lm[8], lm[0], aspectRatio);
    const jarakJempolMcp = jarak2D(lm[4], lm[5], aspectRatio);
    return jarakUjung < palm * 0.4 &&
        jarakTipWrist > palm * 1.0 &&
        jarakJempolMcp > palm * 0.42;
}

export function apakahHurufC(tangan, aspectRatio = 1) {
    const { lm, jari, ukuranTelapak: palm } = tangan;
    if (palm < 1e-4 || jari.manis || jari.kelingking) {
        return false;
    }
    const telunjukMelengkung = kosinusSudut(lm[5], lm[6], lm[8], aspectRatio) < 0.65;
    const tengahMelengkung = kosinusSudut(lm[9], lm[10], lm[12], aspectRatio) < 0.65;
    if (!telunjukMelengkung || !tengahMelengkung) {
        return false;
    }
    const jarakUjung = jarak2D(lm[4], lm[8], aspectRatio);
    const jarakTipWrist = jarak2D(lm[8], lm[0], aspectRatio);
    const jarakTipMcp = jarak2D(lm[8], lm[5], aspectRatio);
    const jarakJempolMcp = jarak2D(lm[4], lm[5], aspectRatio);
    return jarakUjung >= palm * 0.4 &&
        jarakUjung <= palm * 1.45 &&
        jarakTipWrist > palm * 1.0 &&
        jarakTipMcp > palm * 0.45 &&
        jarakJempolMcp > palm * 0.42;
}

function apakahUatauV(tangan, aspectRatio) {
    const { lm, jari } = tangan;
    const posterU = jari.jempol && jari.kelingking && !jari.telunjuk && !jari.tengah && !jari.manis &&
        lm[4].y < lm[2].y && lm[20].y < lm[17].y;
    const duaJariAtas = telunjukTengah(jari) && !jari.jempol &&
        apakahVertikalKeAtas(lm[5], lm[8], aspectRatio);
    return posterU || duaJariAtas;
}

/**
 * Mengklasifikasikan huruf BISINDO 1 tangan statis (C, I, L, O, U, V).
 */
export function tebakBisindoSatuTangan(tangan, aspectRatio = 1) {
    const { lm, jari, ukuranTelapak: palm } = tangan;

    if (apakahHurufO(tangan, aspectRatio)) {
        return buatHasilHuruf("O", false);
    }
    if (apakahHurufC(tangan, aspectRatio)) {
        return buatHasilHuruf("C", false);
    }

    if (jari.jempol && jari.telunjuk && !jari.tengah && !jari.manis && !jari.kelingking) {
        const sudut = Math.abs(kosinusDuaVektor(lm[5], lm[8], lm[2], lm[4], aspectRatio));
        if (sudut < 0.65 && apakahVertikalKeAtas(lm[5], lm[8], aspectRatio)) {
            return buatHasilHuruf("L", false);
        }
    }

    if (jari.jempol && jari.kelingking && jari.jumlah === 2 &&
        lm[4].y < lm[2].y && lm[20].y < lm[17].y) {
        return buatHasilHuruf("U", false);
    }

    if (telunjukTengah(jari) && !jari.jempol) {
        const jarakPangkal = jarak2D(lm[5], lm[9], aspectRatio);
        const jarakUjung = jarak2D(lm[8], lm[12], aspectRatio);
        if (jarakPangkal > 1e-4 && jarakUjung <= jarakPangkal * 1.35) {
            return buatHasilHuruf("U", false);
        }
        return buatHasilHuruf("V", false);
    }

    if (telunjukTegak(tangan, aspectRatio) && !jari.jempol) {
        return buatHasilHuruf("I", false);
    }

    if (palm > 1e-4) {
        return {
            kode: `jari-${jari.jumlah}`,
            nama: `${jari.jumlah} Jari Terbuka`,
            huruf: null,
            desc: "Bentuk salah satu huruf BISINDO (1 atau 2 tangan) sesuai daftar panduan.",
            modeDuaTangan: false
        };
    }

    return null;
}

function cocokkanPasangan(h1, h2, pemeriksa) {
    return pemeriksa(h1, h2) || pemeriksa(h2, h1);
}

/**
 * Mengklasifikasikan huruf BISINDO 2 tangan statis sesuai poster GERKATIN Solo.
 */
export function tebakBisindoDuaTangan(h1, h2, aspectRatio = 1) {
    const palm = Math.max(h1.ukuranTelapak, h2.ukuranTelapak);
    if (palm < 1e-4) {
        return null;
    }

    // X: kedua telunjuk lurus saling menyilang di tengah.
    if (hanyaTelunjukLurus(h1, aspectRatio) && hanyaTelunjukLurus(h2, aspectRatio)) {
        const silang = segmenBerpotongan(h1.lm[5], h1.lm[8], h2.lm[5], h2.lm[8]);
        const cosSudut = Math.abs(kosinusDuaVektor(h1.lm[5], h1.lm[8], h2.lm[5], h2.lm[8], aspectRatio));
        if (silang && cosSudut < 0.78) {
            return buatHasilHuruf("X", true);
        }
    }

    // A: kedua telunjuk dan jempol bertemu membentuk segitiga.
    if (h1.jari.jempol && h1.jari.telunjuk && !h1.jari.tengah && !h1.jari.manis && !h1.jari.kelingking &&
        h2.jari.jempol && h2.jari.telunjuk && !h2.jari.tengah && !h2.jari.manis && !h2.jari.kelingking) {
        const dekatTelunjuk = jarak2D(h1.lm[8], h2.lm[8], aspectRatio) < palm * 0.75;
        const dekatJempol = jarak2D(h1.lm[4], h2.lm[4], aspectRatio) < palm * 0.85;
        const rataAtas = (h1.lm[8].y + h2.lm[8].y) / 2 < (h1.lm[4].y + h2.lm[4].y) / 2;
        if (dekatTelunjuk && dekatJempol && rataAtas) {
            return buatHasilHuruf("A", true);
        }
    }

    // T: telunjuk vertikal dengan telunjuk horizontal tepat di puncak.
    const hurufT = cocokkanPasangan(h1, h2, (vert, horiz) => {
        if (!telunjukTegak(vert, aspectRatio) || !hanyaTelunjukLurus(horiz, aspectRatio)) {
            return false;
        }
        if (!apakahHorizontal(horiz.lm[5], horiz.lm[8], aspectRatio)) {
            return false;
        }
        return jarakTitikKeSegmen(vert.lm[8], horiz.lm[5], horiz.lm[8], aspectRatio) < palm * 0.6;
    });
    if (hurufT) {
        return buatHasilHuruf("T", true);
    }

    // F: telunjuk vertikal disilang dua jari horizontal di bagian atas.
    const hurufF = cocokkanPasangan(h1, h2, (vert, horiz) => {
        if (!telunjukTegak(vert, aspectRatio) || !telunjukTengah(horiz.jari)) {
            return false;
        }
        if (!apakahHorizontal(horiz.lm[5], horiz.lm[8], aspectRatio)) {
            return false;
        }
        return jarakTitikKeSegmen(vert.lm[8], horiz.lm[5], horiz.lm[8], aspectRatio) < palm * 0.75 ||
            jarakTitikKeSegmen(vert.lm[6], horiz.lm[5], horiz.lm[8], aspectRatio) < palm * 0.75;
    });
    if (hurufF) {
        return buatHasilHuruf("F", true);
    }

    // K: telunjuk vertikal disentuh ujung jari tangan lain di bagian tengah batang.
    const hurufK = cocokkanPasangan(h1, h2, (vert, sentuh) => {
        if (!telunjukTegak(vert, aspectRatio) || !hanyaTelunjukLurus(sentuh, aspectRatio)) {
            return false;
        }
        const jarakKeBatang = jarakTitikKeSegmen(sentuh.lm[8], vert.lm[5], vert.lm[7], aspectRatio);
        return jarakKeBatang < palm * 0.6 && sentuh.lm[8].y > vert.lm[8].y + palm * 0.1;
    });
    if (hurufK) {
        return buatHasilHuruf("K", true);
    }

    // H: dua telunjuk tegak berdampingan dihubungkan jempol horizontal di tengah.
    if (telunjukTegak(h1, aspectRatio) && telunjukTegak(h2, aspectRatio)) {
        const jarakX = Math.abs(h1.lm[8].x - h2.lm[8].x) * aspectRatio;
        if (jarakX > palm * 0.35 && jarakX < palm * 2.4) {
            const adaJembatan = cocokkanPasangan(h1, h2, (sumber, target) => {
                if (!apakahHorizontal(sumber.lm[2], sumber.lm[4], aspectRatio)) {
                    return false;
                }
                return jarakTitikKeSegmen(sumber.lm[4], target.lm[5], target.lm[8], aspectRatio) < palm * 0.75;
            });
            if (adaJembatan) {
                return buatHasilHuruf("H", true);
            }
        }
    }

    // Y: bentuk V di atas dan telunjuk tegak menyangga di pangkal bawah.
    const hurufY = cocokkanPasangan(h1, h2, (atas, bawah) => {
        if (!telunjukTengah(atas.jari) || !telunjukTegak(bawah, aspectRatio)) {
            return false;
        }
        const dekatPangkal = jarak2D(bawah.lm[8], atas.lm[0], aspectRatio) < palm * 0.85 ||
            jarak2D(bawah.lm[8], atas.lm[5], aspectRatio) < palm * 0.85;
        return dekatPangkal && bawah.lm[0].y > atas.lm[5].y;
    });
    if (hurufY) {
        return buatHasilHuruf("Y", true);
    }

    // P: telunjuk tegak vertikal dengan lingkaran/lengkungan kecil di bagian atas saja.
    const hurufP = cocokkanPasangan(h1, h2, (vert, atas) => {
        if (!telunjukTegak(vert, aspectRatio)) {
            return false;
        }
        const dxVert = (vert.lm[8].x - vert.lm[5].x) * aspectRatio;
        const dyVert = vert.lm[5].y - vert.lm[8].y;
        if (dyVert <= Math.abs(dxVert) * 1.6) {
            return false;
        }
        if (atas.jari.telunjuk || atas.jari.tengah || atas.jari.manis || atas.jari.kelingking) {
            return false;
        }
        const dekatPuncak = jarak2D(atas.lm[8], vert.lm[8], aspectRatio) < palm * 0.55;
        const tinggiLingkar = jarak2D(atas.lm[4], atas.lm[8], aspectRatio);
        return dekatPuncak &&
            tinggiLingkar < palm * 0.65 &&
            atas.lm[4].y < vert.lm[5].y - palm * 0.08;
    });
    if (hurufP) {
        return buatHasilHuruf("P", true);
    }

    // Q: lingkaran O disentuh telunjuk tangan lain dari arah bawah/samping.
    const hurufQ = cocokkanPasangan(h1, h2, (lingkar, penunjuk) => {
        if (!apakahHurufO(lingkar, aspectRatio) || !hanyaTelunjukLurus(penunjuk, aspectRatio)) {
            return false;
        }
        const dekatO = jarak2D(penunjuk.lm[8], lingkar.lm[4], aspectRatio) < palm * 0.75 ||
            jarak2D(penunjuk.lm[8], lingkar.lm[8], aspectRatio) < palm * 0.75;
        return dekatO && penunjuk.lm[0].y > lingkar.lm[8].y;
    });
    if (hurufQ) {
        return buatHasilHuruf("Q", true);
    }

    // B: telunjuk tegak disentuh dua jari (telunjuk & tengah) di atas dan tengah batang, sedangkan jempol tidak menempel di pangkal bawah.
    const hurufB = cocokkanPasangan(h1, h2, (vert, lengkung) => {
        if (!telunjukTegak(vert, aspectRatio) || lengkung.jari.kelingking) {
            return false;
        }
        const dekatAtas = jarak2D(lengkung.lm[8], vert.lm[8], aspectRatio) < palm * 0.5;
        const dekatTengah = jarak2D(lengkung.lm[12], vert.lm[6], aspectRatio) < palm * 0.5;
        const jarakDuaUjung = jarak2D(lengkung.lm[8], lengkung.lm[12], aspectRatio);
        return dekatAtas && dekatTengah && jarakDuaUjung > palm * 0.3;
    });
    if (hurufB) {
        return buatHasilHuruf("B", true);
    }

    // D: telunjuk tegak dengan lengkungan C penuh dari puncak sampai pangkal.
    const hurufD = cocokkanPasangan(h1, h2, (vert, lengkung) => {
        if (!telunjukTegak(vert, aspectRatio) || lengkung.jari.manis || lengkung.jari.kelingking) {
            return false;
        }
        return jarak2D(lengkung.lm[8], vert.lm[8], aspectRatio) < palm * 0.75 &&
            jarak2D(lengkung.lm[4], vert.lm[5], aspectRatio) < palm * 0.85;
    });
    if (hurufD) {
        return buatHasilHuruf("D", true);
    }

    // E: bentuk C dimasuki telunjuk horizontal di bagian tengah bukaan C.
    const hurufE = cocokkanPasangan(h1, h2, (cHand, penunjuk) => {
        if (!apakahHurufC(cHand, aspectRatio) || !hanyaTelunjukLurus(penunjuk, aspectRatio)) {
            return false;
        }
        if (!apakahHorizontal(penunjuk.lm[5], penunjuk.lm[8], aspectRatio)) {
            return false;
        }
        const tengahC = titikTengah(cHand.lm[8], cHand.lm[4]);
        return jarak2D(penunjuk.lm[8], tengahC, aspectRatio) < palm * 0.75;
    });
    if (hurufE) {
        return buatHasilHuruf("E", true);
    }

    // M & N: telapak terbuka ditumpangi 3 jari (M) atau 2 jari (N) di depannya.
    const hurufMN = cocokkanPasangan(h1, h2, (telapak, jariDepan) => {
        const telapakTerbuka = telapak.jari.telunjuk && telapak.jari.tengah &&
            telapak.jari.manis && telapak.jari.kelingking;
        if (!telapakTerbuka) {
            return null;
        }
        const pusatA = pusatTelapak(telapak.lm);
        const pusatB = pusatTelapak(jariDepan.lm);
        const menempel = jarak2D(pusatA, pusatB, aspectRatio) < palm * 1.25 ||
            jarak2D(jariDepan.lm[8], pusatA, aspectRatio) < palm * 0.95;
        if (!menempel) {
            return null;
        }
        if (jariDepan.jari.telunjuk && jariDepan.jari.tengah && jariDepan.jari.manis && !jariDepan.jari.kelingking) {
            return "M";
        }
        if (telunjukTengah(jariDepan.jari) && !jariDepan.jari.jempol) {
            return "N";
        }
        return null;
    });
    if (hurufMN) {
        return buatHasilHuruf(hurufMN, true);
    }

    // W: dua tangan U/V berdampingan membentuk W.
    if (apakahUatauV(h1, aspectRatio) && apakahUatauV(h2, aspectRatio)) {
        const pusatA = pusatTelapak(h1.lm);
        const pusatB = pusatTelapak(h2.lm);
        const jarakX = Math.abs(pusatA.x - pusatB.x) * aspectRatio;
        const jarakY = Math.abs(pusatA.y - pusatB.y);
        if (jarakX > palm * 0.55 && jarakY < palm * 0.9) {
            return buatHasilHuruf("W", true);
        }
    }

    // S: dua lengkungan C ditumpuk vertikal.
    if (apakahHurufC(h1, aspectRatio) && apakahHurufC(h2, aspectRatio)) {
        const pusatA = pusatTelapak(h1.lm);
        const pusatB = pusatTelapak(h2.lm);
        const selisihX = Math.abs(pusatA.x - pusatB.x) * aspectRatio;
        const selisihY = Math.abs(pusatA.y - pusatB.y);
        if (selisihX < palm * 0.95 && selisihY > palm * 0.35 && selisihY < palm * 1.65) {
            return buatHasilHuruf("S", true);
        }
    }

    // G: dua kepalan tangan ditumpuk vertikal.
    if (h1.jari.jumlah === 0 && h2.jari.jumlah === 0 &&
        !apakahHurufC(h1, aspectRatio) && !apakahHurufC(h2, aspectRatio) &&
        !apakahHurufO(h1, aspectRatio) && !apakahHurufO(h2, aspectRatio)) {
        const pusatA = pusatTelapak(h1.lm);
        const pusatB = pusatTelapak(h2.lm);
        const selisihX = Math.abs(pusatA.x - pusatB.x) * aspectRatio;
        const selisihY = Math.abs(pusatA.y - pusatB.y);
        if (selisihX < palm * 0.9 && selisihY > palm * 0.3 && selisihY < palm * 1.6) {
            return buatHasilHuruf("G", true);
        }
    }

    return null;
}

/**
 * Mengklasifikasikan huruf dinamis BISINDO (J: ayunan kelingking, R: jentik jari) dari riwayat frame.
 */
export function deteksiBisindoDinamis(riwayatGerak, aspectRatio = 1) {
    if (riwayatGerak.length < 4) {
        return null;
    }

    const terbaru = riwayatGerak[riwayatGerak.length - 1];
    const palm = terbaru.ukuranTelapak;
    if (palm < 1e-4) {
        return null;
    }

    // J: kelingking terbuka bergerak turun sambil melengkung menyamping.
    if (terbaru.jari.kelingking && !terbaru.jari.telunjuk && !terbaru.jari.tengah && !terbaru.jari.manis) {
        const awal = riwayatGerak[0];
        if (awal.jari.kelingking) {
            const deltaY = terbaru.lm[20].y - awal.lm[20].y;
            const deltaX = Math.abs(terbaru.lm[20].x - awal.lm[20].x) * aspectRatio;
            if (deltaY > palm * 0.25 && deltaX > palm * 0.14) {
                return buatHasilHuruf("J", false);
            }
        }
    }

    // R: menjentikkan jari (jempol & jari tengah cepat membuka dari jepitan dalam <= 5 frame tanpa membentuk C/jempol ke atas).
    if (!terbaru.jari.telunjuk && !terbaru.jari.manis && !terbaru.jari.kelingking &&
        !apakahHurufC(terbaru, aspectRatio) &&
        !(terbaru.jari.jempol && apakahJempolKeAtas(terbaru.lm, aspectRatio))) {
        const jarakSekarang = jarak2D(terbaru.lm[4], terbaru.lm[12], aspectRatio);
        const mulaiCek = Math.max(0, riwayatGerak.length - 6);
        let jarakMinimumTerbaru = Infinity;
        for (let i = mulaiCek; i < riwayatGerak.length - 1; i += 1) {
            const frame = riwayatGerak[i];
            const jarak = jarak2D(frame.lm[4], frame.lm[12], aspectRatio);
            if (jarak < jarakMinimumTerbaru) {
                jarakMinimumTerbaru = jarak;
            }
        }
        if (jarakMinimumTerbaru < palm * 0.32 && jarakSekarang > palm * 0.68 &&
            (jarakSekarang - jarakMinimumTerbaru) >= palm * 0.4) {
            return buatHasilHuruf("R", false);
        }
    }

    return null;
}

/**
 * Membuat pelacak khusus mode Alfabet BISINDO yang mendukung huruf 1-tangan, 2-tangan, dan dinamis.
 */
export function buatPelacakBisindo({
    riwayatMax = RIWAYAT_JARI_MAX,
    riwayatGerakMax = RIWAYAT_GERAK_MAX,
    ambangAwal = AMBANG_STABIL_AWAL,
    ambangGanti = AMBANG_STABIL_GANTI,
    batasHilang = HILANG_BATAS_FRAME,
    tahanDinamisMax = TAHAN_HURUF_DINAMIS_FRAME
} = {}) {
    let riwayatJari = [];
    let riwayatGerak = [];
    let kandidatKode = null;
    let jumlahKandidatBeruntun = 0;
    let hasilAktif = null;
    let frameTanpaTangan = 0;
    let sisiTanganUtama = null;
    let sisaTahanDinamis = 0;
    let hasilDinamisTerkunci = null;

    function reset() {
        riwayatJari = [];
        riwayatGerak = [];
        kandidatKode = null;
        jumlahKandidatBeruntun = 0;
        hasilAktif = null;
        frameTanpaTangan = 0;
        sisiTanganUtama = null;
        sisaTahanDinamis = 0;
        hasilDinamisTerkunci = null;
    }

    function perbarui(analisisTangan, aspectRatio = 1) {
        frameTanpaTangan = 0;
        const tanganUtama = pilihTanganUtama(analisisTangan, sisiTanganUtama);

        if (tanganUtama.sisi && sisiTanganUtama && tanganUtama.sisi !== sisiTanganUtama) {
            riwayatJari = [];
            riwayatGerak = [];
            kandidatKode = null;
            jumlahKandidatBeruntun = 0;
        }
        sisiTanganUtama = tanganUtama.sisi ?? null;

        riwayatJari.push(tanganUtama.jari);
        if (riwayatJari.length > riwayatMax) {
            riwayatJari.shift();
        }
        const jariStabil = stabilkanJari(riwayatJari);

        riwayatGerak.push({
            lm: tanganUtama.lm,
            jari: tanganUtama.jari,
            ukuranTelapak: tanganUtama.ukuranTelapak
        });
        if (riwayatGerak.length > riwayatGerakMax) {
            riwayatGerak.shift();
        }

        // Prioritaskan huruf 2 tangan jika dua tangan terdeteksi membentuk pola huruf.
        let kandidat = null;
        if (analisisTangan.length >= 2) {
            kandidat = tebakBisindoDuaTangan(analisisTangan[0], analisisTangan[1], aspectRatio);
        }

        if (!kandidat) {
            const dinamis = deteksiBisindoDinamis(riwayatGerak, aspectRatio);
            if (dinamis) {
                hasilDinamisTerkunci = dinamis;
                sisaTahanDinamis = tahanDinamisMax;
                riwayatGerak = [];
            } else if (sisaTahanDinamis > 0 && hasilDinamisTerkunci) {
                sisaTahanDinamis -= 1;
            } else {
                hasilDinamisTerkunci = null;
            }

            kandidat = hasilDinamisTerkunci || tebakBisindoSatuTangan(
                { ...tanganUtama, jari: jariStabil },
                aspectRatio
            );
        } else {
            sisaTahanDinamis = 0;
            hasilDinamisTerkunci = null;
        }

        if (!kandidat) {
            return { berubah: false, tanganUtama, isyarat: hasilAktif };
        }

        if (kandidat.kode === kandidatKode) {
            jumlahKandidatBeruntun += 1;
        } else {
            kandidatKode = kandidat.kode;
            jumlahKandidatBeruntun = 1;
        }

        const adalahDinamis = Boolean(hasilDinamisTerkunci && kandidat.kode === hasilDinamisTerkunci.kode);
        const ambang = adalahDinamis ? 1 : (hasilAktif ? ambangGanti : ambangAwal);
        if (jumlahKandidatBeruntun >= ambang || (hasilAktif && hasilAktif.kode === kandidat.kode)) {
            hasilAktif = {
                ...kandidat,
                jari: jariStabil
            };
            return {
                berubah: true,
                tanganUtama,
                isyarat: hasilAktif
            };
        }

        return {
            berubah: false,
            tanganUtama,
            isyarat: hasilAktif
        };
    }

    function tanganiKosong() {
        frameTanpaTangan += 1;
        if (frameTanpaTangan < batasHilang && hasilAktif) {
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
