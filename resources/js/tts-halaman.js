import { buatPelacakBisindo, infoHurufBisindo } from "./bisindo.js";
import { formatLabelTangan, hitungJari, jarak2D, tebakIsyarat, terjemahkanSisiTangan } from "./gesture.js";
import { buatKendaliKamera, streamSudahMati } from "./kamera.js";
import { buatPenjadwalFrame, muatHandLandmarker } from "./mediapipe.js";
import { bersihkanCanvas, gambarTangan, rasioTampilan, sinkronkanUkuranCanvas } from "./renderer.js";
import { buatPencatatLatihan } from "./statistik.js";
import { PAKET_TTS, buatPermainanTts } from "./tts.js";

const TAHAN_HURUF_MS = 850;
const TAHAN_HURUF_DINAMIS_MS = 280;
const TOLERANSI_PUTUS_MS = 260;
const HURUF_DINAMIS = new Set(["J", "R"]);

const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas?.getContext("2d") ?? null;
const btnKamera = document.getElementById("toggleCameraBtn");
const cekNomor = document.getElementById("showNumbersCheckbox");
const cameraPlaceholder = document.getElementById("cameraPlaceholder");
const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const handCountTag = document.getElementById("handCountTag");
const detectedLetterEl = document.getElementById("ttsDetectedLetter");
const detectedPromptEl = document.getElementById("ttsDetectedPrompt");
const progressPctEl = document.getElementById("ttsProgressPct");
const progressFillEl = document.getElementById("ttsProgressFill");
const guideGridEl = document.getElementById("ttsGuideGrid");
const activeClueTagEl = document.getElementById("ttsActiveClueTag");
const activeClueTextEl = document.getElementById("ttsActiveClueText");
const gridEl = document.getElementById("ttsGrid");
const feedbackEl = document.getElementById("ttsFeedback");
const cluesAcrossEl = document.getElementById("ttsCluesAcross");
const cluesDownEl = document.getElementById("ttsCluesDown");
const hintBtn = document.getElementById("ttsHintBtn");
const eraseBtn = document.getElementById("ttsEraseBtn");
const resetBtn = document.getElementById("ttsResetBtn");
const soundToggleBtn = document.getElementById("ttsSoundToggleBtn");
const levelTabsEl = document.getElementById("ttsLevelTabs");
const progressWordsEl = document.getElementById("ttsProgressWords");
const timerEl = document.getElementById("ttsTimer");
const bestTimeEl = document.getElementById("ttsBestTime");
const completeBannerEl = document.getElementById("ttsCompleteBanner");
const completeStarsEl = document.getElementById("ttsCompleteStars");
const completeStatsEl = document.getElementById("ttsCompleteStats");
const nextLevelBtn = document.getElementById("ttsNextLevelBtn");
const bisindoImageBase = guideGridEl?.dataset.bisindoImageBase ?? "/images/bisindo";
const STORAGE_REKOR_KEY = "sapaisyarat_tts_best_v1";
const STORAGE_SUARA_KEY = "sapaisyarat_tts_sound_v1";

const metaCsrf = document.querySelector('meta[name="csrf-token"]');
const metaEndpoint = document.querySelector('meta[name="practice-events-endpoint"]');
const pencatatLatihan =
    metaCsrf && metaEndpoint
        ? buatPencatatLatihan({
              batasBatch: 10,
              kirim: async (events, { keepalive = false } = {}) => {
                  const response = await fetch(metaEndpoint.getAttribute("content"), {
                      method: "POST",
                      keepalive,
                      headers: {
                          "Content-Type": "application/json",
                          Accept: "application/json",
                          "X-CSRF-TOKEN": metaCsrf.getAttribute("content")
                      },
                      body: JSON.stringify({ events })
                  });
                  if (!response.ok) {
                      throw new Error(`Gagal menyimpan latihan TTS: HTTP ${response.status}`);
                  }
              }
          })
        : null;

