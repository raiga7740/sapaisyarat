import {
    NAMA_JARI,
    buatPelacakStabil,
    formatLabelTangan,
    hitungJari,
    jarak2D,
    pilihTanganUtama,
    tebakIsyarat,
    terjemahkanSisiTangan
} from "./gesture.js";
import { buatPelacakBisindo } from "./bisindo.js";

// MediaPipe dan model dimuat dari CDN eksternal saat runtime, sedangkan frame kamera diproses lokal di browser.
const MEDIAPIPE_BASE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
const HAND_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

let HandLandmarker = null;
let DrawingUtils = null;
let FilesetResolver = null;

const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const btnKamera = document.getElementById("toggleCameraBtn");
const cekNomor = document.getElementById("showNumbersCheckbox");
const placeholder = document.getElementById("cameraPlaceholder");
const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const handTag = document.getElementById("handCountTag");
const gestureName = document.getElementById("gestureName");
const gestureDesc = document.getElementById("gestureDesc");
const fingerCount = document.getElementById("fingerCount");
const btnSuara = document.getElementById("speakResultBtn");
const modeBasicBtn = document.getElementById("modeBasicBtn");
const modeBisindoBtn = document.getElementById("modeBisindoBtn");
const guideBasic = document.getElementById("guideBasic");
const guideBisindo = document.getElementById("guideBisindo");
const fingerPills = Object.fromEntries(
    NAMA_JARI.map((nama) => [nama, document.getElementById(`pill-${nama}`)])
);
const speechDidukung = typeof window !== "undefined" && "speechSynthesis" in window;

let handLandmarker = null;
let drawingUtils = null;
let stream = null;
let animId = null;
let lastTime = -1;
let lastDetectTimestamp = -1;
let isLoadingAI = false;
let isStartingCamera = false;
let modeDeteksi = "dasar";
const pelacakStabil = buatPelacakStabil();
const pelacakBisindo = buatPelacakBisindo();

let lastStatusMessage = statusText.textContent;
let lastStatusType = "";
let lastHandTagText = handTag.textContent;
let lastGestureName = gestureName.textContent;
let lastGestureDesc = gestureDesc.textContent;
let lastFingerCount = fingerCount.textContent;
const lastFingerStates = Object.fromEntries(NAMA_JARI.map((nama) => [nama, false]));
let hasilBisaDibacakan = false;
let suaraIndonesia = null;
let suaraDicek = false;

async function buatHandLandmarker(vision, delegate) {
    return HandLandmarker.createFromOptions(vision, {
        baseOptions: {
            modelAssetPath: HAND_MODEL_URL,
            delegate
        },
        runningMode: "VIDEO",
        numHands: 2
    });
}

async function siapkanAI() {
    if (handLandmarker || isLoadingAI) {
        return;
    }
    isLoadingAI = true;
    btnKamera.disabled = true;
    btnKamera.className = "btn btn-primary";
    btnKamera.textContent = "Memuat AI MediaPipe...";
    aturStatus("Menyiapkan MediaPipe...", "");

    try {
        const visionModule = await import(
            /* @vite-ignore */ `${MEDIAPIPE_BASE_URL}/vision_bundle.mjs`
        );
        ({ FilesetResolver, HandLandmarker, DrawingUtils } = visionModule);
        drawingUtils = new DrawingUtils(ctx);
        const vision = await FilesetResolver.forVisionTasks(`${MEDIAPIPE_BASE_URL}/wasm`);

        try {
            handLandmarker = await buatHandLandmarker(vision, "GPU");
        } catch (gpuErr) {
            console.warn("Delegate GPU gagal, mencoba fallback CPU:", gpuErr);
            handLandmarker = await buatHandLandmarker(vision, "CPU");
        }

        aturStatus("AI Siap. Silakan nyalakan kamera.", "ready");
        btnKamera.textContent = "Nyalakan Kamera";
        btnKamera.disabled = false;
    } catch (err) {
        console.error("Gagal memuat MediaPipe HandLandmarker:", err);
        aturStatus("Gagal memuat AI. Periksa koneksi internet lalu coba lagi.", "error");
        btnKamera.textContent = "Coba Muat AI Lagi";
        btnKamera.disabled = false;
    } finally {
        isLoadingAI = false;
    }
}

