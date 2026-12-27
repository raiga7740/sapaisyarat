import {
    buatPelacakStabil,
    formatLabelTangan,
    hitungJari,
    jarak2D,
    pilihTanganUtama,
    tebakIsyarat,
    terjemahkanSisiTangan
} from "./gesture.js";
import { buatPelacakBisindo, infoHurufBisindo } from "./bisindo.js";
import { buatKendaliKamera, streamSudahMati } from "./kamera.js";
import { ambilElemenLab, buatUiLab } from "./ui.js";
import { bersihkanCanvas, gambarTangan, rasioTampilan, sinkronkanUkuranCanvas } from "./renderer.js";
import { buatPenjadwalFrame, muatHandLandmarker } from "./mediapipe.js";
import { bacaPreferensiDariMeta } from "./preferensi.js";
import { buatPencatatLatihan } from "./statistik.js";
import { TARGET_BISINDO, buatKuis } from "./kuis.js";

const elemen = ambilElemenLab();
const { video, canvas, btnKamera, cekNomor, btnSuara, modeBasicBtn, modeBisindoBtn } = elemen;
const quizPanel = globalThis.document?.getElementById?.("quizPanel");
const quizTarget = globalThis.document?.getElementById?.("quizTarget");
const quizPrompt = globalThis.document?.getElementById?.("quizPrompt");
const quizReference = globalThis.document?.getElementById?.("quizReference");
const quizReferenceImage = globalThis.document?.getElementById?.("quizReferenceImage");
const quizMotionGuide = globalThis.document?.getElementById?.("quizMotionGuide");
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
const JEDA_PANDUAN_POSE_MS = 450;
let panduanPoseSetelah = 0;
let jumlahTanganLatihan = 0;
let timerAutoLanjut = null;
let timerFlashKuis = null;
let simbolKuisTerakhir = null;
let simbolBicaraTerakhir = null;
let konteksAudioKuis = null;
const ctx = canvas?.getContext("2d") ?? null;
const ui = buatUiLab(elemen);

const metaPreferensi = globalThis.document?.querySelector?.('meta[name="user-preferences"]');
const preferensi = bacaPreferensiDariMeta(metaPreferensi?.getAttribute("content") ?? "");
const metaStatistikCsrf = globalThis.document?.querySelector?.('meta[name="csrf-token"]');
const metaStatistikEndpoint = globalThis.document?.querySelector?.('meta[name="practice-events-endpoint"]');
const statusSimpanLatihan = globalThis.document?.getElementById?.("practiceSyncStatus");
let cobaSimpanLatihanSetelah = 0;