let paketIndex = 0;
let permainan = buatPermainanTts(PAKET_TTS[paketIndex]);
const pelacakBisindo = buatPelacakBisindo();

let HandLandmarker = null;
let handLandmarker = null;
let drawingUtils = null;
let isLoadingAI = false;
let lastTime = -1;
let lastDetectTimestamp = -1;

let kandidatHuruf = null;
let mulaiTahanMs = 0;
let terakhirTerlihatKandidatMs = 0;
let sudahDikomitPadaTahanIni = false;
let waktuMulaiMainMs = Date.now();
let timerSelesaiMs = null;
let intervalTimer = null;
let konteksAudio = null;
let suaraAktif = (() => {
    try {
        return localStorage.getItem(STORAGE_SUARA_KEY) !== "0";
    } catch {
        return true;
    }
})();

function bacaRekorSemua() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_REKOR_KEY) || "{}") || {};
    } catch {
        return {};
    }
}

function bacaRekorPaket(paketId) {
    const semua = bacaRekorSemua();
    const nilai = Number(semua[paketId]);
    return Number.isFinite(nilai) && nilai > 0 ? nilai : null;
}

function simpanRekorPaket(paketId, durasiMs) {
    const lama = bacaRekorPaket(paketId);
    if (lama !== null && durasiMs >= lama) {
        return false;
    }
    try {
        const semua = bacaRekorSemua();
        semua[paketId] = Math.round(durasiMs);
        localStorage.setItem(STORAGE_REKOR_KEY, JSON.stringify(semua));
        return true;
    } catch {
        return false;
    }
}

function putarNada(jenis) {
    if (!suaraAktif) {
        return;
    }
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContextClass) {
        return;
    }
    try {
        konteksAudio ??= new AudioContextClass();
        if (konteksAudio.state === "suspended") {
            konteksAudio.resume?.().catch?.(() => {});
        }
        const t0 = konteksAudio.currentTime;
        const urutan =
            jenis === "selesai" ? [523.25, 659.25, 783.99] : jenis === "benar" ? [523.25, 659.25] : [220, 185];
        const durasi = jenis === "salah" ? 0.14 : 0.12;

        urutan.forEach((frekuensi, idx) => {
            const osc = konteksAudio.createOscillator();
            const gain = konteksAudio.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(frekuensi, t0 + idx * durasi);
            gain.gain.setValueAtTime(0.001, t0 + idx * durasi);
            gain.gain.exponentialRampToValueAtTime(0.08, t0 + idx * durasi + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, t0 + (idx + 1) * durasi);
            osc.connect(gain);
            gain.connect(konteksAudio.destination);
            osc.start(t0 + idx * durasi);
            osc.stop(t0 + (idx + 1) * durasi + 0.01);
        });
    } catch {
        // Abaikan jika browser memblokir audio.
    }
}

function perbaruiTombolSuara() {
    if (!soundToggleBtn) {
        return;
    }
    soundToggleBtn.textContent = suaraAktif ? "Suara: Aktif" : "Suara: Bisu";
    soundToggleBtn.setAttribute("aria-pressed", String(suaraAktif));
    soundToggleBtn.classList.toggle("is-muted", !suaraAktif);
}

function aturStatus(pesan, tipe = "") {
    if (statusText) {
        statusText.textContent = pesan;
    }
    if (statusDot) {
        statusDot.className = "status-dot" + (tipe ? ` ${tipe}` : "");
    }
}

function aturTagTangan(teks) {
    if (handCountTag && handCountTag.textContent !== teks) {
        handCountTag.textContent = teks;
    }
}

function aturTombolKamera(teks, kelas) {
    if (!btnKamera) {
        return;
    }
    btnKamera.textContent = teks;
    btnKamera.className = kelas;
}

