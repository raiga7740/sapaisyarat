/**
 * Seluruh ambang numerik untuk geometri tangan, gestur jari, dan klasifikasi BISINDO.
 *
 * Aturan penamaan:
 * - `cos`   : nilai cosinus sudut; makin besar makin lurus/segaris.
 * - `rasio` : pembanding dua jarak; 1.0 berarti sama panjang.
 * - `palm`  : jarak dinormalkan terhadap ukuran telapak (landmark 0 -> 9).
 *
 * Nilai dan komentar di sini menggantikan angka yang sebelumnya tersebar di
 * gesture.js dan bisindo.js. Jangan mengubah nilai tanpa memperbarui unit test
 * di tests/Unit/gesture.test.js dan tests/Unit/bisindo.test.js.
 */

/** Toleransi pembagian nol untuk panjang segmen. */
export const EPSILON = {
    panjangSegmen: 1e-6,
    luasSegmen: 1e-8,
    ukuranTelapak: 1e-4
};

/** Batas jumlah frame untuk jendela stabilisasi dan histeresis. */
export const STABILISASI = {
    riwayatJariMax: 5,
    ambangAwal: 2,
    ambangGanti: 2,
    batasHilang: 4,
    riwayatGerakMax: 12,
    tahanHurufDinamisMax: 14,
    jendelaJentikMax: 6,
    jendelaJentikMin: 4
};

/** Ambang penentuan jari telunjuk..kelingking lurus. */
export const JARI_LURUS = {
    tipWristMin: 1.08,
    tipMcpMin: 1.2,
    pipCosineMin: 0.3
};

/** Ambang penentuan jempol terbuka dan arahnya. */
export const JEMPOL = {
    tipsAgainstIndexTipMin: 1.15,
    tipVsIndexMcpMin: 1.05,
    tipVsInfoMin: 1.05,
    tipVsPalmMin: 0.38,
    pipCosineMin: 0.35,
    keAtasRasioVertikalMin: 1.15
};

/** Pemilihan tangan utama saat dua tangan terdeteksi. */
export const PILIH_TANGAN = {
    selisihUkuranTelapakMin: 0.12
};

/** Ambang bentuk huruf BISINDO satu tangan. */
export const BISINDO_SATU = {
    cosTelunjukLurusMin: 0.62,
    rasioVertikalMin: 1.1,
    rasioHorizontalMin: 1.15,
    rasioPPuncakMin: 1.6,
    melengkungCosineMax: 0.65,
    telunjukUjungVsPalmMin: 0.4,
    telunjukUjungVsPalmMax: 1.45,
    telunjukTipWristVsPalmMin: 1.0,
    telunjukTipMcpVsPalmMin: 0.45,
    jempolMcpVsPalmMin: 0.42,
    ujarUjungRapatMax: 1.35
};

/** Ambang bentuk huruf BISINDO dua tangan (satuan: pembanding ukuran telapak). */
export const BISINDO_DUA = {
    xCosMaks: 0.78,
    aTelunjukDekat: 0.75,
    aJempolDekat: 0.85,
    tPuncakDekat: 0.6,
    fPuncakDekat: 0.75,
    kBatangDekat: 0.6,
    kTurunMin: 0.1,
    hJarakXMin: 0.35,
    hJarakXMax: 2.4,
    hJembatanDekat: 0.75,
    yPangkalDekat: 0.85,
    pPuncakDekat: 0.55,
    pLingkarTinggiMax: 0.65,
    pTinggiMin: 0.08,
    qDekat: 0.75,
    bAtasDekat: 0.5,
    bTengahDekat: 0.5,
    bUjungBerjarakMin: 0.3,
    dAtasDekat: 0.75,
    dJempolDekat: 0.85,
    eTengahDekat: 0.75,
    mnPusatDekat: 1.25,
    mnUjungDekat: 0.95,
    wJarakXMin: 0.55,
    wJarakYMax: 0.9,
    sSelisihXMax: 0.95,
    sSelisihYMin: 0.35,
    sSelisihYMax: 1.65,
    gSelisihXMax: 0.9,
    gSelisihYMin: 0.3,
    gSelisihYMax: 1.6
};

/** Ambang huruf BISINDO dinamis (J dan R). */
export const BISINDO_DINAMIS = {
    jDeltaYMin: 0.25,
    jDeltaXMin: 0.14,
    rJarakMinimumMax: 0.32,
    rJarakSekarangMin: 0.68,
    rLonjakanMin: 0.4
};

/**
 * Gerbang keyakinan klasifikasi.
 *
 * `duaTanganMin`/`satuTanganMin` adalah batas bawah skor 0..1 yang harus dilewati
 * sebuah aturan sebelum hasilnya diterima. Skor mengukur seberapa jauh sebuah
 * aturan melewati batasnya, bukan sekadar lulus/gagal, sehingga pose yang hanya
 * "nyaris cocok" ditolak alih-alih dipaksa menjadi huruf.
 *
 * Naikkan bila muncul false positive di lapangan; turunkan bila huruf asli sering
 * ditolak. Batas atas false positive dan batas bawah recall dijaga oleh
 * tests/Unit/bisindoKalibrasi.test.js, jadi ubah angka di sini lalu jalankan
 * `npm test` untuk melihat dampaknya.
 */
export const KEYAKINAN = {
    duaTanganMin: 0.34,
    satuTanganMin: 0.3,
    /** Kepalan dianggap sah bila ujung jari tidak terentang jauh dari pergelangan. */
    kepalanRasioMaks: 0.95
};

/** Batas performa loop inferensi video. */
export const PERFORMA = {
    /**
     * Interval minimum antar inferensi MediaPipe (33 ms ≈ 30 fps).
     * Memakai 33 ms (bukan 1000/30 = 33.333... ms) agar layar 60/120 Hz tidak
     * meleset 1 frame karena pembulatan float dan turun ke 20-24 fps.
     */
    intervalInferensiMs: 33
};