const pencatatLatihan =
    metaStatistikCsrf && metaStatistikEndpoint
        ? buatPencatatLatihan({
              batasBatch: 10,
              kirim: async (events, { keepalive = false } = {}) => {
                  if (Date.now() < cobaSimpanLatihanSetelah) {
                      throw new Error("Pengiriman latihan masih dijeda.");
                  }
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
                  if (response.status === 429) {
                      const detik = Number(response.headers.get("Retry-After")) || 60;
                      cobaSimpanLatihanSetelah = Date.now() + detik * 1000;
                      if (statusSimpanLatihan) {
                          statusSimpanLatihan.textContent =
                              "Terlalu banyak pengiriman hasil latihan. Penyimpanan akan dicoba lagi otomatis.";
                      }
                      setTimeout(() => pencatatLatihan.kirimSekarang(), detik * 1000);
                      throw new Error("Pengiriman latihan mencapai batas.");
                  }
                  if (!response.ok) {
                      if (statusSimpanLatihan) {
                          statusSimpanLatihan.textContent =
                              response.status === 413
                                  ? "Hasil latihan belum tersimpan karena ukuran kiriman terlalu besar."
                                  : "Hasil latihan belum tersimpan ke akun.";
                      }
                      throw new Error(`Gagal menyimpan statistik: HTTP ${response.status}`);
                  }
                  if (statusSimpanLatihan && Date.now() >= cobaSimpanLatihanSetelah) {
                      statusSimpanLatihan.textContent = "";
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
const hurufDariUrl = new URLSearchParams(globalThis.location?.search).get("huruf")?.trim().toUpperCase();
let targetLatihan = TARGET_BISINDO.find((target) => target === `Huruf ${hurufDariUrl}`) ?? null;
let modeDeteksi = targetLatihan ? "bisindo" : preferensi.mode;
const kuis = buatKuis({ mode: modeDeteksi });
if (!targetLatihan) {
    kuis.hentikan();
}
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
        ui.tampilkanHasil("Mencari isyarat", "Tunjukkan tangan di dalam bingkai kamera.", {});
        panduanPoseSetelah = performance.now() + JEDA_PANDUAN_POSE_MS;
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
    aturJumlahTanganLatihan(0);
    perbaruiStatusTombolSuara(false);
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

function deteksiFrame(waktu) {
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
            const now = Math.floor(waktu);
            const timestampMs = now > lastDetectTimestamp ? now : lastDetectTimestamp + 1;
            lastDetectTimestamp = timestampMs;

            try {
                const hasil = handLandmarker.detectForVideo(video, timestampMs);
                bersihkanCanvas(ctx, canvas);

                if (hasil?.landmarks?.length > 0) {
                    prosesTanganTerlihat(hasil, waktu);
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

function putarBunyiSalah() {
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContextClass) {
        return false;
    }
    try {
        konteksAudioKuis ??= new AudioContextClass();
        if (konteksAudioKuis.state === "suspended") {
            konteksAudioKuis.resume?.().catch?.(() => {});
        }
        const sekarang = konteksAudioKuis.currentTime;
        const osilator = konteksAudioKuis.createOscillator();
        const penguat = konteksAudioKuis.createGain();

        // Nada "dung" lembut menggunakan gelombang sinus tanpa bunyi keras/melengking.
        osilator.type = "sine";
        osilator.frequency.setValueAtTime(210, sekarang);
        osilator.frequency.exponentialRampToValueAtTime(140, sekarang + 0.18);

        penguat.gain.setValueAtTime(0.0001, sekarang);
        penguat.gain.linearRampToValueAtTime(0.18, sekarang + 0.015);
        penguat.gain.exponentialRampToValueAtTime(0.0001, sekarang + 0.26);

        osilator.connect(penguat);
        penguat.connect(konteksAudioKuis.destination);
        osilator.start(sekarang);
        osilator.stop(sekarang + 0.28);
        return true;
    } catch {
        return false;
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

function infoTargetKuis() {
    return modeDeteksi === "bisindo" ? infoHurufBisindo(kuis.target().slice(-1)) : null;
}

function perbaruiPetunjukKuis() {
    if (!quizPrompt) {
        return;
    }
    const info = infoTargetKuis();
    let petunjuk = "Tunjukkan isyarat sesuai target berikut.";
    if (info?.kategori === "2 Tangan") {
        petunjuk =
            jumlahTanganLatihan === 1
                ? "Baru satu tangan terlihat. Masukkan kedua tangan ke dalam bingkai."
                : "Gunakan kedua tangan untuk target ini.";
    } else if (info?.kategori === "1 Tangan · Gerakan") {
        petunjuk = info.desc;
    }
    if (quizPrompt.textContent !== petunjuk) {
        quizPrompt.textContent = petunjuk;
    }
}

function aturJumlahTanganLatihan(jumlah) {
    if (jumlahTanganLatihan !== jumlah) {
        jumlahTanganLatihan = jumlah;
        perbaruiPetunjukKuis();
    }
}

function perbaruiTampilanKuis() {
    if (!quizTarget || !quizScore) {
        return;
    }
    const target = kuis.target();
    const huruf = modeDeteksi === "bisindo" ? target.slice(-1) : "";
    if (quizMotionGuide && quizMotionGuide.dataset.huruf !== huruf) {
        quizMotionGuide.dataset.huruf = huruf;
    }
    perbaruiPetunjukKuis();
    if (quizTarget.textContent !== target) {
        quizTarget.textContent = target;
    }
    if (quizReference && quizReferenceImage) {
        quizReference.hidden = !targetLatihan;
        if (targetLatihan) {
            const sumber = `${quizReferenceImage.dataset.imageBase}/${huruf.toLowerCase()}.png`;
            if (quizReferenceImage.getAttribute("src") !== sumber) {
                quizReferenceImage.src = sumber;
                quizReferenceImage.alt = `Isyarat tangan BISINDO huruf ${huruf}`;
            }
        }
    }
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
        quizFeedback.textContent = `Percobaan terakhir: ${nama}. Target: ${hasil.target}.`;
        quizFeedback.className = "quiz-feedback is-wrong";
        putarBunyiSalah();
        if (nextQuizBtn) {
            nextQuizBtn.disabled = true;
        }
    }
    perbaruiTampilanKuis();
    return hasil;
}

function mulaiKuis() {
    batalkanTimerAutoLanjut();
    simbolKuisTerakhir = null;
    kuis.mulai();
    kuis.pilihMode(modeDeteksi, targetLatihan);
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

function tampilkanIsyarat(isyarat, waktu) {
    panduanPoseSetelah = waktu + JEDA_PANDUAN_POSE_MS;
    ui.tampilkanHasil(isyarat.nama, isyarat.desc, isyarat.jari, isyarat.keyakinan);
    const jawaban = prosesHasilKuis(isyarat.nama);
    pencatatLatihan?.catatDanMungkinKirim({
        mode: modeDeteksi,
        symbol: isyarat.nama,
        confidence: isyarat.keyakinan,
        challengeTarget: modeDeteksi === "bisindo" ? jawaban?.target.slice(-1) : undefined
    });
    perbaruiStatusTombolSuara(true);
    mungkinBicaraOtomatis(isyarat.nama);
}

function tampilkanPanduanPose(waktu, menstabilkan, jari) {
    if (waktu < panduanPoseSetelah) {
        return;
    }
    panduanPoseSetelah = waktu + JEDA_PANDUAN_POSE_MS;

    const memintaGerakan = infoTargetKuis()?.kategori === "1 Tangan · Gerakan";
    if (memintaGerakan) {
        ui.tampilkanHasil("Isyarat belum dikenali", "Ulangi gerakan dari awal hingga selesai.", jari);
    } else if (menstabilkan) {
        ui.tampilkanHasil("Pose belum stabil", "Tahan pose sebentar agar isyarat bisa dibaca.", jari);
    } else {
        ui.tampilkanHasil("Isyarat belum dikenali", "Sesuaikan bentuk tangan dengan contoh, lalu coba lagi.", jari);
    }
    perbaruiStatusTombolSuara(false);
}

function prosesTanganTerlihat(hasil, waktu) {
    const aspectRatio = rasioTampilan(canvas, video);
    const analisisTangan = analisisTanganDariHasil(hasil, aspectRatio);
    const pelacak = pelacakAktif();
    const tanganUtama = pilihTanganUtama(analisisTangan, pelacak.dapatkanSisiUtama());
    if (!tanganUtama) {
        prosesTanpaTangan();
        return;
    }

    aturJumlahTanganLatihan(analisisTangan.length);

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
            tampilkanIsyarat(hasilBisindo.isyarat, waktu);
        } else {
            tampilkanPanduanPose(waktu, hasilBisindo.menstabilkan, hasilBisindo.tanganUtama.jari);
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
    const isyarat = hasilStabil.isyarat;
    if (hasilStabil.berubah && isyarat && !isyarat.kode.startsWith("jari-")) {
        tampilkanIsyarat(isyarat, waktu);
    } else {
        tampilkanPanduanPose(waktu, !hasilStabil.berubah, isyarat?.jari ?? tanganUtama.jari);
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
    aturJumlahTanganLatihan(0);
    ui.tampilkanHasil("Tangan tidak terlihat", "Posisikan seluruh tangan di dalam bingkai kamera.", {});
    perbaruiStatusTombolSuara(false);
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
    batalkanTimerAutoLanjut();
    simbolKuisTerakhir = null;
    if (modeBaru !== "bisindo") {
        targetLatihan = null;
    }
    if (nextQuizBtn) {
        nextQuizBtn.disabled = true;
    }
    if (quizFeedback) {
        quizFeedback.textContent = "";
    }
    modeDeteksi = modeBaru;
    jumlahTanganLatihan = 0;
    panduanPoseSetelah = performance.now() + JEDA_PANDUAN_POSE_MS;
    perbaruiStatusTombolSuara(false);
    kuis.pilihMode(modeBaru, targetLatihan);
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

if (targetLatihan && quizAutoNext) {
    quizAutoNext.checked = false;
}
if (targetLatihan && startQuizBtn) {
    startQuizBtn.textContent = "Mulai Ulang";
}

aturModeDeteksi(modeDeteksi);

siapkanAI();
