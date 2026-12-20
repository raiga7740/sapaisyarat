import {
    buatPelacakStabil,
    formatLabelTangan,
    hitungJari,
    jarak2D,
    pilihTanganUtama,
    tebakIsyarat,
    terjemahkanSisiTangan
} from "./gesture.js";
import { buatPelacakBisindo } from "./bisindo.js";
import { buatKendaliKamera, streamSudahMati } from "./kamera.js";
import { ambilElemenLab, buatUiLab } from "./ui.js";
import { bersihkanCanvas, gambarTangan, rasioTampilan, sinkronkanUkuranCanvas } from "./renderer.js";
import { buatPenjadwalFrame, muatHandLandmarker } from "./mediapipe.js";
import { bacaPreferensiDariMeta } from "./preferensi.js";
import { buatPencatatLatihan } from "./statistik.js";
import { buatKuis } from "./kuis.js";

const elemen = ambilElemenLab();
const { video, canvas, btnKamera, cekNomor, btnSuara, modeBasicBtn, modeBisindoBtn } = elemen;
const quizPanel = globalThis.document?.getElementById?.("quizPanel");
const quizTarget = globalThis.document?.getElementById?.("quizTarget");
const quizScore = globalThis.document?.getElementById?.("quizScore");
const quizCombo = globalThis.document?.getElementById?.("quizCombo");
const quizFeedback = globalThis.document?.getElementById?.("quizFeedback");
const startQuizBtn = globalThis.document?.getElementById?.("startQuizBtn");
const nextQuizBtn = globalThis.document?.getElementById?.("nextQuizBtn");
const quizAutoNext = globalThis.document?.getElementById?.("quizAutoNext");
const autoSpeakToggle = globalThis.document?.getElementById?.("autoSpeakToggle");
const sentenceText = globalThis.document?.getElementById?.("sentenceText");
const sentenceStatus = globalThis.document?.getElementById?.("sentenceStatus");
const addSentenceBtn = globalThis.document?.getElementById?.("addSentenceBtn");
const spaceSentenceBtn = globalThis.document?.getElementById?.("spaceSentenceBtn");
const backspaceSentenceBtn = globalThis.document?.getElementById?.("backspaceSentenceBtn");
const clearSentenceBtn = globalThis.document?.getElementById?.("clearSentenceBtn");
const speakSentenceBtn = globalThis.document?.getElementById?.("speakSentenceBtn");
const JEDA_AUTO_LANJUT_MS = 1500;
let timerAutoLanjut = null;
let timerFlashKuis = null;
let simbolKuisTerakhir = null;
let simbolBicaraTerakhir = null;
const ctx = canvas?.getContext("2d") ?? null;
const ui = buatUiLab(elemen);

const metaPreferensi = globalThis.document?.querySelector?.('meta[name="user-preferences"]');
const preferensi = bacaPreferensiDariMeta(metaPreferensi?.getAttribute("content") ?? "");
const metaStatistikCsrf = globalThis.document?.querySelector?.('meta[name="csrf-token"]');
const metaStatistikEndpoint = globalThis.document?.querySelector?.('meta[name="practice-events-endpoint"]');

const pencatatLatihan =
    metaStatistikCsrf && metaStatistikEndpoint
        ? buatPencatatLatihan({
              batasBatch: 10,
              kirim: async (events, { keepalive = false } = {}) => {
                  const response = await fetch(metaStatistikEndpoint.getAttribute("content"), {
                      method: "POST",
                      keepalive,
                      headers: {
                          "Content-Type": "application/json",
                          Accept: "application/json",
                          "X-CSRF-TOKEN": metaStatistikCsrf.getAttribute("content")
                      },
                      body: JSON.stringify({ events })
                  });
                  if (!response.ok) {
                      throw new Error(`Gagal menyimpan statistik: HTTP ${response.status}`);
                  }
              }
          })
        : null;

let HandLandmarker = null;

const speechDidukung = typeof window !== "undefined" && "speechSynthesis" in window;

let handLandmarker = null;
let drawingUtils = null;
let lastTime = -1;
let lastDetectTimestamp = -1;
let isLoadingAI = false;
let modeDeteksi = preferensi.mode;
const kuis = buatKuis({ mode: modeDeteksi });
const pelacakStabil = buatPelacakStabil();
const pelacakBisindo = buatPelacakBisindo();

