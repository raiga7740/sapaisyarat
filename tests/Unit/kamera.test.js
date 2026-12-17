import test from "node:test";
import assert from "node:assert/strict";

import {
    alasanKameraTidakSiap,
    buatKendaliKamera,
    hentikanTrackStream,
    pesanErrorKamera,
    streamSudahMati
} from "../../resources/js/kamera.js";

function buatTrack() {
    const handler = new Map();
    const track = {
        readyState: "live",
        dihentikan: 0,
        addEventListener: (nama, fn) => {
            handler.set(nama, fn);
        },
        removeEventListener: (nama) => {
            handler.delete(nama);
        },
        stop: () => {
            track.readyState = "ended";
            track.dihentikan += 1;
        },
        picuEnded: () => handler.get("ended")?.()
    };
    return track;
}

function buatStream(tracks) {
    return {
        getVideoTracks: () => tracks,
        getTracks: () => tracks
    };
}

function siapkanVideo(opsi) {
    const video = {
        srcObject: null,
        readyState: opsi?.readyState ?? 4,
        videoWidth: opsi?.videoWidth ?? 640,
        videoHeight: opsi?.videoHeight ?? 480,
        playDipanggil: 0,
        play: async () => {
            video.playDipanggil += 1;
            if (opsi?.gagalPlay) {
                throw new Error("play ditolak");
            }
        }
    };
    return video;
}

test("pesanErrorKamera memetakan error umum ke pesan Indonesia dan punya fallback", () => {
    assert.equal(pesanErrorKamera({ name: "NotAllowedError" }), "Izin kamera ditolak browser.");
    assert.equal(pesanErrorKamera({ name: "NotFoundError" }), "Kamera tidak ditemukan pada perangkat.");
    assert.equal(pesanErrorKamera({ name: "AnehError" }), "Gagal menyalakan kamera (AnehError).");
    assert.equal(pesanErrorKamera({}), "Gagal menyalakan kamera (Error).");
    assert.equal(pesanErrorKamera(null), "Gagal menyalakan kamera (Error).");
});

test("alasanKameraTidakSiap memeriksa secure context dan dukungan getUserMedia", () => {
    globalThis.window = { isSecureContext: false };
    assert.match(alasanKameraTidakSiap(), /HTTPS atau localhost/);

    globalThis.window = { isSecureContext: true };
    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: {}
    });
    assert.match(alasanKameraTidakSiap(), /tidak mendukung akses kamera/);

    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: { mediaDevices: { getUserMedia: async () => null } }
    });
    assert.equal(alasanKameraTidakSiap(), null);
});

test("hentikanTrackStream menghentikan semua track dan melepas listener ended", () => {
    const t1 = buatTrack();
    const t2 = buatTrack();
    const dibersihkan = [];
    hentikanTrackStream(buatStream([t1, t2]), () => dibersihkan.push(1));
    assert.equal(t1.readyState, "ended");
    assert.equal(t2.readyState, "ended");
    assert.equal(dibersihkan.length, 0);
    hentikanTrackStream(null, () => {});
});

test("streamSudahMati mengenali stream null, tanpa track, dan track ended", () => {
    assert.equal(streamSudahMati(null), true);
    assert.equal(streamSudahMati(buatStream([])), true);
    const hidup = buatTrack();
    assert.equal(streamSudahMati(buatStream([hidup])), false);
    hidup.readyState = "ended";
    assert.equal(streamSudahMati(buatStream([hidup])), true);
});

test("nyalakan meminta kamera, memasang stream ke video, dan memberi tahu UI", async () => {
    globalThis.window = { isSecureContext: true };
    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: { mediaDevices: { getUserMedia: async () => null } }
    });

    const track = buatTrack();
    const stream = buatStream([track]);
    let diminta = null;
    const mediaDevices = {
        getUserMedia: async (batasan) => {
            diminta = batasan;
            return stream;
        }
    };
    const video = siapkanVideo();
    const peristiwa = [];
    const kendali = buatKendaliKamera({
        video,
        mediaDevices,
        onStreamAktif: () => peristiwa.push("aktif"),
        onStatus: (s) => peristiwa.push(`status:${s.tipe}:${s.pesan}`),
        onTerputus: () => peristiwa.push("terputus")
    });

    const hasil = await kendali.nyalakan();
    assert.deepEqual(hasil, { ok: true });
    assert.equal(diminta.audio, false);
    assert.equal(diminta.video.width.ideal, 640);
    assert.equal(video.srcObject, stream);
    assert.equal(video.playDipanggil, 1);
    assert.deepEqual(peristiwa, ["aktif"]);
    assert.equal(kendali.punyaStream(), true);
    assert.equal(kendali.dapatkanStream(), stream);
});

