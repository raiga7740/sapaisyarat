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
import { BISINDO_DINAMIS, BISINDO_DUA, BISINDO_SATU, EPSILON, KEYAKINAN, STABILISASI } from "./thresholds.js";

const RIWAYAT_GERAK_MAX = STABILISASI.riwayatGerakMax;
const TAHAN_HURUF_DINAMIS_FRAME = STABILISASI.tahanHurufDinamisMax;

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
    K: {
        kategori: "2 Tangan",
        desc: "Satu telunjuk tegak dan telunjuk tangan lainnya menyentuh bagian tengah batang."
    },
    L: { kategori: "1 Tangan", desc: "Jempol ke samping dan telunjuk ke atas membentuk sudut siku-siku L." },
    M: {
        kategori: "2 Tangan",
        desc: "Telapak terbuka menghadap depan dengan 3 jari tangan lain menempel di depannya."
    },
    N: {
        kategori: "2 Tangan",
        desc: "Telapak terbuka menghadap depan dengan 2 jari tangan lain menempel di depannya."
    },
    O: { kategori: "1 Tangan", desc: "Ujung jempol dan ujung telunjuk bertemu membentuk lingkaran tertutup O." },
    P: { kategori: "2 Tangan", desc: "Satu telunjuk tegak dengan lingkaran/lengkungan kecil di bagian atas." },
    Q: {
        kategori: "2 Tangan",
        desc: "Satu tangan membentuk O dan telunjuk tangan lainnya menyentuh bagian bawah lingkaran."
    },
    R: { kategori: "1 Tangan · Gerakan", desc: "Gerakan menjentikkan jempol dan jari tengah untuk huruf R." },
    S: { kategori: "2 Tangan", desc: "Dua lengkungan tangan ditumpuk atas-bawah membentuk kurva huruf S." },
    T: { kategori: "2 Tangan", desc: "Satu telunjuk tegak disentuh telunjuk horizontal tepat di puncak membentuk T." },
    U: { kategori: "1 Tangan", desc: "Jempol & kelingking ke atas atau telunjuk & tengah rapat sejajar membentuk U." },
    V: { kategori: "1 Tangan", desc: "Jari telunjuk dan jari tengah terbuka merenggang membentuk huruf V." },
    W: { kategori: "2 Tangan", desc: "Dua tangan terbuka berdampingan membentuk huruf W." },
    X: { kategori: "2 Tangan", desc: "Kedua jari telunjuk saling menyilang di tengah membentuk huruf X." },
    Y: {
        kategori: "2 Tangan",
        desc: "Satu tangan membentuk V di atas dan telunjuk tangan lainnya menyangga di pangkal."
    }
};

/**
 * Mengubah "seberapa jauh melewati batas" menjadi skor keyakinan 0..1.
 *
 * Setiap aturan menyumbang satu angka; skor akhir adalah rata-ratanya.
 * Nilai 0 berarti tepat di batas, 1 berarti jauh di dalam batas.
 */
export function skorKeyakinan(nilaiNilai) {
    if (!nilaiNilai || nilaiNilai.length === 0) {
        return 0;
    }
    let total = 0;
    for (const v of nilaiNilai) {
        total += Math.max(0, Math.min(1, v));
    }
    return total / nilaiNilai.length;
}

/**
 * Seberapa longgar sebuah jarak memenuhi batas maksimum.
 * 0 = tepat di batas, 1 = nol (sangat dekat).
 */
function kelonggaranMaks(jarak, batas) {
    if (!(batas > EPSILON.ukuranTelapak)) {
        return 0;
    }
    return 1 - jarak / batas;
}

/**
 * Seberapa jauh sebuah jarak melewati batas minimum.
 * 0 = tepat di batas, 1 = dua kali batas.
 */
function kelonggaranMin(jarak, batas) {
    if (!(batas > EPSILON.ukuranTelapak)) {
        return 0;
    }
    return 1 - batas / Math.max(jarak, EPSILON.ukuranTelapak);
}

/**
 * Memeriksa apakah bentuk tangan benar-benar mengepal, bukan sekadar
 * terdeteksi nol jari karena landmark yang berantakan.
 */
