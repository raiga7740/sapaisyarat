import { buatPerekam, REKAMAN, validasiRekaman } from "./rekaman.js";
import { evaluasiRekaman } from "./evaluasi.js";
import { ambilElemenLab, buatUiLab } from "./ui.js";
import { buatKendaliKamera, streamSudahMati } from "./kamera.js";
import { bersihkanCanvas, gambarTangan, rasioTampilan, sinkronkanUkuranCanvas } from "./renderer.js";
import { hitungJari, jarak2D, tebakIsyarat, terjemahkanSisiTangan } from "./gesture.js";
import { buatPenjadwalFrame, muatHandLandmarker } from "./mediapipe.js";

/**
 * Halaman alat rekam landmark (/lab/rekaman).
 *
 * Tujuan: mengumpulkan pose tangan nyata dari kamera pengguna sebagai berkas JSON
 * untuk menggantikan fixture sintetis di unit test.
 */

const elemen = ambilElemenLab();
const { video, canvas, btnKamera, cekNomor } = elemen;
const ctx = canvas?.getContext("2d") ?? null;
const ui = buatUiLab(elemen);

const inputLabel = document.getElementById("labelRekaman");
const btnRekam = document.getElementById("mulaiRekamBtn");
const btnSimpan = document.getElementById("simpanRekamanBtn");
const btnSimpanAkun = document.getElementById("simpanAkunBtn");
const btnUlang = document.getElementById("ulangRekamBtn");
const infoFrame = document.getElementById("infoFrame");
const infoAkurasi = document.getElementById("infoAkurasi");
const infoValidasi = document.getElementById("infoValidasi");
const metaCsrf = document.querySelector?.('meta[name="csrf-token"]');
const metaEndpoint = document.querySelector?.('meta[name="recordings-endpoint"]');

let HandLandmarker = null;

let handLandmarker = null;
let drawingUtils = null;
let lastTime = -1;
let lastDetectTimestamp = -1;
let isLoadingAI = false;
let perekam = null;
let jumlahFrame = 0;

const kendaliKamera = buatKendaliKamera({
    video,
    mediaDevices: globalThis.navigator?.mediaDevices,
    onStatus: ({ pesan, tipe }) => ui.aturStatus(pesan, tipe),
    onStreamAktif: () => {
        ui.tampilkanPlaceholder(false);
        ui.aturTombolKamera("Matikan Kamera", "btn btn-danger");
        ui.aturStatus("Kamera aktif", "active");
        mulaiLoopDeteksi();
    },
    onTerputus: ({ statusMessage, statusType }) => {
        hentikan();
        ui.aturStatus(statusMessage, statusType);
    }
});

function aturInfoRekam() {
    if (!infoFrame) {
        return;
    }
    if (!perekam) {
        infoFrame.textContent = "Belum merekam";
        if (btnSimpan) {
            btnSimpan.disabled = true;
        }
        if (btnSimpanAkun) {
            btnSimpanAkun.disabled = true;
        }
        return;
    }
    const bagian = `${perekam.jumlahFrame()} / ${perekam.batasFrame()} frame`;
    const status = perekam.penuh() ? "penuh" : perekam.cukup() ? "siap disimpan" : `minimal ${REKAMAN.minFrame}`;
    infoFrame.textContent = `${bagian} · ${status}`;
    if (btnSimpan) {
        btnSimpan.disabled = !perekam.cukup();
    }
    if (btnSimpanAkun) {
        btnSimpanAkun.disabled = !perekam.cukup();
    }
}

function tampilkanAkurasi(data) {
    if (!infoAkurasi) {
        return;
    }
    const frames = data.frames.map((f) => ({
        lm: f.lm.map((p) => ({ x: p[0], y: p[1], z: p[2] })),
        lm2: f.tangan2 ? f.tangan2.map((p) => ({ x: p[0], y: p[1], z: p[2] })) : null,
        sisi: f.sisi,
        skorTangan: f.skorTangan
    }));
    const hasil = evaluasiRekaman(frames, data.label, "bisindo", data.aspekRasio ?? 1);
    const persen = (n) => `${Math.round(n * 100)}%`;
    infoAkurasi.textContent = `Akurasi frame ini: ${persen(hasil.akurasiTerhadapDiterima)} (${hasil.benar}/${hasil.total} benar, ${hasil.ditolak} ditolak)`;
}