function perbaruiProgressDeteksi({ huruf = "-", pesan = "Arahkan tangan ke depan kamera", persen = 0 } = {}) {
    const p = Math.max(0, Math.min(100, Math.round(persen)));
    if (detectedLetterEl) {
        detectedLetterEl.textContent = huruf;
    }
    if (detectedPromptEl) {
        detectedPromptEl.textContent = pesan;
    }
    if (progressPctEl) {
        progressPctEl.textContent = `${p}%`;
    }
    if (progressFillEl) {
        progressFillEl.style.width = `${p}%`;
    }
}

function formatDurasi(ms) {
    const totalDetik = Math.max(0, Math.floor(ms / 1000));
    const menit = Math.floor(totalDetik / 60);
    const detik = totalDetik % 60;
    return menit > 0 ? `${menit}m ${detik}d` : `${detik}d`;
}

function formatTimerJam(ms) {
    const totalDetik = Math.max(0, Math.floor(ms / 1000));
    const menit = Math.floor(totalDetik / 60);
    const detik = totalDetik % 60;
    return `${String(menit).padStart(2, "0")}:${String(detik).padStart(2, "0")}`;
}

function perbaruiTampilanTimer() {
    if (!timerEl) {
        return;
    }
    const akhir = timerSelesaiMs ?? Date.now();
    timerEl.textContent = formatTimerJam(akhir - waktuMulaiMainMs);
}

function mulaiTimer() {
    if (intervalTimer !== null) {
        clearInterval(intervalTimer);
    }
    perbaruiTampilanTimer();
    intervalTimer = setInterval(perbaruiTampilanTimer, 1000);
}

function hentikanTimer() {
    if (intervalTimer !== null) {
        clearInterval(intervalTimer);
        intervalTimer = null;
    }
    perbaruiTampilanTimer();
}

function gantiPaket(indeksBaru) {
    if (indeksBaru < 0 || indeksBaru >= PAKET_TTS.length) {
        return;
    }
    paketIndex = indeksBaru;
    permainan = buatPermainanTts(PAKET_TTS[paketIndex]);
    waktuMulaiMainMs = Date.now();
    timerSelesaiMs = null;
    resetPenahan();
    renderPapan();
    mulaiTimer();
}

function renderLevelTabs() {
    if (!levelTabsEl) {
        return;
    }
    const frag = document.createDocumentFragment();
    PAKET_TTS.forEach((paket, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "tab";
        btn.className = "tts-level-tab" + (idx === paketIndex ? " is-active" : "");
        btn.setAttribute("aria-selected", String(idx === paketIndex));
        btn.textContent = paket.judul;
        btn.addEventListener("click", () => gantiPaket(idx));
        frag.appendChild(btn);
    });
    levelTabsEl.replaceChildren(frag);
}

function renderPanduanHuruf(state) {
    if (!guideGridEl) {
        return;
    }
    const hurufTerpakai = new Set();
    for (const baris of state.grid) {
        for (const sel of baris) {
            if (sel.aktif && sel.terkunci && sel.huruf) {
                hurufTerpakai.add(sel.huruf);
            }
        }
    }

    const frag = document.createDocumentFragment();
    for (const huruf of state.hurufUnik) {
        const info = infoHurufBisindo(huruf);
        const card = document.createElement("div");
        card.className = "tts-guide-card" + (hurufTerpakai.has(huruf) ? " is-used" : "");

        const img = document.createElement("img");
        img.className = "tts-guide-thumb";
        img.src = `${bisindoImageBase}/${huruf.toLowerCase()}.png`;
        img.alt = `Isyarat BISINDO huruf ${huruf}`;
        img.loading = "lazy";
        img.decoding = "async";

        const body = document.createElement("div");
        body.className = "tts-guide-body";

        const badge = document.createElement("span");
        badge.className = "tts-guide-letter";
        badge.textContent = info?.kategori ? `${huruf} · ${info.kategori}` : huruf;

        const desc = document.createElement("span");
        desc.className = "tts-guide-desc";
        desc.textContent = info?.desc ?? "Bentuk huruf BISINDO";

        body.appendChild(badge);
        body.appendChild(desc);
        card.appendChild(img);
        card.appendChild(body);
        frag.appendChild(card);
    }
    guideGridEl.replaceChildren(frag);
}

