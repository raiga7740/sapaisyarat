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
function siapkanLab({ gagalSekali = true, direktoriKerja } = {}) {
    const elemen = new Map(DAFTAR_ID_LAB.map((id) => [id, buatElemenPalsu(id)]));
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
            return null;
        },
        addEventListener: () => {}
    };
    globalThis.window = {
        isSecureContext: true,
        addEventListener: () => {},
        removeEventListener: () => {}
    };
    globalThis.requestAnimationFrame = () => 1;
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
                return { detectForVideo: () => ({ landmarks: [], handedness: [] }) };
            }
        }
        export class DrawingUtils {
            drawConnectors() {}
        }
        `
    );

    globalThis.__gagalSekali = gagalSekali;
    globalThis.__sudahGagal = false;

    const jalurUji = path.join(dir, "lab-uji.mjs");
    fs.writeFileSync(jalurUji, sumber);

    return { elemen, jalurUji, hitungGetUserMedia: () => jumlahGetUserMedia };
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