async function muatAI() {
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
        ui.aturStatus("AI Siap. Nyalakan kamera untuk merekam.", "ready");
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
        await muatAI();
        if (!handLandmarker) {
            return;
        }
    }
    if (kendaliKamera.punyaStream()) {
        hentikan();
        return;
    }
    ui.kunciTombolKamera(true);
    ui.aturTombolKamera("Menyalakan Kamera...", "btn btn-primary");
    const hasil = await kendaliKamera.nyalakan();
    if (!hasil.ok) {
        ui.tampilkanPlaceholder(true);
        ui.aturTombolKamera("Nyalakan Kamera", "btn btn-primary");
    }
    ui.kunciTombolKamera(!handLandmarker);
});

function hentikan() {
    penjadwalFrame.henti();
    kendaliKamera.matikan();
    lastTime = -1;
    perekam = null;
    bersihkanCanvas(ctx, canvas);
    ui.tampilkanPlaceholder(true);
    ui.aturTombolKamera("Nyalakan Kamera", "btn btn-primary");
    ui.aturTagTangan("0 Tangan");
    ui.aturStatus("AI Siap. Kamera dimatikan.", "ready");
    aturInfoRekam();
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

    if (video && video.readyState >= 2 && video.videoWidth > 0) {
        sinkronkanUkuranCanvas(canvas, video);
        if (video.currentTime !== lastTime) {
            lastTime = video.currentTime;
            const now = Math.floor(performance.now());
            const timestampMs = now > lastDetectTimestamp ? now : lastDetectTimestamp + 1;
            lastDetectTimestamp = timestampMs;

            try {
                const hasil = handLandmarker.detectForVideo(video, timestampMs);
                bersihkanCanvas(ctx, canvas);
                const aspek = rasioTampilan(canvas, video);

                if (hasil?.landmarks?.length > 0) {
                    const handedness = hasil.handedness ?? hasil.handednesses ?? [];
                    const analisis = hasil.landmarks.map((lm, index) => {
                        const jari = hitungJari(lm, aspek);
                        return {
                            index,
                            lm,
                            jari,
                            isyarat: tebakIsyarat(jari, lm, aspek),
                            ukuranTelapak: jarak2D(lm[0], lm[9], aspek),
                            sisi: terjemahkanSisiTangan(handedness[index]?.[0]),
                            skorTangan: handedness[index]?.[0]?.score ?? 0
                        };
                    });

                    gambarTangan({
                        ctx,
                        canvas,
                        analisisTangan: analisis,
                        drawingUtils,
                        koneksi: HandLandmarker.HAND_CONNECTIONS,
                        adalahUtama: () => true,
                        tampilkanNomor: Boolean(cekNomor?.checked)
                    });
                    ui.aturTagTangan(`${analisis.length} Tangan`);

                    if (perekam && !perekam.penuh()) {
                        const jumlah = perekam.tambah({
                            waktu: timestampMs,
                            landmark: analisis[0].lm,
                            landmarkKedua: analisis[1]?.lm ?? null,
                            sisi: [analisis[0].sisi, analisis[1]?.sisi],
                            skorTangan: [analisis[0].skorTangan, analisis[1]?.skorTangan]
                        });
                        if (jumlah !== jumlahFrame) {
                            jumlahFrame = jumlah;
                            aturInfoRekam();
                        }
                    }
                } else {
                    ui.aturTagTangan("0 Tangan");
                }
            } catch (err) {
                console.error("Kesalahan saat memproses frame:", err);
            }
        }
    }
}

btnRekam?.addEventListener("click", () => {
    const label = inputLabel?.value?.trim() ?? "";
    if (label === "") {
        ui.aturStatus("Isi label isyarat dulu sebelum merekam.", "error");
        return;
    }
    if (!kendaliKamera.punyaStream()) {
        ui.aturStatus("Nyalakan kamera dulu sebelum merekam.", "error");
        return;
    }
    perekam = buatPerekam({ label, aspekRasio: rasioTampilan(canvas, video) });
    jumlahFrame = 0;
    if (infoAkurasi) {
        infoAkurasi.textContent = "";
    }
    ui.aturStatus(`Merekam "${label}"... tahan pose sampai frame penuh.`, "active");
    aturInfoRekam();
});