btnKamera.addEventListener("click", async () => {
    if (isLoadingAI || isStartingCamera) {
        return;
    }
    if (!handLandmarker) {
        await function aturModeDeteksi(modeBaru) {
    if (modeBaru !== "dasar" && modeBaru !== "bisindo") {
        return;
    }
    modeDeteksi = modeBaru;
    const modeBisindo = modeBaru === "bisindo";

    modeBasicBtn?.classList.toggle("active", !modeBisindo);
    modeBasicBtn?.setAttribute("aria-pressed", String(!modeBisindo));
    modeBisindoBtn?.classList.toggle("active", modeBisindo);
    modeBisindoBtn?.setAttribute("aria-pressed", String(modeBisindo));

    guideBasic?.classList.toggle("hidden", modeBisindo);
    guideBisindo?.classList.toggle("hidden", !modeBisindo);

    pelacakStabil.reset();
    pelacakBisindo.reset();

    if (stream) {
        aturTagTangan("0 Tangan");
        aturStatus("Mencari tangan...", "active");
        tampilkanHasil(
            "Mendeteksi Ulang",
            modeBisindo
                ? "Bentuk huruf BISINDO (1 atau 2 tangan) di depan kamera."
                : "Arahkan tangan untuk mendeteksi gestur kombinasi jari.",
            {},
            false
        );
    } else {
        tampilkanHasil(
            "Menunggu Kamera",
            modeBisindo
                ? "Nyalakan kamera lalu bentuk huruf BISINDO sesuai panduan."
                : "Nyalakan kamera lalu arahkan telapak tangan ke layar.",
            {},
            false
        );
    }
}

modeBasicBtn?.addEventListener("click", () => aturModeDeteksi("dasar"));
modeBisindoBtn?.addEventListener("click", () => aturModeDeteksi("bisindo"));

siapkanAI();
        return;
    }
    if (stream) {
        matikanKamera();
        return;
    }
    await nyalakanKamera();
});

async function nyalakanKamera() {
    if (!window.isSecureContext) {
        aturStatus("Akses kamera membutuhkan HTTPS atau localhost.", "error");
        return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
        aturStatus("Browser ini tidak mendukung akses kamera.", "error");
        return;
    }

    isStartingCamera = true;
    btnKamera.disabled = true;
    btnKamera.textContent = "Menyalakan Kamera...";
    aturStatus("Meminta izin kamera...", "");

    let mediaStream = null;
    try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: "user" },
                width: { ideal: 640 },
                height: { ideal: 480 }
            },
            audio: false
        });

        hentikanTrackStream(stream);
        stream = mediaStream;
        mediaStream.getVideoTracks().forEach((track) => {
            track.addEventListener("ended", tanganiKameraTerputus);
        });

        video.srcObject = mediaStream;
        await video.play();

        if (stream !== mediaStream || mediaStream.getVideoTracks().every((t) => t.readyState === "ended")) {
            tanganiKameraTerputus();
            return;
        }

        placeholder.classList.add("hidden");
        btnKamera.textContent = "Matikan Kamera";
        btnKamera.className = "btn btn-danger";
        aturStatus("Kamera aktif", "active");
        mulaiDeteksiSetelahSiap();
    } catch (err) {
        console.error("Gagal menyalakan kamera:", err);
        hentikanTrackStream(mediaStream);
        if (stream === mediaStream) {
            stream = null;
        }
        video.srcObject = null;
        placeholder.classList.remove("hidden");
        btnKamera.textContent = "Nyalakan Kamera";
        btnKamera.className = "btn btn-primary";

        const infoError = {
            NotAllowedError: "Izin kamera ditolak browser.",
            PermissionDeniedError: "Izin kamera ditolak browser.",
            NotReadableError: "Kamera sedang dipakai aplikasi atau tab lain.",
            TrackStartError: "Kamera sedang dipakai aplikasi atau tab lain.",
            NotFoundError: "Kamera tidak ditemukan pada perangkat.",
            DevicesNotFoundError: "Kamera tidak ditemukan pada perangkat.",
            OverconstrainedError: "Resolusi kamera tidak didukung perangkat.",
            SecurityError: "Akses kamera diblokir oleh kebijakan keamanan browser."
        };
        aturStatus(infoError[err.name] || `Gagal menyalakan kamera (${err.name || "Error"}).`, "error");
    } finally {
        isStartingCamera = false;
        btnKamera.disabled = !handLandmarker;
    }
}