test("nyalakan menolak saat secure context salah atau getUM tidak ada", async () => {
    const video = siapkanVideo();
    const status = [];
    globalThis.window = { isSecureContext: false };
    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: { mediaDevices: { getUserMedia: async () => null } }
    });

    const kendali = buatKendaliKamera({
        video,
        onStatus: (s) => status.push(s),
        mediaDevices: { getUserMedia: async () => null }
    });
    const hasil = await kendali.nyalakan();
    assert.equal(hasil.ok, false);
    assert.match(hasil.alasan, /HTTPS/);
    assert.equal(status.length, 1);
    assert.equal(status[0].tipe, "error");
    assert.equal(video.srcObject, null);
});

test("nyalakan menangani izin ditolak tanpa meninggalkan stream menggantung", async () => {
    globalThis.window = { isSecureContext: true };
    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: { mediaDevices: { getUserMedia: async () => null } }
    });

    const video = siapkanVideo();
    const status = [];
    const kendali = buatKendaliKamera({
        video,
        mediaDevices: {
            getUserMedia: async () => {
                const err = new Error("ditolak");
                err.name = "NotAllowedError";
                throw err;
            }
        },
        onStatus: (s) => status.push(s)
    });

    const hasil = await kendali.nyalakan();
    assert.equal(hasil.ok, false);
    assert.equal(hasil.alasan, "NotAllowedError");
    assert.equal(video.srcObject, null);
    assert.equal(kendali.punyaStream(), false);
    assert.equal(status.at(-1).pesan, "Izin kamera ditolak browser.");
});

test("track yang ended memicu matikan dan callback onTerputus", async () => {
    globalThis.window = { isSecureContext: true };
    const track = buatTrack();
    const video = siapkanVideo();
    const peristiwa = [];
    const mediaDevices = { getUserMedia: async () => buatStream([track]) };
    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: { mediaDevices }
    });

    const kendali = buatKendaliKamera({
        video,
        mediaDevices,
        onStreamAktif: () => peristiwa.push("aktif"),
        onTerputus: (info) => peristiwa.push(`terputus:${info.statusMessage}`)
    });
    await kendali.nyalakan();
    assert.deepEqual(peristiwa, ["aktif"]);

    track.picuEnded();
    assert.equal(kendali.punyaStream(), false);
    assert.equal(video.srcObject, null);
    assert.equal(peristiwa.length, 2);
    assert.match(peristiwa[1], /Kamera terputus/);
    assert.equal(track.dihentikan, 1);
});

test("matikan menghentikan track dan aman dipanggil saat tidak ada stream", async () => {
    const video = siapkanVideo();
    const kendali = buatKendaliKamera({
        video,
        mediaDevices: { getUserMedia: async () => null }
    });
    kendali.matikan();
    assert.equal(kendali.punyaStream(), false);

    const track = buatTrack();
    const kendali2 = buatKendaliKamera({
        video,
        mediaDevices: { getUserMedia: async () => buatStream([track]) }
    });
    globalThis.window = { isSecureContext: true };
    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: { mediaDevices: { getUserMedia: async () => buatStream([track]) } }
    });
    await kendali2.nyalakan();
    kendali2.matikan();
    assert.equal(track.readyState, "ended");
    assert.equal(kendali2.punyaStream(), false);
});

test("play yang gagal membersihkan stream dan melaporkan error", async () => {
    globalThis.window = { isSecureContext: true };
    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: { mediaDevices: { getUserMedia: async () => null } }
    });

    const track = buatTrack();
    const video = siapkanVideo({ gagalPlay: true });
    const status = [];
    const kendali = buatKendaliKamera({
        video,
        mediaDevices: { getUserMedia: async () => buatStream([track]) },
        onStatus: (s) => status.push(s)
    });

    const hasil = await kendali.nyalakan();
    assert.equal(hasil.ok, false);
    assert.equal(track.readyState, "ended");
    assert.equal(kendali.punyaStream(), false);
    assert.equal(video.srcObject, null);
    assert.equal(status.length, 1);
    assert.equal(status[0].tipe, "error");
});
