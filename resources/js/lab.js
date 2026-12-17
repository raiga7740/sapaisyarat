// MediaPipe dimuat dari CDN saat runtime, bukan dibundel Vite.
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
const namaJari = ["jempol", "telunjuk", "tengah", "manis", "kelingking"];

let handLandmarker = null;
let stream = null;
let animId = null;
let lastTime = -1;

async function siapkanAI() {
    try {
        const visionModule = await import(
            /* @vite-ignore */ "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs"
        );
        ({ FilesetResolver, HandLandmarker, DrawingUtils } = visionModule);
        const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task",
                delegate: "GPU"
            },
            runningMode: "VIDEO",
            numHands: 2
        });
        aturStatus("AI Siap. Silakan nyalakan kamera.", "ready");
        btnKamera.textContent = "Nyalakan Kamera";
        btnKamera.disabled = false;
    } catch (err) {
        aturStatus("Gagal memuat AI. Periksa koneksi internet.", "error");
    }
}

btnKamera.addEventListener("click", async () => {
    if (stream) return matikanKamera();
    if (!navigator.mediaDevices?.getUserMedia) {
        return aturStatus("Buka lewat http://localhost:8000 agar kamera diizinkan.", "error");
    }
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
        video.srcObject = stream;
        await video.play();
        placeholder.classList.add("hidden");
        btnKamera.textContent = "Matikan Kamera";
        btnKamera.className = "btn btn-danger";
        aturStatus("Kamera aktif", "active");
        if (video.readyState >= 2) deteksiFrame(); else video.onloadeddata = deteksiFrame;
    } catch (err) {
        const infoError = { NotAllowedError: "Izin kamera ditolak browser.", NotReadableError: "Kamera sedang dipakai aplikasi/tab lain.", NotFoundError: "Kamera tidak ditemukan." };
        aturStatus(infoError[err.name] || `Gagal menyalakan kamera (${err.name}).`, "error");
    }
});

function matikanKamera() {
    cancelAnimationFrame(animId);
    stream.getTracks().forEach((t) => t.stop());
    stream = null;
    video.srcObject = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    placeholder.classList.remove("hidden");
    btnKamera.textContent = "Nyalakan Kamera";
    btnKamera.className = "btn btn-primary";
    handTag.textContent = "0 Tangan";
    aturStatus("AI Siap. Kamera dimatikan.", "ready");
    tampilkanHasil("Menunggu Kamera", "Nyalakan kamera lalu arahkan tangan ke layar.", {});
}

function deteksiFrame() {
    if (!stream) return;
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
    }
    if (video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        const hasil = handLandmarker.detectForVideo(video, performance.now());
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (hasil.landmarks.length > 0) {
            handTag.textContent = `${hasil.landmarks.length} Tangan`;
            aturStatus("Tangan terdeteksi", "active");
            const draw = new DrawingUtils(ctx);
            for (const Lm of hasil.landmarks) {
                draw.drawConnectors(Lm, HandLandmarker.HAND_CONNECTIONS, { color: "#14b8a6", lineWidth: 2 });
                if (cekNomor.checked) gambarNomor(Lm);
            }
            const jari = hitungJari(hasil.landmarks[0]);
            const { nama, desc } = tebakIsyarat(jari, hasil.landmarks[0]); tampilkanHasil(nama, desc, jari);
        } else {
            handTag.textContent = "0 Tangan";
            aturStatus("Mencari tangan...", "active");
            tampilkanHasil("Tangan Tidak Terlihat", "Dekatkan telapak tangan ke depan kamera.", {});
        }
    }
    animId = requestAnimationFrame(deteksiFrame);
}

function gambarNomor(Landmarks) {
    ctx.font = "600 11px sans-serif";
    ctx.fillStyle = "#fde047";
    Landmarks.forEach((pt, i) => {
        ctx.save();
        ctx.translate(pt.x * canvas.width, pt.y * canvas.height);
        ctx.scale(-1, 1);
        ctx.fillText(String(i), 6, -6);
        ctx.restore();
    });
}

function hitungJari(Lm) {
    const jempol = Math.hypot(Lm[4].x - Lm[17].x, Lm[4].y - Lm[17].y) > Math.hypot(Lm[3].x - Lm[17].x, Lm[3].y - Lm[17].y) * 1.15;
    const telunjuk = Lm[8].y < Lm[6].y;
    const tengah = Lm[12].y < Lm[10].y;
    const manis = Lm[16].y < Lm[14].y;
    const kelingking = Lm[20].y < Lm[18].y;
    const jumlah = [jempol, telunjuk, tengah, manis, kelingking].filter(Boolean).length;
    return { jempol, telunjuk, tengah, manis, kelingking, jumlah };
}

function tebakIsyarat(jari, Lm) {
    if (jari.jumlah === 5) return { nama: "Halo", desc: "Semua 5 jari terbuka lurus untuk menyapa." };
    if (jari.jempol && jari.jumlah === 1 && Lm[4].y < Lm[3].y) return { nama: "Bagus", desc: "Jempol (titik 4) mengarah ke atas." };
    return { nama: `${jari.jumlah} Jari Terbuka`, desc: "Coba buka 5 jari (Halo) atau acungkan jempol (Bagus)." };
}

// Bacakan teks hasil isyarat menggunakan Web Speech API berbahasa Indonesia.
if (btnSuara) {
    if (!("speechSynthesis" in window)) {
        btnSuara.disabled = true;
        btnSuara.title = "Browser tidak mendukung fitur suara (Web Speech API).";
    } else {
        btnSuara.addEventListener("click", () => {
            const teks = gestureName.textContent.trim();
            if (!teks) return;
            const ucapan = new SpeechSynthesisUtterance(teks);
            ucapan.lang = "id-ID";
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(ucapan);
        });
    }
}

function aturStatus(pesan, tipe) {
    statusText.textContent = pesan;
    statusDot.className = tipe ? `status-dot ${tipe}` : "status-dot";
}

function tampilkanHasil(nama, desc, jari) {
    gestureName.textContent = nama;
    gestureDesc.textContent = desc;
    fingerCount.textContent = String(jari.jumlah || 0);
    namaJari.forEach((k) => document.getElementById(`pill-${k}`).classList.toggle("open", Boolean(jari[k])));
}

siapkanAI();