function renderDaftarSoal(state) {
    const selesaiSet = new Set(state.entriSelesaiIds);
    const buatItem = (entri) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tts-clue-btn";
        if (state.entriAktif?.id === entri.id) {
            btn.classList.add("is-active");
            btn.setAttribute("aria-current", "true");
        }
        if (selesaiSet.has(entri.id)) {
            btn.classList.add("is-done");
        }
        btn.textContent = `${entri.nomor}. ${entri.petunjuk}`;
        btn.addEventListener("click", () => {
            permainan.pilihEntri(entri.id);
            renderPapan();
        });
        return btn;
    };

    if (cluesAcrossEl) {
        const mendatar = state.paket.entri.filter((e) => e.arah === "mendatar").map(buatItem);
        cluesAcrossEl.replaceChildren(...mendatar);
    }
    if (cluesDownEl) {
        const menurun = state.paket.entri.filter((e) => e.arah === "menurun").map(buatItem);
        cluesDownEl.replaceChildren(...menurun);
    }
}

function renderPapan() {
    const state = permainan.dapatkanState();

    if (activeClueTagEl && activeClueTextEl) {
        if (state.entriAktif) {
            activeClueTagEl.textContent = `${state.entriAktif.nomor} ${state.entriAktif.arah.toUpperCase()}`;
            activeClueTextEl.textContent = state.entriAktif.petunjuk;
        }
    }

    if (gridEl) {
        gridEl.style.gridTemplateColumns = `repeat(${state.paket.kolom}, auto)`;
        const frag = document.createDocumentFragment();
        for (const baris of state.grid) {
            for (const sel of baris) {
                if (!sel.aktif) {
                    const blok = document.createElement("div");
                    blok.className = "tts-cell tts-cell-block";
                    blok.setAttribute("aria-hidden", "true");
                    frag.appendChild(blok);
                    continue;
                }
                const tombol = document.createElement("button");
                tombol.type = "button";
                tombol.className = "tts-cell tts-cell-input";
                if (sel.diEntriAktif) {
                    tombol.classList.add("is-active-word");
                }
                if (sel.fokus) {
                    tombol.classList.add("is-focused");
                }
                if (sel.terkunci) {
                    tombol.classList.add("is-locked");
                }
                if (sel.salah) {
                    tombol.classList.add("is-error");
                }
                tombol.setAttribute(
                    "aria-label",
                    `Baris ${sel.r + 1} kolom ${sel.c + 1}${sel.huruf ? `, huruf ${sel.huruf}` : ", kosong"}`
                );

                if (sel.nomor !== null) {
                    const no = document.createElement("span");
                    no.className = "tts-cell-number";
                    no.textContent = String(sel.nomor);
                    tombol.appendChild(no);
                }

                const isiText = document.createTextNode(sel.huruf);
                tombol.appendChild(isiText);

                tombol.addEventListener("click", () => {
                    permainan.pilihSel(sel.r, sel.c);
                    renderPapan();
                });
                frag.appendChild(tombol);
            }
        }
        gridEl.replaceChildren(frag);
    }

    if (feedbackEl) {
        feedbackEl.textContent = state.pesan;
        const isError = state.entriSalahIds.length > 0 && !state.selesaiSemua;
        feedbackEl.className = "tts-feedback" + (isError ? " is-error" : "");
    }

    if (progressWordsEl) {
        progressWordsEl.textContent = `${state.jumlahSelesai} / ${state.totalEntri} kata`;
    }

    if (bestTimeEl) {
        const rekor = bacaRekorPaket(state.paket.id);
        if (rekor !== null) {
            bestTimeEl.textContent = `Rekor ${formatTimerJam(rekor)}`;
            bestTimeEl.classList.remove("hidden");
        } else {
            bestTimeEl.classList.add("hidden");
        }
    }

    if (hintBtn) {
        hintBtn.textContent = `Bantuan (${state.sisaHint})`;
        hintBtn.disabled = state.sisaHint <= 0 || state.selesaiSemua;
    }

    if (completeBannerEl && completeStatsEl) {
        if (state.selesaiSemua) {
            timerSelesaiMs ??= Date.now();
            const durasiMs = timerSelesaiMs - waktuMulaiMainMs;
            const rekorBaru = simpanRekorPaket(state.paket.id, durasiMs);
            const labelRekor = rekorBaru ? " · Rekor baru!" : "";
            const labelHint = state.jumlahHint > 0 ? ` · ${state.jumlahHint} bantuan` : "";
            if (completeStarsEl) {
                completeStarsEl.textContent = "★".repeat(state.bintang) + "☆".repeat(3 - state.bintang);
            }
            completeStatsEl.textContent = `${state.jumlahSelesai}/${state.totalEntri} kata selesai · Waktu ${formatDurasi(durasiMs)} · ${state.jumlahKoreksi} koreksi${labelHint}${labelRekor}`;
            completeBannerEl.classList.remove("hidden");
            if (nextLevelBtn) {
                nextLevelBtn.textContent =
                    paketIndex + 1 < PAKET_TTS.length ? "Lanjut Paket Berikutnya" : "Ulang dari Paket 1";
            }
            hentikanTimer();
        } else {
            timerSelesaiMs = null;
            completeBannerEl.classList.add("hidden");
        }
    }

    renderLevelTabs();
    renderDaftarSoal(state);
    renderPanduanHuruf(state);
}