function kepalanMeyakinkan(tangan, aspectRatio = 1) {
    const { lm, ukuranTelapak: palm } = tangan;
    if (!(palm > EPSILON.ukuranTelapak)) {
        return false;
    }
    const ujung = [8, 12, 16, 20].map((i) => jarak2D(lm[i], lm[0], aspectRatio) / palm);
    return Math.max(...ujung) <= KEYAKINAN.kepalanRasioMaks;
}

export function infoHurufBisindo(huruf) {
    return DESKRIPSI_HURUF[huruf];
}

function buatHasilHuruf(huruf, modeDuaTangan = false, keyakinan = 1) {
    const info = infoHurufBisindo(huruf);
    return {
        kode: `bisindo-${huruf.toLowerCase()}`,
        nama: `Huruf ${huruf}`,
        huruf,
        desc: `${info.desc} (${info.kategori})`,
        modeDuaTangan,
        keyakinan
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
    if (lenSq < EPSILON.luasSegmen) {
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
    if (lenA < EPSILON.panjangSegmen || lenB < EPSILON.panjangSegmen) {
        return 0;
    }
    return (ax * bx + ay * by) / (lenA * lenB);
}

function apakahVertikalKeAtas(a, b, aspectRatio = 1) {
    const dx = (b.x - a.x) * aspectRatio;
    const dy = b.y - a.y;
    return dy < 0 && -dy > Math.abs(dx) * BISINDO_SATU.rasioVertikalMin;
}

function apakahHorizontal(a, b, aspectRatio = 1) {
    const dx = (b.x - a.x) * aspectRatio;
    const dy = b.y - a.y;
    return Math.abs(dx) > Math.abs(dy) * BISINDO_SATU.rasioHorizontalMin;
}

function hanyaTelunjuk(jari) {
    return jari.telunjuk && !jari.tengah && !jari.manis && !jari.kelingking;
}

function hanyaTelunjukLurus(tangan, aspectRatio = 1) {
    return (
        hanyaTelunjuk(tangan.jari) &&
        kosinusSudut(tangan.lm[5], tangan.lm[6], tangan.lm[8], aspectRatio) > BISINDO_SATU.cosTelunjukLurusMin &&
        !apakahHurufC(tangan, aspectRatio)
    );
}

function telunjukTegak(tangan, aspectRatio) {
    return hanyaTelunjukLurus(tangan, aspectRatio) && apakahVertikalKeAtas(tangan.lm[5], tangan.lm[8], aspectRatio);
}

function telunjukTengah(jari) {
    return jari.telunjuk && jari.tengah && !jari.manis && !jari.kelingking;
}

export function apakahHurufO(tangan, aspectRatio = 1) {
    const { lm, jari, ukuranTelapak: palm } = tangan;
    if (palm < EPSILON.ukuranTelapak || jari.manis || jari.kelingking) {
        return false;
    }
    const telunjukMelengkung = kosinusSudut(lm[5], lm[6], lm[8], aspectRatio) < BISINDO_SATU.melengkungCosineMax;
    const tengahMelengkung = kosinusSudut(lm[9], lm[10], lm[12], aspectRatio) < BISINDO_SATU.melengkungCosineMax;
    if (!telunjukMelengkung || !tengahMelengkung) {
        return false;
    }
    const jarakUjung = jarak2D(lm[4], lm[8], aspectRatio);
    const jarakTipWrist = jarak2D(lm[8], lm[0], aspectRatio);
    const jarakJempolMcp = jarak2D(lm[4], lm[5], aspectRatio);
    return (
        jarakUjung < palm * BISINDO_SATU.telunjukUjungVsPalmMin &&
        jarakTipWrist > palm * BISINDO_SATU.telunjukTipWristVsPalmMin &&
        jarakJempolMcp > palm * BISINDO_SATU.jempolMcpVsPalmMin
    );
}

export function apakahHurufC(tangan, aspectRatio = 1) {
    const { lm, jari, ukuranTelapak: palm } = tangan;
    if (palm < EPSILON.ukuranTelapak || jari.manis || jari.kelingking) {
        return false;
    }
    const telunjukMelengkung = kosinusSudut(lm[5], lm[6], lm[8], aspectRatio) < BISINDO_SATU.melengkungCosineMax;
    const tengahMelengkung = kosinusSudut(lm[9], lm[10], lm[12], aspectRatio) < BISINDO_SATU.melengkungCosineMax;
    if (!telunjukMelengkung || !tengahMelengkung) {
        return false;
    }
    const jarakUjung = jarak2D(lm[4], lm[8], aspectRatio);
    const jarakTipWrist = jarak2D(lm[8], lm[0], aspectRatio);
    const jarakTipMcp = jarak2D(lm[8], lm[5], aspectRatio);
    const jarakJempolMcp = jarak2D(lm[4], lm[5], aspectRatio);
    return (
        jarakUjung >= palm * BISINDO_SATU.telunjukUjungVsPalmMin &&
        jarakUjung <= palm * BISINDO_SATU.telunjukUjungVsPalmMax &&
        jarakTipWrist > palm * BISINDO_SATU.telunjukTipWristVsPalmMin &&
        jarakTipMcp > palm * BISINDO_SATU.telunjukTipMcpVsPalmMin &&
        jarakJempolMcp > palm * BISINDO_SATU.jempolMcpVsPalmMin
    );
}

function apakahUatauV(tangan, aspectRatio) {
    const { lm, jari } = tangan;
    const posterU =
        jari.jempol &&
        jari.kelingking &&
        !jari.telunjuk &&
        !jari.tengah &&
        !jari.manis &&
        lm[4].y < lm[2].y &&
        lm[20].y < lm[17].y;
    const duaJariAtas = telunjukTengah(jari) && !jari.jempol && apakahVertikalKeAtas(lm[5], lm[8], aspectRatio);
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
        if (sudut < BISINDO_SATU.melengkungCosineMax && apakahVertikalKeAtas(lm[5], lm[8], aspectRatio)) {
            return buatHasilHuruf("L", false);
        }
    }

    if (jari.jempol && jari.kelingking && jari.jumlah === 2 && lm[4].y < lm[2].y && lm[20].y < lm[17].y) {
        return buatHasilHuruf("U", false);
    }

    if (telunjukTengah(jari) && !jari.jempol) {
        const jarakPangkal = jarak2D(lm[5], lm[9], aspectRatio);
        const jarakUjung = jarak2D(lm[8], lm[12], aspectRatio);
        if (jarakPangkal > EPSILON.ukuranTelapak && jarakUjung <= jarakPangkal * BISINDO_SATU.ujarUjungRapatMax) {
            return buatHasilHuruf("U", false);
        }
        return buatHasilHuruf("V", false);
    }

    if (telunjukTegak(tangan, aspectRatio) && !jari.jempol) {
        return buatHasilHuruf("I", false);
    }

    if (palm > EPSILON.ukuranTelapak) {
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
 *
 * Setiap aturan mengembalikan `{ huruf, keyakinan }` atau null. Semua kandidat
 * dikumpulkan, diurutkan berdasarkan keyakinan, lalu hasil terbaik diterima
 * hanya bila skornya melewati KEYAKINAN.duaTanganMin. Pose yang hanya "nyaris
 * cocok" ditolak (null) alih-alih dipaksa menjadi huruf.
 */
export function tebakBisindoDuaTangan(h1, h2, aspectRatio = 1) {
    const palm = Math.max(h1.ukuranTelapak, h2.ukuranTelapak);
    if (palm < EPSILON.ukuranTelapak) {
        return null;
    }

    const kandidat = [];
    const tambah = (huruf, nilai) => kandidat.push({ huruf, keyakinan: skorKeyakinan(nilai) });

    // X: kedua telunjuk lurus saling menyilang di tengah.
    if (hanyaTelunjukLurus(h1, aspectRatio) && hanyaTelunjukLurus(h2, aspectRatio)) {
        const silang = segmenBerpotongan(h1.lm[5], h1.lm[8], h2.lm[5], h2.lm[8]);
        const cosSudut = Math.abs(kosinusDuaVektor(h1.lm[5], h1.lm[8], h2.lm[5], h2.lm[8], aspectRatio));
        if (silang && cosSudut < BISINDO_DUA.xCosMaks) {
            tambah("X", [kelonggaranMaks(cosSudut, BISINDO_DUA.xCosMaks)]);
        }
    }

    // A: kedua telunjuk dan jempol bertemu membentuk segitiga.
    if (
        h1.jari.jempol &&
        h1.jari.telunjuk &&
        !h1.jari.tengah &&
        !h1.jari.manis &&
        !h1.jari.kelingking &&
        h2.jari.jempol &&
        h2.jari.telunjuk &&
        !h2.jari.tengah &&
        !h2.jari.manis &&
        !h2.jari.kelingking
    ) {
        const jarakTelunjuk = jarak2D(h1.lm[8], h2.lm[8], aspectRatio);
        const jarakJempol = jarak2D(h1.lm[4], h2.lm[4], aspectRatio);
        const rataAtas = (h1.lm[8].y + h2.lm[8].y) / 2 < (h1.lm[4].y + h2.lm[4].y) / 2;
        if (
            jarakTelunjuk < palm * BISINDO_DUA.aTelunjukDekat &&
            jarakJempol < palm * BISINDO_DUA.aJempolDekat &&
            rataAtas
        ) {
            tambah("A", [
                kelonggaranMaks(jarakTelunjuk, palm * BISINDO_DUA.aTelunjukDekat),
                kelonggaranMaks(jarakJempol, palm * BISINDO_DUA.aJempolDekat)
            ]);
        }
    }

    // T: telunjuk vertikal dengan telunjuk horizontal tepat di puncak.
    const hurufT = cocokkanPasangan(h1, h2, (vert, horiz) => {
        if (!telunjukTegak(vert, aspectRatio) || !hanyaTelunjukLurus(horiz, aspectRatio)) {
            return null;
        }
        if (!apakahHorizontal(horiz.lm[5], horiz.lm[8], aspectRatio)) {
            return null;
        }
        const jarak = jarakTitikKeSegmen(vert.lm[8], horiz.lm[5], horiz.lm[8], aspectRatio);
        if (jarak >= palm * BISINDO_DUA.tPuncakDekat) {
            return null;
        }
        return [kelonggaranMaks(jarak, palm * BISINDO_DUA.tPuncakDekat)];
    });
    if (hurufT) {
        tambah("T", hurufT);
    }

    // F: telunjuk vertikal disilang dua jari horizontal di bagian atas.
    const hurufF = cocokkanPasangan(h1, h2, (vert, horiz) => {
        if (!telunjukTegak(vert, aspectRatio) || !telunjukTengah(horiz.jari)) {
            return null;
        }
        if (!apakahHorizontal(horiz.lm[5], horiz.lm[8], aspectRatio)) {
            return null;
        }
        const jarakTerbaik = Math.min(
            jarakTitikKeSegmen(vert.lm[8], horiz.lm[5], horiz.lm[8], aspectRatio),
            jarakTitikKeSegmen(vert.lm[6], horiz.lm[5], horiz.lm[8], aspectRatio)
        );
        if (jarakTerbaik >= palm * BISINDO_DUA.fPuncakDekat) {
            return null;
        }
        return [kelonggaranMaks(jarakTerbaik, palm * BISINDO_DUA.fPuncakDekat)];
    });
    if (hurufF) {
        tambah("F", hurufF);
    }

    // K: telunjuk vertikal disentuh ujung jari tangan lain di bagian tengah batang.
    const hurufK = cocokkanPasangan(h1, h2, (vert, sentuh) => {
        if (!telunjukTegak(vert, aspectRatio) || !hanyaTelunjukLurus(sentuh, aspectRatio)) {
            return null;
        }
        const jarakKeBatang = jarakTitikKeSegmen(sentuh.lm[8], vert.lm[5], vert.lm[7], aspectRatio);
        const turun = sentuh.lm[8].y - (vert.lm[8].y + palm * BISINDO_DUA.kTurunMin);
        if (jarakKeBatang >= palm * BISINDO_DUA.kBatangDekat || turun <= 0) {
            return null;
        }
        return [
            kelonggaranMaks(jarakKeBatang, palm * BISINDO_DUA.kBatangDekat),
            Math.min(1, turun / (palm * BISINDO_DUA.kTurunMin))
        ];
    });
    if (hurufK) {
        tambah("K", hurufK);
    }

    // H: dua telunjuk tegak berdampingan dihubungkan jempol horizontal di tengah.
    if (telunjukTegak(h1, aspectRatio) && telunjukTegak(h2, aspectRatio)) {
        const jarakX = Math.abs(h1.lm[8].x - h2.lm[8].x) * aspectRatio;
        if (jarakX > palm * BISINDO_DUA.hJarakXMin && jarakX < palm * BISINDO_DUA.hJarakXMax) {
            const jembatan = cocokkanPasangan(h1, h2, (sumber, target) => {
                if (!apakahHorizontal(sumber.lm[2], sumber.lm[4], aspectRatio)) {
                    return null;
                }
                const jarak = jarakTitikKeSegmen(sumber.lm[4], target.lm[5], target.lm[8], aspectRatio);
                if (jarak >= palm * BISINDO_DUA.hJembatanDekat) {
                    return null;
                }
                return [
                    kelonggaranMaks(jarak, palm * BISINDO_DUA.hJembatanDekat),
                    kelonggaranMin(jarakX, palm * BISINDO_DUA.hJarakXMin)
                ];
            });
            if (jembatan) {
                tambah("H", jembatan);
            }
        }
    }

    // Y: bentuk V di atas dan telunjuk tegak menyangga di pangkal bawah.
    const hurufY = cocokkanPasangan(h1, h2, (atas, bawah) => {
        if (!telunjukTengah(atas.jari) || !telunjukTegak(bawah, aspectRatio)) {
            return null;
        }
        const jarakTerbaik = Math.min(
            jarak2D(bawah.lm[8], atas.lm[0], aspectRatio),
            jarak2D(bawah.lm[8], atas.lm[5], aspectRatio)
        );
        if (jarakTerbaik >= palm * BISINDO_DUA.yPangkalDekat || bawah.lm[0].y <= atas.lm[5].y) {
            return null;
        }
        return [kelonggaranMaks(jarakTerbaik, palm * BISINDO_DUA.yPangkalDekat)];
    });
    if (hurufY) {
        tambah("Y", hurufY);
    }

    // P: telunjuk tegak vertikal dengan lingkaran/lengkungan kecil di bagian atas saja.
    const hurufP = cocokkanPasangan(h1, h2, (vert, atas) => {
        if (!telunjukTegak(vert, aspectRatio)) {
            return null;
        }
        const dxVert = (vert.lm[8].x - vert.lm[5].x) * aspectRatio;
        const dyVert = vert.lm[5].y - vert.lm[8].y;
        if (dyVert <= Math.abs(dxVert) * BISINDO_SATU.rasioPPuncakMin) {
            return null;
        }
        if (atas.jari.telunjuk || atas.jari.tengah || atas.jari.manis || atas.jari.kelingking) {
            return null;
        }
        const jarakPuncak = jarak2D(atas.lm[8], vert.lm[8], aspectRatio);
        const tinggiLingkar = jarak2D(atas.lm[4], atas.lm[8], aspectRatio);
        const diAtas = atas.lm[4].y < vert.lm[5].y - palm * BISINDO_DUA.pTinggiMin;
        if (
            jarakPuncak >= palm * BISINDO_DUA.pPuncakDekat ||
            tinggiLingkar >= palm * BISINDO_DUA.pLingkarTinggiMax ||
            !diAtas
        ) {
            return null;
        }
        return [
            kelonggaranMaks(jarakPuncak, palm * BISINDO_DUA.pPuncakDekat),
            kelonggaranMaks(tinggiLingkar, palm * BISINDO_DUA.pLingkarTinggiMax)
        ];
    });
    if (hurufP) {
        tambah("P", hurufP);
    }

    // Q: lingkaran O disentuh telunjuk tangan lain dari arah bawah/samping.
    const hurufQ = cocokkanPasangan(h1, h2, (lingkar, penunjuk) => {
        if (!apakahHurufO(lingkar, aspectRatio) || !hanyaTelunjukLurus(penunjuk, aspectRatio)) {
            return null;
        }
        // Pembeda P vs Q: pada Q ujung telunjuk berada DI BAWAH lingkaran,
        // sedangkan pada P lingkaran justru menempel di puncak batang tegak.
        if (penunjuk.lm[8].y <= lingkar.lm[8].y) {
            return null;
        }
        const jarakTerbaik = Math.min(
            jarak2D(penunjuk.lm[8], lingkar.lm[4], aspectRatio),
            jarak2D(penunjuk.lm[8], lingkar.lm[8], aspectRatio)
        );
        if (jarakTerbaik >= palm * BISINDO_DUA.qDekat || penunjuk.lm[0].y <= lingkar.lm[8].y) {
            return null;
        }
        return [kelonggaranMaks(jarakTerbaik, palm * BISINDO_DUA.qDekat)];
    });
    if (hurufQ) {
        tambah("Q", hurufQ);
    }

    // B: telunjuk tegak disentuh dua jari (telunjuk & tengah) di atas dan tengah batang,
    // sedangkan jempol tidak menempel di pangkal bawah.
    const hurufB = cocokkanPasangan(h1, h2, (vert, lengkung) => {
        if (!telunjukTegak(vert, aspectRatio) || lengkung.jari.kelingking) {
            return null;
        }
        const jarakAtas = jarak2D(lengkung.lm[8], vert.lm[8], aspectRatio);
        const jarakTengah = jarak2D(lengkung.lm[12], vert.lm[6], aspectRatio);
        const jarakDuaUjung = jarak2D(lengkung.lm[8], lengkung.lm[12], aspectRatio);
        if (
            jarakAtas >= palm * BISINDO_DUA.bAtasDekat ||
            jarakTengah >= palm * BISINDO_DUA.bTengahDekat ||
            jarakDuaUjung <= palm * BISINDO_DUA.bUjungBerjarakMin
        ) {
            return null;
        }
        return [
            kelonggaranMaks(jarakAtas, palm * BISINDO_DUA.bAtasDekat),
            kelonggaranMaks(jarakTengah, palm * BISINDO_DUA.bTengahDekat)
        ];
    });
    if (hurufB) {
        tambah("B", hurufB);
    }

    // D: telunjuk tegak dengan lengkungan C penuh dari puncak sampai pangkal.
    const hurufD = cocokkanPasangan(h1, h2, (vert, lengkung) => {
        if (!telunjukTegak(vert, aspectRatio) || lengkung.jari.manis || lengkung.jari.kelingking) {
            return null;
        }
        const jarakAtas = jarak2D(lengkung.lm[8], vert.lm[8], aspectRatio);
        const jarakJempol = jarak2D(lengkung.lm[4], vert.lm[5], aspectRatio);
        if (jarakAtas >= palm * BISINDO_DUA.dAtasDekat || jarakJempol >= palm * BISINDO_DUA.dJempolDekat) {
            return null;
        }
        return [
            kelonggaranMaks(jarakAtas, palm * BISINDO_DUA.dAtasDekat),
            kelonggaranMaks(jarakJempol, palm * BISINDO_DUA.dJempolDekat)
        ];
    });
    if (hurufD) {
        tambah("D", hurufD);
    }

    // E: bentuk C dimasuki telunjuk horizontal di bagian tengah bukaan C.
    const hurufE = cocokkanPasangan(h1, h2, (cHand, penunjuk) => {
        if (!apakahHurufC(cHand, aspectRatio) || !hanyaTelunjukLurus(penunjuk, aspectRatio)) {
            return null;
        }
        if (!apakahHorizontal(penunjuk.lm[5], penunjuk.lm[8], aspectRatio)) {
            return null;
        }
        const tengahC = titikTengah(cHand.lm[8], cHand.lm[4]);
        const jarak = jarak2D(penunjuk.lm[8], tengahC, aspectRatio);
        if (jarak >= palm * BISINDO_DUA.eTengahDekat) {
            return null;
        }
        return [kelonggaranMaks(jarak, palm * BISINDO_DUA.eTengahDekat)];
    });
    if (hurufE) {
        tambah("E", hurufE);
    }

    // M & N: telapak terbuka ditumpangi 3 jari (M) atau 2 jari (N) di depannya.
    const hurufMN = cocokkanPasangan(h1, h2, (telapak, jariDepan) => {
        const telapakTerbuka =
            telapak.jari.telunjuk && telapak.jari.tengah && telapak.jari.manis && telapak.jari.kelingking;
        if (!telapakTerbuka) {
            return null;
        }
        const pusatA = pusatTelapak(telapak.lm);
        const pusatB = pusatTelapak(jariDepan.lm);
        const jarakPusat = jarak2D(pusatA, pusatB, aspectRatio);
        const jarakUjung = jarak2D(jariDepan.lm[8], pusatA, aspectRatio);
        if (jarakPusat >= palm * BISINDO_DUA.mnPusatDekat && jarakUjung >= palm * BISINDO_DUA.mnUjungDekat) {
            return null;
        }
        const nilai = [
            kelonggaranMaks(Math.min(jarakPusat, palm * BISINDO_DUA.mnPusatDekat), palm * BISINDO_DUA.mnPusatDekat)
        ];
        if (jariDepan.jari.telunjuk && jariDepan.jari.tengah && jariDepan.jari.manis && !jariDepan.jari.kelingking) {
            return { huruf: "M", nilai };
        }
        if (telunjukTengah(jariDepan.jari) && !jariDepan.jari.jempol) {
            return { huruf: "N", nilai };
        }
        return null;
    });
    if (hurufMN) {
        tambah(hurufMN.huruf, hurufMN.nilai);
    }

    // W: dua tangan U/V berdampingan membentuk W.
    if (apakahUatauV(h1, aspectRatio) && apakahUatauV(h2, aspectRatio)) {
        const pusatA = pusatTelapak(h1.lm);
        const pusatB = pusatTelapak(h2.lm);
        const jarakX = Math.abs(pusatA.x - pusatB.x) * aspectRatio;
        const jarakY = Math.abs(pusatA.y - pusatB.y);
        if (jarakX > palm * BISINDO_DUA.wJarakXMin && jarakY < palm * BISINDO_DUA.wJarakYMax) {
            tambah("W", [
                kelonggaranMin(jarakX, palm * BISINDO_DUA.wJarakXMin),
                kelonggaranMaks(jarakY, palm * BISINDO_DUA.wJarakYMax)
            ]);
        }
    }

    // S: dua lengkungan C ditumpuk vertikal.
    if (apakahHurufC(h1, aspectRatio) && apakahHurufC(h2, aspectRatio)) {
        const pusatA = pusatTelapak(h1.lm);
        const pusatB = pusatTelapak(h2.lm);
        const selisihX = Math.abs(pusatA.x - pusatB.x) * aspectRatio;
        const selisihY = Math.abs(pusatA.y - pusatB.y);
        if (
            selisihX < palm * BISINDO_DUA.sSelisihXMax &&
            selisihY > palm * BISINDO_DUA.sSelisihYMin &&
            selisihY < palm * BISINDO_DUA.sSelisihYMax
        ) {
            tambah("S", [
                kelonggaranMaks(selisihX, palm * BISINDO_DUA.sSelisihXMax),
                kelonggaranMin(selisihY, palm * BISINDO_DUA.sSelisihYMin),
                kelonggaranMaks(selisihY, palm * BISINDO_DUA.sSelisihYMax)
            ]);
        }
    }

    // G: dua kepalan tangan ditumpuk vertikal.
    if (
        h1.jari.jumlah === 0 &&
        h2.jari.jumlah === 0 &&
        !apakahHurufC(h1, aspectRatio) &&
        !apakahHurufC(h2, aspectRatio) &&
        !apakahHurufO(h1, aspectRatio) &&
        !apakahHurufO(h2, aspectRatio) &&
        kepalanMeyakinkan(h1, aspectRatio) &&
        kepalanMeyakinkan(h2, aspectRatio)
    ) {
        const pusatA = pusatTelapak(h1.lm);
        const pusatB = pusatTelapak(h2.lm);
        const selisihX = Math.abs(pusatA.x - pusatB.x) * aspectRatio;
        const selisihY = Math.abs(pusatA.y - pusatB.y);
        if (
            selisihX < palm * BISINDO_DUA.gSelisihXMax &&
            selisihY > palm * BISINDO_DUA.gSelisihYMin &&
            selisihY < palm * BISINDO_DUA.gSelisihYMax
        ) {
            tambah("G", [
                kelonggaranMaks(selisihX, palm * BISINDO_DUA.gSelisihXMax),
                kelonggaranMin(selisihY, palm * BISINDO_DUA.gSelisihYMin),
                kelonggaranMaks(selisihY, palm * BISINDO_DUA.gSelisihYMax)
            ]);
        }
    }

    if (kandidat.length === 0) {
        return null;
    }

    kandidat.sort((a, b) => b.keyakinan - a.keyakinan);
    const terbaik = kandidat[0];
    if (terbaik.keyakinan < KEYAKINAN.duaTanganMin) {
        return null;
    }
    return buatHasilHuruf(terbaik.huruf, true, terbaik.keyakinan);
}

/**
 * Mengklasifikasikan huruf dinamis BISINDO (J: ayunan kelingking, R: jentik jari) dari riwayat frame.
 */
export function deteksiBisindoDinamis(riwayatGerak, aspectRatio = 1) {
    if (riwayatGerak.length < STABILISASI.jendelaJentikMin) {
        return null;
    }

    const terbaru = riwayatGerak[riwayatGerak.length - 1];
    const palm = terbaru.ukuranTelapak;
    if (palm < EPSILON.ukuranTelapak) {
        return null;
    }

    // J: kelingking terbuka bergerak turun sambil melengkung menyamping.
    if (terbaru.jari.kelingking && !terbaru.jari.telunjuk && !terbaru.jari.tengah && !terbaru.jari.manis) {
        const awal = riwayatGerak[0];
        if (awal.jari.kelingking) {
            const deltaY = terbaru.lm[20].y - awal.lm[20].y;
            const deltaX = Math.abs(terbaru.lm[20].x - awal.lm[20].x) * aspectRatio;
            if (deltaY > palm * BISINDO_DINAMIS.jDeltaYMin && deltaX > palm * BISINDO_DINAMIS.jDeltaXMin) {
                return buatHasilHuruf("J", false);
            }
        }
    }

    // R: menjentikkan jari (jempol & jari tengah cepat membuka dari jepitan dalam <= 5 frame tanpa membentuk C/jempol ke atas).
    if (
        !terbaru.jari.telunjuk &&
        !terbaru.jari.manis &&
        !terbaru.jari.kelingking &&
        !apakahHurufC(terbaru, aspectRatio) &&
        !(terbaru.jari.jempol && apakahJempolKeAtas(terbaru.lm, aspectRatio))
    ) {
        const jarakSekarang = jarak2D(terbaru.lm[4], terbaru.lm[12], aspectRatio);
        const mulaiCek = Math.max(0, riwayatGerak.length - STABILISASI.jendelaJentikMax);
        let jarakMinimumTerbaru = Infinity;
        for (let i = mulaiCek; i < riwayatGerak.length - 1; i += 1) {
            const frame = riwayatGerak[i];
            const jarak = jarak2D(frame.lm[4], frame.lm[12], aspectRatio);
            if (jarak < jarakMinimumTerbaru) {
                jarakMinimumTerbaru = jarak;
            }
        }
        if (
            jarakMinimumTerbaru < palm * BISINDO_DINAMIS.rJarakMinimumMax &&
            jarakSekarang > palm * BISINDO_DINAMIS.rJarakSekarangMin &&
            jarakSekarang - jarakMinimumTerbaru >= palm * BISINDO_DINAMIS.rLonjakanMin
        ) {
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

            kandidat =
                hasilDinamisTerkunci || tebakBisindoSatuTangan({ ...tanganUtama, jari: jariStabil }, aspectRatio);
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
        const ambang = adalahDinamis ? 1 : hasilAktif ? ambangGanti : ambangAwal;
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
            menstabilkan: true,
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
