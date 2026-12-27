/**
 * Test regresi untuk resources/js/lab.js sebagai modul glue.
 *
 * Fokus: bug yang pernah terjadi (tombol retry kamera hanya bekerja pada klik
 * kedua) tidak boleh kembali. MediaPipe ditiru lewat modul lokal.
 */
import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { DAFTAR_ID_LAB, buatElemenPalsu } from "../support/dom-palsu.js";

const AKAR = path.resolve(import.meta.dirname, "../..");
const SUMBER_LAB = path.join(AKAR, "resources/js/lab.js");

/**
 * Menyiapkan DOM palsu sesuai markup lab.blade.php, lalu mengimpor lab.js
 * dengan URL MediaPipe dialihkan ke modul tiruan.
 */
function siapkanLab({ gagalSekali = true, direktoriKerja, search = "", denganAkun = false } = {}) {
    const elemen = new Map(DAFTAR_ID_LAB.map((id) => [id, buatElemenPalsu(id)]));
    for (const id of [
        "quizTarget",
        "quizPrompt",
        "quizMotionGuide",
        "quizFeedback",
        "practiceSyncStatus",
        "addSentenceBtn",
        "quizScore",
        "quizReference",
        "quizReferenceImage",
        "quizAutoNext",
        "startQuizBtn",
        "nextQuizBtn"
    ]) {
        elemen.set(id, buatElemenPalsu(id));
    }
    elemen.get("quizReferenceImage").dataset = { imageBase: "/images/bisindo" };
    elemen.get("quizMotionGuide").dataset = {};
    elemen.get("quizAutoNext").checked = true;
    const btn = elemen.get("toggleCameraBtn");
    btn.textContent = "Memuat AI MediaPipe...";
    btn.disabled = true;

    const dir = direktoriKerja;
    const tiruan = path.join(dir, "cdn-tiruan");
    fs.mkdirSync(tiruan, { recursive: true });
    const urlTiruan = pathToFileURL(tiruan).href;

    globalThis.document = {
        getElementById: (id) => elemen.get(id) ?? null,
        querySelector: (selector) => {
            if (selector === 'meta[name="mediapipe-base-url"]') {
                return { getAttribute: () => urlTiruan };
            }
            if (selector === 'meta[name="mediapipe-model-url"]') {
                return { getAttribute: () => "tiruan.task" };
            }
            if (denganAkun && selector === 'meta[name="csrf-token"]') {
                return { getAttribute: () => "token-uji" };
            }
            if (denganAkun && selector === 'meta[name="practice-events-endpoint"]') {
                return { getAttribute: () => "/practice-events" };
            }
            return null;
        },
        addEventListener: () => {}
    };
    globalThis.location = { search };
    globalThis.window = {
        isSecureContext: true,
        addEventListener: () => {},
        removeEventListener: () => {}
    };
    let frameBerikutnya;
    globalThis.requestAnimationFrame = (callback) => {
        frameBerikutnya = callback;
        return 1;
    };
    globalThis.cancelAnimationFrame = () => {};

    let jumlahGetUserMedia = 0;
    const buatTrackBaru = () => {
        const track = {
            readyState: "live",
            addEventListener: () => {},
            removeEventListener: () => {},
            stop: () => {
                track.readyState = "ended";
            }
        };
        return track;
    };
    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: {
            mediaDevices: {
                getUserMedia: async () => {
                    jumlahGetUserMedia += 1;
                    const track = buatTrackBaru();
                    return { getVideoTracks: () => [track], getTracks: () => [track] };
                }
            }
        }
    });

    // Impor relatif diarahkan ke sumber asli supaya modul tidak perlu disalin.
    const sumber = fs
        .readFileSync(SUMBER_LAB, "utf8")
        .replace(
            /from "\.\/(gesture|bisindo|kamera|ui|renderer|mediapipe|preferensi|statistik|kuis)\.js"/g,
            (_, nama) => {
                const url = pathToFileURL(path.join(AKAR, `resources/js/${nama}.js`)).href;
                return `from ${JSON.stringify(url)}`;
            }
        );
    fs.writeFileSync(
        path.join(tiruan, "vision_bundle.mjs"),
        `export class FilesetResolver {
            static async forVisionTasks() {
                if (globalThis.__gagalSekali && !globalThis.__sudahGagal) {
                    globalThis.__sudahGagal = true;
                    throw new Error("tiruan: CDN gagal");
                }
                return { wasm: true };
            }
        }
        export class HandLandmarker {
            static HAND_CONNECTIONS = [];
            static async createFromOptions() {
                return { detectForVideo: () => ({ landmarks: globalThis.__landmarkFrame, handedness: [] }) };
            }
        }
        export class DrawingUtils {
            drawConnectors() {}
        }
        `
    );

    globalThis.__gagalSekali = gagalSekali;
    globalThis.__sudahGagal = false;
    globalThis.__landmarkFrame = [];

    const jalurUji = path.join(dir, "lab-uji.mjs");
    fs.writeFileSync(jalurUji, sumber);

    return {
        elemen,
        jalurUji,
        hitungGetUserMedia: () => jumlahGetUserMedia,
        kirimFrame(landmark) {
            globalThis.__landmarkFrame = landmark;
            elemen.get("webcam").currentTime += 1 / 30;
            frameBerikutnya();
        }
    };
}