function catatKeberhasilanEntri(entriBaruSelesai) {
    if (!pencatatLatihan || entriBaruSelesai.length === 0) {
        return;
    }
    for (const entri of entriBaruSelesai) {
        for (const huruf of entri.jawaban) {
            pencatatLatihan.catat({
                symbol: `Huruf ${huruf}`,
                mode: "bisindo",
                isCorrect: true,
                source: "tts"
            });
        }
    }
}

function komitHuruf(huruf) {
    const hasil = permainan.isiHuruf(huruf);
    if (hasil.berubah) {
        catatKeberhasilanEntri(hasil.entriBaruSelesai);
        if (hasil.status === "selesai-semua") {
            putarNada("selesai");
        } else if (hasil.status === "benar") {
            putarNada("benar");
        } else if (hasil.status === "salah") {
            putarNada("salah");
        }
        renderPapan();
    }
}

function resetPenahan() {
    kandidatHuruf = null;
    mulaiTahanMs = 0;
    terakhirTerlihatKandidatMs = 0;
    sudahDikomitPadaTahanIni = false;
}

const kendaliKamera = buatKendaliKamera({
    video,
    mediaDevices: globalThis.navigator?.mediaDevices,
    onStatus: ({ pesan, tipe }) => aturStatus(pesan, tipe),
    onStreamAktif: () => {
        cameraPlaceholder?.classList.add("hidden");
        aturTombolKamera("Matikan Kamera", "btn btn-danger");
        aturStatus("Kamera aktif", "active");
        perbaruiProgressDeteksi({ huruf: "-", pesan: "Tunjukkan huruf BISINDO", persen: 0 });
        mulaiDeteksiSetelahSiap();
    },
    onTerputus: ({ statusMessage, statusType }) => {
        matikanKamera({ statusMessage, statusType });
    }
});

const penjadwalFrame = buatPenjadwalFrame({
    video,
    saatFrame: deteksiFrame
});

function mulaiDeteksiSetelahSiap() {
    video?.removeEventListener("loadeddata", mulaiLoopDeteksi);
    if (video && video.readyState >= 2 && video.videoWidth > 0) {
        mulaiLoopDeteksi();
    } else {
        video?.addEventListener("loadeddata", mulaiLoopDeteksi, { once: true });
    }
}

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