function hentikanTrackStream(targetStream) {
    if (!targetStream) {
        return;
    }
    targetStream.getTracks().forEach((track) => {
        track.removeEventListener("ended", tanganiKameraTerputus);
        track.stop();
    });
}

function tanganiKameraTerputus() {
    if (!stream) {
        return;
    }
    matikanKamera({
        statusMessage: "Kamera terputus atau izin dicabut.",
        statusType: "error",
        gestureTitle: "Kamera Terputus",
        gestureDescription: "Sambungkan kembali kamera atau periksa izin browser, lalu nyalakan ulang."
    });
}

function matikanKamera(opsi = {}) {
    video.removeEventListener("loadeddata", mulaiLoopDeteksi);
    if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
    }
    hentikanTrackStream(stream);
    stream = null;
    lastTime = -1;
    pelacakStabil.reset();
    pelacakBisindo.reset();
    video.srcObject = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    placeholder.classList.remove("hidden");
    btnKamera.textContent = "Nyalakan Kamera";
    btnKamera.className = "btn btn-primary";
    aturTagTangan("0 Tangan");
    aturStatus(opsi.statusMessage || "AI Siap. Kamera dimatikan.", opsi.statusType || "ready");
    tampilkanHasil(
        opsi.gestureTitle || "Menunggu Kamera",
        opsi.gestureDescription || "Nyalakan kamera lalu arahkan tangan ke layar.",
        {},
        false
    );
}

function mulaiDeteksiSetelahSiap() {
    video.removeEventListener("loadeddata", mulaiLoopDeteksi);
    if (video.readyState >= 2 && video.videoWidth > 0) {
        mulaiLoopDeteksi();
    } else {
        video.addEventListener("loadeddata", mulaiLoopDeteksi, { once: true });
    }
}

function mulaiLoopDeteksi() {
    if (!stream || !handLandmarker || animId !== null) {
        return;
    }
    animId = requestAnimationFrame(deteksiFrame);
}