btnUlang?.addEventListener("click", () => {
    perekam = null;
    jumlahFrame = 0;
    if (infoAkurasi) {
        infoAkurasi.textContent = "";
    }
    ui.aturStatus("Rekaman dibuang. Siap merekam ulang.", "ready");
    aturInfoRekam();
});

btnSimpan?.addEventListener("click", () => {
    if (!perekam || !perekam.cukup()) {
        return;
    }
    const data = perekam.selesai();
    const { valid, kesalahan } = validasiRekaman(data);
    if (!valid) {
        ui.aturStatus(`Rekaman belum valid: ${kesalahan[0]}`, "error");
        if (infoValidasi) {
            infoValidasi.textContent = kesalahan.join("; ");
        }
        return;
    }

    tampilkanAkurasi(data);
    if (infoValidasi) {
        infoValidasi.textContent = "Rekaman valid dan siap dipakai sebagai fixture test.";
    }

    const aman = data.label.replace(/[^a-zA-Z0-9_-]+/g, "-").toLowerCase();
    const nama = `rekaman-${aman}-${Date.now()}.json`;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = url;
    tautan.download = nama;
    tautan.click();
    URL.revokeObjectURL(url);
    ui.aturStatus(`Berkas ${nama} diunduh. Simpan ke tests/fixtures/rekaman/.`, "ready");
});

btnSimpanAkun?.addEventListener("click", async () => {
    if (!perekam || !perekam.cukup()) {
        return;
    }
    const data = perekam.selesai();
    const { valid, kesalahan } = validasiRekaman(data);
    if (!valid) {
        ui.aturStatus(`Rekaman belum valid: ${kesalahan[0]}`, "error");
        return;
    }
    const csrf = metaCsrf?.getAttribute("content");
    const endpoint = metaEndpoint?.getAttribute("content");
    if (!csrf || !endpoint) {
        ui.aturStatus("Simpan ke akun butuh login. Silakan masuk terlebih dahulu.", "error");
        return;
    }

    btnSimpanAkun.disabled = true;
    ui.aturStatus("Menyimpan rekaman ke akun...", "active");
    try {
        const respons = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-CSRF-TOKEN": csrf
            },
            body: JSON.stringify({
                label: data.label,
                source: data.sumber,
                data
            })
        });
        if (!respons.ok) {
            const pesanBawaan = {
                401: "Sesi akun berakhir. Masuk kembali untuk menyimpan ke akun.",
                413: "Ukuran rekaman melebihi batas penyimpanan akun.",
                419: "Sesi akun berakhir. Unduh rekaman sebelum memuat ulang halaman.",
                422: "Format rekaman tidak dapat disimpan ke akun.",
                429: "Terlalu banyak percobaan menyimpan rekaman. Tunggu sebentar lalu coba lagi."
            };
            let pesan = pesanBawaan[respons.status] ?? "Rekaman gagal disimpan ke akun.";
            try {
                const galat = await respons.json();
                const pertama = galat.errors ? Object.values(galat.errors)[0]?.[0] : galat.message;
                if (pertama && [409, 413, 422, 429].includes(respons.status)) {
                    pesan = pertama;
                }
            } catch {
                // Respons bukan JSON, pakai pesan bawaan.
            }
            ui.aturStatus(`${pesan} Anda masih bisa mengunduh JSON.`, "error");
            btnSimpanAkun.disabled = false;
            return;
        }
        const hasil = await respons.json();
        ui.aturStatus(`Rekaman "${hasil.label}" tersimpan di akun (id ${hasil.id}).`, "ready");
        if (infoValidasi) {
            infoValidasi.textContent = "Tersimpan di akun. Lihat di Dashboard.";
        }
    } catch (err) {
        console.error("Gagal menyimpan rekaman ke akun:", err);
        ui.aturStatus("Gagal menghubungi server. Anda masih bisa mengunduh JSON.", "error");
        btnSimpanAkun.disabled = false;
    }
});

window.addEventListener("pagehide", () => {
    if (kendaliKamera.punyaStream()) {
        hentikan();
    }
});

aturInfoRekam();
muatAI();