function prosesTanganTerlihat(hasil, waktuMs) {
    const aspectRatio = rasioTampilan(video);
    const analisisTangan = analisisTanganDariHasil(hasil, aspectRatio);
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

    aturTagTangan(
        pakaiDuaTangan
            ? `${analisisTangan.length} Tangan · Gabungan`
            : formatLabelTangan(analisisTangan.length, hasilBisindo.tanganUtama.sisi)
    );
    aturStatus("Tangan terdeteksi", "active");

    const nama = hasilBisindo.isyarat?.nama ?? "";
    const cocok = /^Huruf\s+([A-Y])$/i.exec(nama);
    if (!cocok) {
        if (kandidatHuruf && waktuMs - terakhirTerlihatKandidatMs <= TOLERANSI_PUTUS_MS) {
            return;
        }
        resetPenahan();
        const pesanKosong =
            analisisTangan.length === 1
                ? "Tahan bentuk huruf lebih jelas (atau tampilkan 2 tangan)"
                : "Tahan bentuk huruf lebih jelas";
        perbaruiProgressDeteksi({ huruf: "-", pesan: pesanKosong, persen: 0 });
        return;
    }

    const huruf = cocok[1].toUpperCase();
    const durasiTargetMs = HURUF_DINAMIS.has(huruf) ? TAHAN_HURUF_DINAMIS_MS : TAHAN_HURUF_MS;
    const keyakinanPct =
        typeof hasilBisindo.isyarat?.keyakinan === "number"
            ? ` · ${Math.round(hasilBisindo.isyarat.keyakinan * 100)}%`
            : "";

    if (huruf !== kandidatHuruf) {
        kandidatHuruf = huruf;
        mulaiTahanMs = waktuMs;
        sudahDikomitPadaTahanIni = false;
    }
    terakhirTerlihatKandidatMs = waktuMs;

    if (sudahDikomitPadaTahanIni) {
        perbaruiProgressDeteksi({
            huruf,
            pesan: `Huruf ${huruf} terisi — ganti isyarat`,
            persen: 100
        });
        return;
    }

    const progres = Math.min(1, (waktuMs - mulaiTahanMs) / durasiTargetMs);
    perbaruiProgressDeteksi({
        huruf,
        pesan: `Tahan huruf ${huruf}...${keyakinanPct}`,
        persen: progres * 100
    });

    if (progres >= 1) {
        sudahDikomitPadaTahanIni = true;
        komitHuruf(huruf);
    }
}

function prosesTanpaTangan() {
    const { harusResetUI } = pelacakBisindo.tanganiKosong();
    if (!harusResetUI) {
        return;
    }
    resetPenahan();
    aturTagTangan("0 Tangan");
    aturStatus("Mencari tangan...", "active");
    perbaruiProgressDeteksi({ huruf: "-", pesan: "Arahkan tangan ke depan kamera", persen: 0 });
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
                console.error("Kesalahan saat memproses frame TTS:", err);
            }
        }
    }
}

function matikanKamera(opsi = {}) {
    penjadwalFrame.henti();
    video?.removeEventListener("loadeddata", mulaiLoopDeteksi);
    kendaliKamera.matikan();
    pelacakBisindo.reset();
    resetPenahan();
    lastTime = -1;
    bersihkanCanvas(ctx, canvas);
    cameraPlaceholder?.classList.remove("hidden");
    aturTombolKamera("Nyalakan Kamera", "btn btn-primary");
    aturStatus(opsi.statusMessage || "AI Siap. Kamera dimatikan.", opsi.statusType || "ready");
    aturTagTangan("0 Tangan");
    perbaruiProgressDeteksi({ huruf: "-", pesan: "Arahkan tangan ke depan kamera", persen: 0 });
}