let hasilBisaDibacakan = false;
let suaraIndonesia = null;
let suaraDicek = false;

const kendaliKamera = buatKendaliKamera({
    video,
    mediaDevices: globalThis.navigator?.mediaDevices,
    onStatus: ({ pesan, tipe }) => ui.aturStatus(pesan, tipe),
    onStreamAktif: () => {
        ui.tampilkanPlaceholder(false);
        ui.aturTombolKamera("Matikan Kamera", "btn btn-danger");
        ui.aturStatus("Kamera aktif", "active");
        mulaiDeteksiSetelahSiap();
    },
    onTerputus: ({ statusMessage, statusType }) => {
        matikanKamera({
            statusMessage,
            statusType,
            gestureTitle: "Kamera Terputus",
            gestureDescription: "Sambungkan kembali kamera atau periksa izin browser, lalu nyalakan ulang."
        });
    }
});

function perbaruiStatusTombolSuara(bisaDibacakan) {
    hasilBisaDibacakan = bisaDibacakan;
    ui.aturTombolSuara({
        didukung: speechDidukung,
        bisaDibacakan,
        suaraDicek,
        adaSuaraIndonesia: Boolean(suaraIndonesia)
    });
    if (addSentenceBtn) {
        addSentenceBtn.disabled = !bisaDibacakan;
    }
    perbaruiTombolKalimat();
}

function formatTeksUntukKalimat(nama) {
    const bersih = String(nama ?? "").trim();
    if (!bersih) {
        return { teks: "", adalahHuruf: false };
    }
    const cocokHuruf = /^Huruf\s+([A-Z])$/i.exec(bersih);
    if (cocokHuruf) {
        return { teks: cocokHuruf[1].toUpperCase(), adalahHuruf: true };
    }
    return { teks: bersih, adalahHuruf: false };
}

function perbaruiTombolKalimat() {
    if (!sentenceText) {
        return;
    }
    const adaIsi = sentenceText.value.trim().length > 0;
    if (speakSentenceBtn) {
        speakSentenceBtn.disabled = !speechDidukung || !adaIsi;
        if (!speechDidukung) {
            speakSentenceBtn.title = "Browser ini belum mendukung pembacaan suara.";
        }
    }
    if (backspaceSentenceBtn) {
        backspaceSentenceBtn.disabled = sentenceText.value.length === 0;
    }
    if (clearSentenceBtn) {
        clearSentenceBtn.disabled = sentenceText.value.length === 0;
    }
}

function aturStatusKalimat(pesan) {
    if (sentenceStatus) {
        sentenceStatus.textContent = pesan;
    }
}

