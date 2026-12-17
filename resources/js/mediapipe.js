import { PERFORMA } from "./thresholds.js";

export const MEDIAPIPE_VERSI = "0.10.14";
export const MODEL_VERSI = "1";

function bacaMeta(nama) {
    if (typeof document === "undefined") {
        return null;
    }
    return document.querySelector?.(`meta[name="${nama}"]`)?.getAttribute("content") || null;
}

/**
 * Mengembalikan URL dasar aset MediaPipe dan berkas model yang di-self-host.
 * Mengutamakan tag <meta> dari Blade (`asset()`) agar aman di subpath dan punya cache-buster.
 */
export function dapatkanKonfigurasiMediaPipe() {
    const baseUrl = (bacaMeta("mediapipe-base-url") || "/vendor/mediapipe").replace(/\/+$/, "");
    const modelUrl = bacaMeta("mediapipe-model-url") || `/models/hand_landmarker.task?v=${MODEL_VERSI}`;
    return { baseUrl, modelUrl, versi: MEDIAPIPE_VERSI };
}

async function buatInstanceHandLandmarker(HandLandmarker, vision, modelUrl, delegate) {
    return HandLandmarker.createFromOptions(vision, {
        baseOptions: {
            modelAssetPath: modelUrl,
            delegate
        },
        runningMode: "VIDEO",
        numHands: 2
    });
}

/**
 * Memuat MediaPipe HandLandmarker dari aset lokal dengan fallback otomatis GPU -> CPU.
 *
 * @param {object} [opsi]
 * @param {CanvasRenderingContext2D|null} [opsi.ctx]
 * @param {(status: { pesan: string, tipe: string }) => void} [opsi.onStatus]
 * @param {string} [opsi.baseUrl]
 * @param {string} [opsi.modelUrl]
 * @param {string} [opsi.versi]
 * @param {(url: string) => Promise<any>} [opsi.imporModul]
 */
export async function muatHandLandmarker(opsi = {}) {
    const bawaan = dapatkanKonfigurasiMediaPipe();
    const baseUrl = (opsi.baseUrl ?? bawaan.baseUrl).replace(/\/+$/, "");
    const modelUrl = opsi.modelUrl ?? bawaan.modelUrl;
    const versi = opsi.versi ?? bawaan.versi;
    const imporModul = opsi.imporModul ?? ((url) => import(/* @vite-ignore */ url));

    opsi.onStatus?.({ pesan: "Menyiapkan MediaPipe...", tipe: "" });

    const kueriVersi = versi ? `?v=${encodeURIComponent(versi)}` : "";
    const visionModule = await imporModul(`${baseUrl}/vision_bundle.mjs${kueriVersi}`);
    const { FilesetResolver, HandLandmarker, DrawingUtils } = visionModule;

    const drawingUtils = opsi.ctx && DrawingUtils ? new DrawingUtils(opsi.ctx) : null;
    const vision = await FilesetResolver.forVisionTasks(`${baseUrl}/wasm`);

    let handLandmarker;
    try {
        handLandmarker = await buatInstanceHandLandmarker(HandLandmarker, vision, modelUrl, "GPU");
    } catch (gpuErr) {
        console.warn("Delegate GPU gagal, mencoba fallback CPU:", gpuErr);
        handLandmarker = await buatInstanceHandLandmarker(HandLandmarker, vision, modelUrl, "CPU");
    }

    return { handLandmarker, drawingUtils, HandLandmarker };
}

/**
 * Penjadwal loop deteksi video: memakai `requestVideoFrameCallback` bila tersedia
 * (terikat pada frame video baru) dan jatuh ke `requestAnimationFrame` di browser lama,
 * sambil membatasi frekuensi inferensi maksimal ~30 fps.
 */
export function buatPenjadwalFrame({
    video,
    saatFrame,
    intervalMinMs = PERFORMA.intervalInferensiMs,
    now = () => performance.now(),
    reqAF = (cb) => requestAnimationFrame(cb),
    cancelAF = (id) => cancelAnimationFrame(id)
} = {}) {
    const pakaiRVFC = typeof video?.requestVideoFrameCallback === "function";
    let aktif = false;
    let modeSaatIni = null;
    let token = null;
    let terakhirInferensiMs = -1;

    function jadwalkanBerikutnya() {
        if (!aktif) {
            return;
        }
        if (pakaiRVFC) {
            modeSaatIni = "rvfc";
            token = video.requestVideoFrameCallback(tanganiFrame);
        } else {
            modeSaatIni = "raf";
            token = reqAF(tanganiFrame);
        }
    }

    function tanganiFrame() {
        token = null;
        if (!aktif) {
            return;
        }
        const waktuSekarang = now();
        if (terakhirInferensiMs < 0 || waktuSekarang - terakhirInferensiMs >= intervalMinMs) {
            terakhirInferensiMs = waktuSekarang;
            saatFrame(waktuSekarang);
        }
        if (aktif) {
            jadwalkanBerikutnya();
        }
    }

    return {
        mulai() {
            if (aktif) {
                return;
            }
            aktif = true;
            terakhirInferensiMs = -1;
            jadwalkanBerikutnya();
        },
        henti() {
            aktif = false;
            if (token !== null) {
                if (modeSaatIni === "rvfc" && typeof video?.cancelVideoFrameCallback === "function") {
                    video.cancelVideoFrameCallback(token);
                } else {
                    cancelAF(token);
                }
                token = null;
            }
            modeSaatIni = null;
            terakhirInferensiMs = -1;
        },
        sedangBerjalan: () => aktif,
        pakaiRVFC: () => pakaiRVFC
    };
}