function deteksiFrame() {
    animId = null;
    if (!stream || !handLandmarker) {
        return;
    }

    const tracks = stream.getVideoTracks();
    if (tracks.length === 0 || tracks.every((t) => t.readyState === "ended")) {
        tanganiKameraTerputus();
        return;
    }

    if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        }
        if (video.currentTime !== lastTime) {
            lastTime = video.currentTime;
            const now = Math.floor(performance.now());
            const timestampMs = now > lastDetectTimestamp ? now : lastDetectTimestamp + 1;
            lastDetectTimestamp = timestampMs;

            try {
                const hasil = handLandmarker.detectForVideo(video, timestampMs);
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                if (hasil?.landmarks?.length > 0) {
                    const aspectRatio = canvas.height > 0 ? canvas.width / canvas.height : 1;
                    const handednessList = hasil.handedness ?? hasil.handednesses ?? [];
                    const analisisTangan = hasil.landmarks.map((lm, index) => {
                        const jari = hitungJari(lm, aspectRatio);
                        const isyarat = tebakIsyarat(jari, lm, aspectRatio);
                        const ukuranTelapak = jarak2D(lm[0], lm[9], aspectRatio);
                        const kategori = handednessList[index]?.[0];
                        return {
                            index,
                            lm,
                            jari,
                            isyarat,
                            ukuranTelapak,
                            sisi: terjemahkanSisiTangan(kategori),
                            skorTangan: kategori?.score ?? 0
                        };
                    });

                    const pelacakAktif = modeDeteksi === "bisindo" ? pelacakBisindo : pelacakStabil;
                    const tanganUtama = pilihTanganUtama(analisisTangan, pelacakAktif.dapatkanSisiUtama());
                    const draw = drawingUtils ?? (drawingUtils = new DrawingUtils(ctx));

                    if (modeDeteksi === "bisindo") {
                        const hasilBisindo = pelacakBisindo.perbarui(analisisTangan, aspectRatio);
                        const pakaiDuaTangan = Boolean(hasilBisindo.isyarat?.modeDuaTangan);

                        for (const tangan of analisisTangan) {
                            const disorot = pakaiDuaTangan || tangan.index === hasilBisindo.tanganUtama.index;
                            draw.drawConnectors(tangan.lm, HandLandmarker.HAND_CONNECTIONS, {
                                color: disorot ? "#14b8a6" : "#94a3b8",
                                lineWidth: disorot ? 2.5 : 1.5
                            });
                            if (cekNomor.checked) {
                                gambarNomor(tangan.lm);
                            }
                        }

                        const labelTangan = pakaiDuaTangan
                            ? `${analisisTangan.length} Tangan · Gabungan`
                            : formatLabelTangan(analisisTangan.length, hasilBisindo.tanganUtama.sisi);
                        aturTagTangan(labelTangan);
                        aturStatus("Tangan terdeteksi", "active");

                        if (hasilBisindo.berubah && hasilBisindo.isyarat) {
                            tampilkanHasil(
                                hasilBisindo.isyarat.nama,
                                hasilBisindo.isyarat.desc,
                                hasilBisindo.isyarat.jari,
                                true
                            );
                        }
                    } else {
                        for (const tangan of analisisTangan) {
                            const adalahUtama = tangan.index === tanganUtama.index;
                            draw.drawConnectors(tangan.lm, HandLandmarker.HAND_CONNECTIONS, {
                                color: adalahUtama ? "#14b8a6" : "#94a3b8",
                                lineWidth: adalahUtama ? 2.5 : 1.5
                            });
                            if (cekNomor.checked) {
                                gambarNomor(tangan.lm);
                            }
                        }

                        aturTagTangan(formatLabelTangan(analisisTangan.length, tanganUtama.sisi));
                        aturStatus("Tangan terdeteksi", "active");

                        const hasilStabil = pelacakStabil.perbarui(tanganUtama, aspectRatio);
                        if (hasilStabil.berubah && hasilStabil.isyarat) {
                            tampilkanHasil(
                                hasilStabil.isyarat.nama,
                                hasilStabil.isyarat.desc,
                                hasilStabil.isyarat.jari,
                                true
                            );
                        }
                    }
                } else {
                    const pelacakAktif = modeDeteksi === "bisindo" ? pelacakBisindo : pelacakStabil;
                    const { harusResetUI } = pelacakAktif.tanganiKosong();
                    if (harusResetUI) {
                        aturTagTangan("0 Tangan");
                        aturStatus("Mencari tangan...", "active");
                        tampilkanHasil("Tangan Tidak Terlihat", "Dekatkan telapak tangan ke depan kamera.", {}, false);
                    }
                }
            } catch (err) {
                console.error("Kesalahan saat memproses frame:", err);
            }
        }
    }

    if (stream) {
        animId = requestAnimationFrame(deteksiFrame);
    }
}

window.addEventListener("pagehide", () => {
    if (stream) {
        matikanKamera();
    }
    if (speechDidukung) {
        window.speechSynthesis.cancel();
    }
});

function gambarNomor(landmarks) {
    ctx.font = "600 11px sans-serif";
    ctx.fillStyle = "#fde047";
    landmarks.forEach((pt, i) => {
        ctx.save();
        ctx.translate(pt.x * canvas.width, pt.y * canvas.height);
        // Batalkan scaleX(-1) milik CSS agar angka titik sendi tetap terbaca normal.
        ctx.scale(-1, 1);
        ctx.fillText(String(i), 6, -6);
        ctx.restore();
    });
}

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
        daftar.find((v) => v.lang.toLowerCase() === "id-id") ||
        daftar.find((v) => v.lang.toLowerCase().startsWith("id")) ||
        null;
    perbaruiStatusTombolSuara(hasilBisaDibacakan);
}