const direktoriDibuat = [];

function direktoriSementara() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lab-uji-"));
    direktoriDibuat.push(dir);
    return dir;
}

after(() => {
    for (const dir of direktoriDibuat) {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("klik kamera sekali langsung menyala meski pemuatan AI pertama gagal", async () => {
    const dir = direktoriSementara();
    const { elemen, jalurUji, hitungGetUserMedia } = siapkanLab({ gagalSekali: true, direktoriKerja: dir });
    const btn = elemen.get("toggleCameraBtn");

    await import(pathToFileURL(jalurUji).href);
    await new Promise((r) => setTimeout(r, 50));

    assert.equal(btn.textContent, "Coba Muat AI Lagi", "pemuatan pertama memang harus gagal");
    assert.equal(btn.disabled, false, "tombol retry harus bisa diklik");
    assert.equal(hitungGetUserMedia(), 0);

    const handler = btn.daftarHandler("click");
    assert.equal(handler.length, 1, "handler kamera tidak boleh terdaftar berulang");

    await handler[0]();
    await new Promise((r) => setTimeout(r, 50));

    assert.equal(hitungGetUserMedia(), 1, "satu klik harus langsung menyalakan kamera");
    assert.equal(btn.textContent, "Matikan Kamera");
    assert.equal(elemen.get("cameraPlaceholder").classList.contains("hidden"), true);
});

test("klik berulang tidak menggandakan listener mode atau panggilan aturMode", async () => {
    const dir = direktoriSementara();
    const { elemen, jalurUji, hitungGetUserMedia } = siapkanLab({ gagalSekali: true, direktoriKerja: dir });
    const btn = elemen.get("toggleCameraBtn");

    await import(pathToFileURL(jalurUji).href);
    await new Promise((r) => setTimeout(r, 50));

    const handler = btn.daftarHandler("click");
    assert.equal(handler.length, 1, "handler kamera hanya satu");

    await handler[0]();
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(hitungGetUserMedia(), 1, "klik pertama menyalakan kamera");

    await handler[0]();
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(btn.textContent, "Nyalakan Kamera", "klik kedua mematikan kamera");
    assert.equal(hitungGetUserMedia(), 1, "mematikan kamera tidak meminta getUserMedia lagi");

    await handler[0]();
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(hitungGetUserMedia(), 2, "klik ketiga menyalakan kamera kembali");
    assert.equal(btn.textContent, "Matikan Kamera");

    const modeBtn = elemen.get("modeBasicBtn");
    assert.equal(modeBtn.daftarHandler("click").length, 1, "listener mode tidak boleh bertambah");

    const sebelumToggle = modeBtn.catatan.toggle;
    modeBtn.daftarHandler("click")[0]();
    assert.equal(modeBtn.catatan.toggle - sebelumToggle, 1, "klik mode menyentuh satu class pada tombol itu sendiri");
    assert.equal(modeBtn.daftarHandler("click").length, 1, "listener mode tidak bertambah setelah dipakai");
});

test("status dan tombol kembali ke keadaan siap setelah kamera dimatikan", async () => {
    const dir = direktoriSementara();
    const { elemen, jalurUji } = siapkanLab({ gagalSekali: false, direktoriKerja: dir });
    const btn = elemen.get("toggleCameraBtn");

    await import(pathToFileURL(jalurUji).href);
    await new Promise((r) => setTimeout(r, 50));

    assert.equal(btn.textContent, "Nyalakan Kamera");
    await btn.daftarHandler("click")[0]();
    await new Promise((r) => setTimeout(r, 50));
    assert.equal(btn.textContent, "Matikan Kamera");

    await btn.daftarHandler("click")[0]();
    await new Promise((r) => setTimeout(r, 50));

    assert.equal(btn.textContent, "Nyalakan Kamera");
    assert.equal(btn.className, "btn btn-primary");
    assert.equal(elemen.get("handCountTag").textContent, "0 Tangan");
    assert.match(elemen.get("statusText").textContent, /Kamera dimatikan|AI Siap/);
    assert.equal(elemen.get("cameraPlaceholder").classList.contains("hidden"), false);
});

test("tautan latihan memilih huruf dan referensi yang sama tanpa membuka kamera", async () => {
    const { elemen, jalurUji, hitungGetUserMedia } = siapkanLab({
        gagalSekali: false,
        direktoriKerja: direktoriSementara(),
        search: "?huruf=l"
    });
    await import(pathToFileURL(jalurUji).href);

    assert.equal(elemen.get("modeBisindoBtn").classList.contains("active"), true);
    assert.equal(elemen.get("quizTarget").textContent, "Huruf L");
    assert.equal(elemen.get("quizReference").hidden, false);
    assert.equal(elemen.get("quizReferenceImage").src, "/images/bisindo/l.png");
    assert.equal(elemen.get("quizAutoNext").checked, false);
    assert.equal(hitungGetUserMedia(), 0);

    elemen.get("startQuizBtn").daftarHandler("click")[0]();
    assert.equal(elemen.get("quizTarget").textContent, "Huruf L");

    elemen.get("nextQuizBtn").daftarHandler("click")[0]();
    const targetBerikutnya = elemen.get("quizTarget").textContent;
    assert.match(targetBerikutnya, /^Huruf [A-Y]$/);
    assert.notEqual(targetBerikutnya, "Huruf L");
    assert.equal(
        elemen.get("quizReferenceImage").src,
        `/images/bisindo/${targetBerikutnya.slice(-1).toLowerCase()}.png`
    );

    elemen.get("modeBasicBtn").daftarHandler("click")[0]();
    assert.equal(elemen.get("quizReference").hidden, true);
});

test("tautan ke huruf di luar cakupan memakai mode Lab biasa", async () => {
    const { elemen, jalurUji } = siapkanLab({
        gagalSekali: false,
        direktoriKerja: direktoriSementara(),
        search: "?huruf=Z"
    });
    await import(pathToFileURL(jalurUji).href);

    assert.equal(elemen.get("modeBasicBtn").classList.contains("active"), true);
    assert.equal(elemen.get("quizReference").hidden, true);
    assert.equal(elemen.get("quizAutoNext").checked, true);
});

test("panduan gerak mengikuti target dinamis dan dikosongkan saat berpindah ke mode dasar", async () => {
    const { elemen, jalurUji } = siapkanLab({
        gagalSekali: false,
        direktoriKerja: direktoriSementara(),
        search: "?huruf=R"
    });
    await import(pathToFileURL(jalurUji).href);

    assert.equal(elemen.get("quizMotionGuide").dataset.huruf, "R");

    elemen.get("modeBasicBtn").daftarHandler("click")[0]();
    assert.equal(elemen.get("quizMotionGuide").dataset.huruf, "");
});

test("Lab memberi panduan dua tangan dan menghapus hasil lama saat pose tidak dikenali", async (t) => {
    const { elemen, jalurUji, kirimFrame } = siapkanLab({
        gagalSekali: false,
        direktoriKerja: direktoriSementara(),
        search: "?huruf=A"
    });
    let waktu = 0;
    t.mock.method(performance, "now", () => waktu);
    const rekaman = JSON.parse(fs.readFileSync(path.join(AKAR, "tests/fixtures/rekaman/contoh-huruf-c.json"), "utf8"));
    const poseC = rekaman.frames[0].lm.map(([x, y, z]) => ({ x, y, z }));
    const poseTidakDikenali = poseC.map(() => ({ x: 0.5, y: 0.5, z: 0 }));
    function kirim(landmark, jeda = 40) {
        waktu += jeda;
        kirimFrame(landmark);
    }

    await import(pathToFileURL(jalurUji).href);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await elemen.get("toggleCameraBtn").daftarHandler("click")[0]();

    assert.equal(elemen.get("quizPrompt").textContent, "Gunakan kedua tangan untuk target ini.");
    kirim([]);
    assert.equal(elemen.get("gestureName").textContent, "Tangan tidak terlihat");
    assert.equal(elemen.get("addSentenceBtn").disabled, true);

    kirim([poseC], 450);
    assert.match(elemen.get("quizPrompt").textContent, /Baru satu tangan terlihat/);
    assert.equal(elemen.get("gestureName").textContent, "Pose belum stabil");
    kirim([poseC]);
    assert.equal(elemen.get("gestureName").textContent, "Huruf C");
    assert.equal(elemen.get("quizFeedback").textContent, "Percobaan terakhir: Huruf C. Target: Huruf A.");
    assert.equal(elemen.get("addSentenceBtn").disabled, false);

    kirim([poseTidakDikenali]);
    assert.equal(elemen.get("gestureName").textContent, "Huruf C");
    kirim([poseTidakDikenali], 450);
    assert.equal(elemen.get("gestureName").textContent, "Isyarat belum dikenali");
    assert.equal(elemen.get("addSentenceBtn").disabled, true);
    assert.equal(elemen.get("quizScore").textContent, "0 / 1 benar");

    await elemen.get("toggleCameraBtn").daftarHandler("click")[0]();
    assert.equal(elemen.get("quizPrompt").textContent, "Gunakan kedua tangan untuk target ini.");
});

test("Lab hanya mengirim satu jawaban untuk pose benar yang bertahan di beberapa frame", async (t) => {
    const { elemen, jalurUji, kirimFrame } = siapkanLab({
        gagalSekali: false,
        direktoriKerja: direktoriSementara(),
        search: "?huruf=C",
        denganAkun: true
    });
    let waktu = 0;
    const jawabanTerkirim = [];
    t.mock.method(performance, "now", () => waktu);
    t.mock.method(globalThis, "fetch", async (url, opsi) => {
        assert.equal(url, "/practice-events");
        jawabanTerkirim.push(...JSON.parse(opsi.body).events);
        return { ok: true };
    });
    const rekaman = JSON.parse(fs.readFileSync(path.join(AKAR, "tests/fixtures/rekaman/contoh-huruf-c.json"), "utf8"));
    const poseC = rekaman.frames[0].lm.map(([x, y, z]) => ({ x, y, z }));

    await import(pathToFileURL(jalurUji).href);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await elemen.get("toggleCameraBtn").daftarHandler("click")[0]();
    for (let frame = 0; frame < 5; frame += 1) {
        waktu += 40;
        kirimFrame([poseC]);
    }

    assert.equal(elemen.get("quizScore").textContent, "1 / 1 benar");
    assert.equal(jawabanTerkirim.length, 1);
    assert.equal(jawabanTerkirim[0].challengeTarget, "C");
    assert.equal(jawabanTerkirim[0].symbol, "Huruf C");
});

test("Lab menunggu Retry-After dan mengirim ulang jawaban dengan clientId yang sama", async (t) => {
    const { elemen, jalurUji, kirimFrame } = siapkanLab({
        gagalSekali: false,
        direktoriKerja: direktoriSementara(),
        search: "?huruf=C",
        denganAkun: true
    });
    let waktu = 0;
    const pengiriman = [];
    t.mock.method(performance, "now", () => waktu);
    t.mock.method(globalThis, "fetch", async (_url, opsi) => {
        pengiriman.push(JSON.parse(opsi.body).events);
        return pengiriman.length === 1
            ? { ok: false, status: 429, headers: new Headers({ "Retry-After": "7" }) }
            : { ok: true, status: 201 };
    });
    const rekaman = JSON.parse(fs.readFileSync(path.join(AKAR, "tests/fixtures/rekaman/contoh-huruf-c.json"), "utf8"));
    const poseC = rekaman.frames[0].lm.map(([x, y, z]) => ({ x, y, z }));

    await import(pathToFileURL(jalurUji).href);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await elemen.get("toggleCameraBtn").daftarHandler("click")[0]();
    t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
    for (let frame = 0; frame < 5; frame += 1) {
        waktu += 40;
        kirimFrame([poseC]);
    }
    await Promise.resolve();
    await Promise.resolve();

    assert.match(elemen.get("practiceSyncStatus").textContent, /akan dicoba lagi otomatis/);
    t.mock.timers.tick(6999);
    assert.equal(pengiriman.length, 1);

    t.mock.timers.tick(1);
    await Promise.resolve();
    assert.deepEqual(
        pengiriman[1].filter((event) => event.challengeTarget),
        pengiriman[0]
    );
    assert.equal(pengiriman[0][0].challengeTarget, "C");
    assert.equal(elemen.get("practiceSyncStatus").textContent, "");
});

test("Lab memutar bunyi dung lembut satu kali saat jawaban tantangan salah", async (t) => {
    const { elemen, jalurUji, kirimFrame } = siapkanLab({
        gagalSekali: false,
        direktoriKerja: direktoriSementara(),
        search: "?huruf=A"
    });
    const audioSebelumnya = globalThis.AudioContext;
    const catatanBunyi = [];
    globalThis.AudioContext = class AudioContextPalsu {
        state = "suspended";
        currentTime = 1;
        destination = {};
        resume() {
            this.state = "running";
            return Promise.resolve();
        }
        createOscillator() {
            const osilator = {
                type: "",
                frequency: {
                    awal: null,
                    akhir: null,
                    setValueAtTime(nilai) {
                        this.awal = nilai;
                    },
                    exponentialRampToValueAtTime(nilai) {
                        this.akhir = nilai;
                    }
                },
                connect() {},
                start() {},
                stop() {
                    catatanBunyi.push({
                        type: osilator.type,
                        awal: osilator.frequency.awal,
                        akhir: osilator.frequency.akhir
                    });
                }
            };
            return osilator;
        }
        createGain() {
            return {
                gain: {
                    setValueAtTime() {},
                    linearRampToValueAtTime() {},
                    exponentialRampToValueAtTime() {}
                },
                connect() {}
            };
        }
    };
    t.after(() => {
        if (audioSebelumnya === undefined) {
            delete globalThis.AudioContext;
        } else {
            globalThis.AudioContext = audioSebelumnya;
        }
    });

    let waktu = 0;
    t.mock.method(performance, "now", () => waktu);
    const rekaman = JSON.parse(fs.readFileSync(path.join(AKAR, "tests/fixtures/rekaman/contoh-huruf-c.json"), "utf8"));
    const poseC = rekaman.frames[0].lm.map(([x, y, z]) => ({ x, y, z }));

    await import(pathToFileURL(jalurUji).href);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await elemen.get("toggleCameraBtn").daftarHandler("click")[0]();
    for (let frame = 0; frame < 5; frame += 1) {
        waktu += 40;
        kirimFrame([poseC]);
    }

    assert.equal(elemen.get("quizFeedback").textContent, "Percobaan terakhir: Huruf C. Target: Huruf A.");
    assert.equal(catatanBunyi.length, 1);
    assert.equal(catatanBunyi[0].type, "sine");
    assert.ok(catatanBunyi[0].awal > catatanBunyi[0].akhir);
});