async function inisialisasiAI() {
    if (isLoadingAI || handLandmarker) {
        return true;
    }
    isLoadingAI = true;
    if (btnKamera) {
        btnKamera.disabled = true;
        btnKamera.textContent = "Menyiapkan kamera...";
    }
    try {
        const hasil = await muatHandLandmarker({
            ctx,
            onStatus: ({ pesan, tipe }) => aturStatus(pesan, tipe)
        });
        handLandmarker = hasil.handLandmarker;
        drawingUtils = hasil.drawingUtils;
        HandLandmarker = hasil.HandLandmarker;
        aturStatus("AI siap digunakan", "ready");
        if (btnKamera) {
            btnKamera.disabled = false;
            btnKamera.textContent = "Nyalakan Kamera";
        }
        return true;
    } catch (err) {
        console.error("Gagal memuat MediaPipe:", err);
        aturStatus("Gagal memuat model deteksi.", "error");
        if (btnKamera) {
            btnKamera.disabled = false;
            btnKamera.textContent = "Coba Muat Ulang";
        }
        return false;
    } finally {
        isLoadingAI = false;
    }
}

btnKamera?.addEventListener("click", async () => {
    if (kendaliKamera.punyaStream()) {
        matikanKamera();
        return;
    }
    if (!handLandmarker) {
        const siap = await inisialisasiAI();
        if (!siap) {
            return;
        }
    }
    await kendaliKamera.nyalakan();
});

hintBtn?.addEventListener("click", () => {
    const hasil = permainan.gunakanHint();
    if (hasil.berubah) {
        catatKeberhasilanEntri(hasil.entriBaruSelesai);
        if (hasil.status === "selesai-semua") {
            putarNada("selesai");
        } else if (hasil.status === "benar") {
            putarNada("benar");
        }
    }
    renderPapan();
});

eraseBtn?.addEventListener("click", () => {
    permainan.hapusKotak();
    renderPapan();
});

soundToggleBtn?.addEventListener("click", () => {
    suaraAktif = !suaraAktif;
    try {
        localStorage.setItem(STORAGE_SUARA_KEY, suaraAktif ? "1" : "0");
    } catch {
        // Abaikan jika penyimpanan lokal diblokir.
    }
    perbaruiTombolSuara();
});

nextLevelBtn?.addEventListener("click", () => {
    const berikut = paketIndex + 1 < PAKET_TTS.length ? paketIndex + 1 : 0;
    gantiPaket(berikut);
});

resetBtn?.addEventListener("click", () => {
    permainan.reset();
    waktuMulaiMainMs = Date.now();
    timerSelesaiMs = null;
    resetPenahan();
    renderPapan();
    mulaiTimer();
});

window.addEventListener("keydown", (event) => {
    const targetTag = event.target?.tagName;
    if (targetTag === "INPUT" || targetTag === "TEXTAREA" || targetTag === "SELECT") {
        return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }
    const key = event.key;
    if (/^[a-yA-Y]$/.test(key)) {
        event.preventDefault();
        komitHuruf(key.toUpperCase());
    } else if (key === "Backspace" || key === "Delete") {
        event.preventDefault();
        permainan.hapusKotak();
        renderPapan();
    } else if (key === "ArrowRight") {
        event.preventDefault();
        permainan.pindahArah(0, 1);
        renderPapan();
    } else if (key === "ArrowLeft") {
        event.preventDefault();
        permainan.pindahArah(0, -1);
        renderPapan();
    } else if (key === "ArrowDown") {
        event.preventDefault();
        permainan.pindahArah(1, 0);
        renderPapan();
    } else if (key === "ArrowUp") {
        event.preventDefault();
        permainan.pindahArah(-1, 0);
        renderPapan();
    }
});

window.addEventListener("pagehide", () => {
    hentikanTimer();
    if (kendaliKamera.punyaStream()) {
        matikanKamera();
    }
    pencatatLatihan?.kirimSekarang({ keepalive: true });
});

perbaruiTombolSuara();
renderPapan();
mulaiTimer();
inisialisasiAI();