function perbaruiStatusTombolSuara(bisaDibacakan) {
    hasilBisaDibacakan = bisaDibacakan;
    if (!btnSuara) {
        return;
    }

    if (!speechDidukung) {
        btnSuara.disabled = true;
        btnSuara.title = "Browser tidak mendukung fitur suara (Web Speech API).";
        return;
    }

    btnSuara.disabled = !bisaDibacakan;
    if (!bisaDibacakan) {
        btnSuara.title = "Tampilkan isyarat tangan terlebih dahulu untuk membacakan hasil.";
    } else if (suaraDicek && !suaraIndonesia) {
        btnSuara.title = "Bacakan hasil isyarat (suara id-ID tidak terpasang, memakai suara bawaan browser).";
    } else {
        btnSuara.title = "Bacakan hasil isyarat dengan suara";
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
            const teks = gestureName.textContent.trim();
            if (!teks) {
                return;
            }
            const ucapan = new SpeechSynthesisUtterance(teks);
            ucapan.lang = suaraIndonesia?.lang || "id-ID";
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
        });
    }
}

function aturTagTangan(teks) {
    if (teks === lastHandTagText) {
        return;
    }
    lastHandTagText = teks;
    handTag.textContent = teks;
}

function aturStatus(pesan, tipe = "") {
    if (pesan === lastStatusMessage && tipe === lastStatusType) {
        return;
    }
    lastStatusMessage = pesan;
    lastStatusType = tipe;
    statusText.textContent = pesan;
    statusDot.className = tipe ? `status-dot ${tipe}` : "status-dot";
}

function tampilkanHasil(nama, desc, jari, bisaDibacakan = false) {
    if (nama !== lastGestureName) {
        lastGestureName = nama;
        gestureName.textContent = nama;
    }
    if (desc !== lastGestureDesc) {
        lastGestureDesc = desc;
        gestureDesc.textContent = desc;
    }

    const jumlahTeks = String(jari.jumlah || 0);
    if (jumlahTeks !== lastFingerCount) {
        lastFingerCount = jumlahTeks;
        fingerCount.textContent = jumlahTeks;
    }

    for (const namaJariItem of NAMA_JARI) {
        const terbuka = Boolean(jari[namaJariItem]);
        if (terbuka !== lastFingerStates[namaJariItem]) {
            lastFingerStates[namaJariItem] = terbuka;
            fingerPills[namaJariItem]?.classList.toggle("open", terbuka);
        }
    }

    perbaruiStatusTombolSuara(bisaDibacakan);
}

function aturModeDeteksi(modeBaru) {
    if (modeBaru !== "dasar" && modeBaru !== "bisindo") {
        return;
    }
    modeDeteksi = modeBaru;
    const modeBisindo = modeBaru === "bisindo";

    modeBasicBtn?.classList.toggle("active", !modeBisindo);
    modeBasicBtn?.setAttribute("aria-pressed", String(!modeBisindo));
    modeBisindoBtn?.classList.toggle("active", modeBisindo);
    modeBisindoBtn?.setAttribute("aria-pressed", String(modeBisindo));

    guideBasic?.classList.toggle("hidden", modeBisindo);
    guideBisindo?.classList.toggle("hidden", !modeBisindo);

    pelacakStabil.reset();
    pelacakBisindo.reset();

    if (stream) {
        aturTagTangan("0 Tangan");
        aturStatus("Mencari tangan...", "active");
        tampilkanHasil(
            "Mendeteksi Ulang",
            modeBisindo
                ? "Bentuk huruf BISINDO (1 atau 2 tangan) di depan kamera."
                : "Arahkan tangan untuk mendeteksi gestur kombinasi jari.",
            {},
            false
        );
    } else {
        tampilkanHasil(
            "Menunggu Kamera",
            modeBisindo
                ? "Nyalakan kamera lalu bentuk huruf BISINDO sesuai panduan."
                : "Nyalakan kamera lalu arahkan telapak tangan ke layar.",
            {},
            false
        );
    }
}

modeBasicBtn?.addEventListener("click", () => aturModeDeteksi("dasar"));
modeBisindoBtn?.addEventListener("click", () => aturModeDeteksi("bisindo"));

siapkanAI();