function bacakanTeks(teks) {
    const bersih = String(teks ?? "").trim();
    if (!speechDidukung || !bersih) {
        return false;
    }
    if (!suaraIndonesia) {
        perbaruiDaftarSuara();
    }
    const ucapan = new SpeechSynthesisUtterance(bersih);
    ucapan.lang = suaraIndonesia?.lang || "id-ID";
    ucapan.rate = preferensi.kecepatanSuara;
    if (suaraIndonesia) {
        ucapan.voice = suaraIndonesia;
    }
    ucapan.onerror = (event) => {
        if (event.error !== "canceled" && event.error !== "interrupted") {
            console.warn("Gagal memutar suara hasil isyarat:", event.error);
        }
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(ucapan);
    return true;
}

function mungkinBicaraOtomatis(nama) {
    if (!autoSpeakToggle?.checked || !speechDidukung || !nama) {
        return;
    }
    if (nama === simbolBicaraTerakhir) {
        return;
    }
    simbolBicaraTerakhir = nama;
    const { teks, adalahHuruf } = formatTeksUntukKalimat(nama);
    bacakanTeks(adalahHuruf ? nama : teks);
}

async function siapkanAI() {
    if (handLandmarker || isLoadingAI) {
        return;
    }
    isLoadingAI = true;
    ui.kunciTombolKamera(true);
    ui.aturTombolKamera("Memuat AI MediaPipe...", "btn btn-primary");

    try {
        ({ handLandmarker, drawingUtils, HandLandmarker } = await muatHandLandmarker({
            ctx,
            onStatus: ({ pesan, tipe }) => ui.aturStatus(pesan, tipe)
        }));

        ui.aturStatus("AI Siap. Silakan nyalakan kamera.", "ready");
        ui.aturTombolKamera("Nyalakan Kamera", "btn btn-primary");
        ui.kunciTombolKamera(false);
    } catch (err) {
        console.error("Gagal memuat MediaPipe HandLandmarker:", err);
        handLandmarker = null;
        drawingUtils = null;
        HandLandmarker = null;
        ui.aturStatus("Gagal memuat AI. Muat ulang halaman lalu coba lagi.", "error");
        ui.aturTombolKamera("Coba Muat AI Lagi", "btn btn-primary");
        ui.kunciTombolKamera(false);
    } finally {
        isLoadingAI = false;
    }
}

btnKamera?.addEventListener("click", async () => {
    if (isLoadingAI) {
        return;
    }
    if (!handLandmarker) {
        await siapkanAI();
        if (!handLandmarker) {
            return;
        }
    }
    if (kendaliKamera.punyaStream()) {
        matikanKamera();
        return;
    }
    await nyalakanKamera();
});

async function nyalakanKamera() {
    ui.kunciTombolKamera(true);
    ui.aturTombolKamera("Menyalakan Kamera...", "btn btn-primary");
    ui.aturStatus("Meminta izin kamera...", "");

    const hasil = await kendaliKamera.nyalakan();
    if (!hasil.ok) {
        ui.tampilkanPlaceholder(true);
        ui.aturTombolKamera("Nyalakan Kamera", "btn btn-primary");
    }
    ui.kunciTombolKamera(!handLandmarker);
}

function matikanKamera(opsi = {}) {
    batalkanTimerAutoLanjut();
    simbolKuisTerakhir = null;
    simbolBicaraTerakhir = null;
    video?.removeEventListener("loadeddata", mulaiLoopDeteksi);
    penjadwalFrame.henti();
    kendaliKamera.matikan();
    lastTime = -1;
    pelacakStabil.reset();
    pelacakBisindo.reset();
    bersihkanCanvas(ctx, canvas);
    ui.tampilkanPlaceholder(true);
    ui.aturTombolKamera("Nyalakan Kamera", "btn btn-primary");
    ui.aturTagTangan("0 Tangan");
    ui.aturStatus(opsi.statusMessage || "AI Siap. Kamera dimatikan.", opsi.statusType || "ready");
    ui.tampilkanHasil(
        opsi.gestureTitle || "Menunggu Kamera",
        opsi.gestureDescription || "Nyalakan kamera lalu arahkan tangan ke layar.",
        {}
    );
}

function mulaiDeteksiSetelahSiap() {
    video?.removeEventListener("loadeddata", mulaiLoopDeteksi);
    if (video && video.readyState >= 2 && video.videoWidth > 0) {
        mulaiLoopDeteksi();
    } else {
        video?.addEventListener("loadeddata", mulaiLoopDeteksi, { once: true });
    }
}

const penjadwalFrame = buatPenjadwalFrame({
    video,
    saatFrame: deteksiFrame
});

function mulaiLoopDeteksi() {
    if (!kendaliKamera.punyaStream() || !handLandmarker) {
        return;
    }
    penjadwalFrame.mulai();
}

function analisisTanganDariHasil(hasil, aspectRatio) {
    const handednessList = hasil.handedness ?? hasil.handednesses ?? [];
    return hasil.landmarks.map((lm, index) => {
        const jari = hitungJari(lm, aspectRatio);
        const kategori = handednessList[index]?.[0];
        return {
            index,
            lm,
            jari,
            isyarat: tebakIsyarat(jari, lm, aspectRatio),
            ukuranTelapak: jarak2D(lm[0], lm[9], aspectRatio),
            sisi: terjemahkanSisiTangan(kategori),
            skorTangan: kategori?.score ?? 0
        };
    });
}

function pelacakAktif() {
    return modeDeteksi === "bisindo" ? pelacakBisindo : pelacakStabil;
}

function deteksiFrame() {
    if (!kendaliKamera.punyaStream() || !handLandmarker) {
        penjadwalFrame.henti();
        return;
    }

    if (streamSudahMati(kendaliKamera.dapatkanStream())) {
        penjadwalFrame.henti();
        kendaliKamera.tanganiEnded();
        return;
    }

    if (video && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        sinkronkanUkuranCanvas(canvas, video);
        if (video.currentTime !== lastTime) {
            lastTime = video.currentTime;
            const now = Math.floor(performance.now());
            const timestampMs = now > lastDetectTimestamp ? now : lastDetectTimestamp + 1;
            lastDetectTimestamp = timestampMs;

            try {
                const hasil = handLandmarker.detectForVideo(video, timestampMs);
                bersihkanCanvas(ctx, canvas);

                if (hasil?.landmarks?.length > 0) {
                    prosesTanganTerlihat(hasil);
                } else {
                    prosesTanpaTangan();
                }
            } catch (err) {
                console.error("Kesalahan saat memproses frame:", err);
            }
        }
    }
}

function batalkanTimerAutoLanjut() {
    if (timerAutoLanjut !== null) {
        clearTimeout(timerAutoLanjut);
        timerAutoLanjut = null;
    }
}

function tampilkanFlashKuis() {
    if (!quizPanel) {
        return;
    }
    if (timerFlashKuis !== null) {
        clearTimeout(timerFlashKuis);
    }
    quizPanel.classList.add("is-correct-flash");
    timerFlashKuis = setTimeout(() => {
        quizPanel.classList.remove("is-correct-flash");
        timerFlashKuis = null;
    }, 650);
}

function lanjutKeTargetBerikutnya() {
    batalkanTimerAutoLanjut();
    simbolKuisTerakhir = null;
    kuis.targetBerikutnya();
    if (nextQuizBtn) {
        nextQuizBtn.disabled = true;
    }
    if (quizFeedback) {
        quizFeedback.textContent = "Target baru siap.";
        quizFeedback.className = "quiz-feedback";
    }
    perbaruiTampilanKuis();
}

function perbaruiTampilanKuis() {
    if (!quizTarget || !quizScore) {
        return;
    }
    quizTarget.textContent = kuis.target();
    const statistik = kuis.statistik();
    quizScore.textContent = `${statistik.benar} / ${statistik.percobaan} benar`;
    if (quizCombo) {
        const beruntun = statistik.beruntun ?? 0;
        if (beruntun >= 2) {
            quizCombo.textContent = `×${beruntun} beruntun!`;
            quizCombo.classList.remove("hidden");
        } else {
            quizCombo.textContent = "";
            quizCombo.classList.add("hidden");
        }
    }
}

function prosesHasilKuis(nama) {
    if (!quizFeedback || !kuis.statistik || !nama || nama === simbolKuisTerakhir) {
        return;
    }
    const hasil = kuis.tebak(nama);
    if (!hasil.diproses) {
        return;
    }
    simbolKuisTerakhir = nama;
    batalkanTimerAutoLanjut();
    if (hasil.benar) {
        const teksCombo = hasil.beruntun >= 2 ? ` (×${hasil.beruntun} beruntun)` : "";
        const akanAutoLanjut = Boolean(quizAutoNext?.checked);
        quizFeedback.textContent = `Benar! ${nama}${teksCombo}${akanAutoLanjut ? " · Lanjut otomatis..." : ""}`;
        quizFeedback.className = "quiz-feedback is-correct";
        tampilkanFlashKuis();
        if (nextQuizBtn) {
            nextQuizBtn.disabled = false;
        }
        if (akanAutoLanjut) {
            timerAutoLanjut = setTimeout(() => {
                timerAutoLanjut = null;
                lanjutKeTargetBerikutnya();
            }, JEDA_AUTO_LANJUT_MS);
        }
    } else {
        quizFeedback.textContent = `Belum tepat: ${nama}`;
        quizFeedback.className = "quiz-feedback is-wrong";
        if (nextQuizBtn) {
            nextQuizBtn.disabled = true;
        }
    }
    perbaruiTampilanKuis();
}

function mulaiKuis() {
    batalkanTimerAutoLanjut();
    simbolKuisTerakhir = null;
    kuis.mulai();
    kuis.pilihMode(modeDeteksi);
    if (quizFeedback) {
        quizFeedback.textContent = "Tunjukkan target dengan tangan Anda.";
        quizFeedback.className = "quiz-feedback";
    }
    if (startQuizBtn) {
        startQuizBtn.textContent = "Mulai Ulang";
    }
    if (nextQuizBtn) {
        nextQuizBtn.disabled = true;
    }
    perbaruiTampilanKuis();
}

startQuizBtn?.addEventListener("click", mulaiKuis);
nextQuizBtn?.addEventListener("click", lanjutKeTargetBerikutnya);
quizAutoNext?.addEventListener("change", () => {
    if (!quizAutoNext.checked) {
        batalkanTimerAutoLanjut();
    }
});

function prosesTanganTerlihat(hasil) {
    const aspectRatio = rasioTampilan(canvas, video);
    const analisisTangan = analisisTanganDariHasil(hasil, aspectRatio);
    const pelacak = pelacakAktif();
    const tanganUtama = pilihTanganUtama(analisisTangan, pelacak.dapatkanSisiUtama());
    if (!tanganUtama) {
        prosesTanpaTangan();
        return;
    }

    if (modeDeteksi === "bisindo") {
        const hasilBisindo = pelacakBisindo.perbarui(analisisTangan, aspectRatio);
        const pakaiDuaTangan = Boolean(hasilBisindo.isyarat?.modeDuaTangan);

        gambarTangan({
            ctx,
            canvas,
            analisisTangan,
            drawingUtils,
            koneksi: HandLandmarker.HAND_CONNECTIONS,
            adalahUtama: (tangan) => pakaiDuaTangan || tangan.index === hasilBisindo.tanganUtama.index,
            tampilkanNomor: Boolean(cekNomor?.checked)
        });

        ui.aturTagTangan(
            pakaiDuaTangan
                ? `${analisisTangan.length} Tangan · Gabungan`
                : formatLabelTangan(analisisTangan.length, hasilBisindo.tanganUtama.sisi)
        );
        ui.aturStatus("Tangan terdeteksi", "active");

        if (hasilBisindo.berubah && hasilBisindo.isyarat) {
            ui.tampilkanHasil(
                hasilBisindo.isyarat.nama,
                hasilBisindo.isyarat.desc,
                hasilBisindo.isyarat.jari,
                hasilBisindo.isyarat.keyakinan
            );
            prosesHasilKuis(hasilBisindo.isyarat.nama);
            pencatatLatihan?.catatDanMungkinKirim({
                mode: "bisindo",
                symbol: hasilBisindo.isyarat.nama,
                confidence: hasilBisindo.isyarat.keyakinan
            });
            perbaruiStatusTombolSuara(true);
            mungkinBicaraOtomatis(hasilBisindo.isyarat.nama);
        }
        return;
    }

    gambarTangan({
        ctx,
        canvas,
        analisisTangan,
        drawingUtils,
        koneksi: HandLandmarker.HAND_CONNECTIONS,
        adalahUtama: (tangan) => tangan.index === tanganUtama.index,
        tampilkanNomor: Boolean(cekNomor?.checked)
    });

    ui.aturTagTangan(formatLabelTangan(analisisTangan.length, tanganUtama.sisi));
    ui.aturStatus("Tangan terdeteksi", "active");

    const hasilStabil = pelacakStabil.perbarui(tanganUtama, aspectRatio);
    if (hasilStabil.berubah && hasilStabil.isyarat) {
        ui.tampilkanHasil(
            hasilStabil.isyarat.nama,
            hasilStabil.isyarat.desc,
            hasilStabil.isyarat.jari,
            hasilStabil.isyarat.keyakinan
        );
        prosesHasilKuis(hasilStabil.isyarat.nama);
        pencatatLatihan?.catatDanMungkinKirim({
            mode: "dasar",
            symbol: hasilStabil.isyarat.nama,
            confidence: hasilStabil.isyarat.keyakinan
        });
        perbaruiStatusTombolSuara(true);
        mungkinBicaraOtomatis(hasilStabil.isyarat.nama);
    }
}

function prosesTanpaTangan() {
    const { harusResetUI } = pelacakAktif().tanganiKosong();
    if (!harusResetUI) {
        return;
    }
    simbolKuisTerakhir = null;
    simbolBicaraTerakhir = null;
    ui.aturTagTangan("0 Tangan");
    ui.aturStatus("Mencari tangan...", "active");
    ui.tampilkanHasil("Tangan Tidak Terlihat", "Dekatkan telapak tangan ke depan kamera.", {});
}

window.addEventListener("pagehide", () => {
    batalkanTimerAutoLanjut();
    if (kendaliKamera.punyaStream()) {
        matikanKamera();
    }
    pencatatLatihan?.kirimSekarang({ keepalive: true });
    if (speechDidukung) {
        window.speechSynthesis.cancel();
    }
});

function perbaruiDaftarSuara() {
    if (!speechDidukung) {
        return;
    }
    const daftar = window.speechSynthesis.getVoices();
    if (daftar.length === 0) {
        return;
    }
    suaraDicek = true;
    suaraIndonesia =
        daftar.find((v) => v.lang.toLowerCase().replace("_", "-") === "id-id") ||
        daftar.find((v) => v.lang.toLowerCase().startsWith("id")) ||
        daftar.find((v) => /bahasa indonesia|indonesian/i.test(v.name)) ||
        null;
    perbaruiStatusTombolSuara(hasilBisaDibacakan);
    if (!suaraIndonesia && sentenceStatus && sentenceText?.value.trim().length === 0) {
        aturStatusKalimat("Suara id-ID tidak terpasang");
    }
}

if (btnSuara) {
    if (!speechDidukung) {
        perbaruiStatusTombolSuara(false);
    } else {
        perbaruiDaftarSuara();
        window.speechSynthesis.addEventListener?.("voiceschanged", perbaruiDaftarSuara);
        perbaruiStatusTombolSuara(false);

        btnSuara.addEventListener("click", () => {
            if (!hasilBisaDibacakan) {
                return;
            }
            bacakanTeks(ui.ambilTeksHasil());
        });
    }
}

if (autoSpeakToggle && !speechDidukung) {
    autoSpeakToggle.disabled = true;
}

if (sentenceText) {
    sentenceText.addEventListener("input", () => {
        perbaruiTombolKalimat();
        aturStatusKalimat(sentenceText.value.trim().length > 0 ? "Siap dibacakan" : "Siap merangkai");
    });

    addSentenceBtn?.addEventListener("click", () => {
        if (!hasilBisaDibacakan) {
            return;
        }
        const { teks, adalahHuruf } = formatTeksUntukKalimat(ui.ambilTeksHasil());
        if (!teks) {
            return;
        }
        const saatIni = sentenceText.value;
        if (!saatIni) {
            sentenceText.value = teks;
        } else if (adalahHuruf || /\s$/.test(saatIni)) {
            sentenceText.value = `${saatIni}${teks}`;
        } else {
            sentenceText.value = `${saatIni} ${teks}`;
        }
        perbaruiTombolKalimat();
        aturStatusKalimat(`Ditambahkan: ${teks}`);
    });

    spaceSentenceBtn?.addEventListener("click", () => {
        if (sentenceText.value.length > 0 && !/\s$/.test(sentenceText.value)) {
            sentenceText.value += " ";
            perbaruiTombolKalimat();
        }
    });

    backspaceSentenceBtn?.addEventListener("click", () => {
        sentenceText.value = sentenceText.value.slice(0, -1);
        perbaruiTombolKalimat();
        aturStatusKalimat(sentenceText.value.trim().length > 0 ? "Karakter dihapus" : "Siap merangkai");
    });

    clearSentenceBtn?.addEventListener("click", () => {
        sentenceText.value = "";
        perbaruiTombolKalimat();
        aturStatusKalimat("Kalimat dibersihkan");
    });

    speakSentenceBtn?.addEventListener("click", () => {
        if (bacakanTeks(sentenceText.value)) {
            aturStatusKalimat("Membacakan...");
        }
    });

    perbaruiTombolKalimat();
}

function aturModeDeteksi(modeBaru) {
    if (modeBaru !== "dasar" && modeBaru !== "bisindo") {
        return;
    }
    modeDeteksi = modeBaru;
    kuis.pilihMode(modeBaru);
    perbaruiTampilanKuis();
    ui.aturMode(modeBaru, kendaliKamera.punyaStream());
    pelacakStabil.reset();
    pelacakBisindo.reset();
}

modeBasicBtn?.addEventListener("click", () => aturModeDeteksi("dasar"));
modeBisindoBtn?.addEventListener("click", () => aturModeDeteksi("bisindo"));

if (cekNomor) {
    cekNomor.checked = preferensi.tampilkanNomor;
}

aturModeDeteksi(modeDeteksi);

siapkanAI();
