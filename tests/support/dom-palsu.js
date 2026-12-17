/**
 * Stub DOM minimal untuk menguji modul lab di Node tanpa jsdom.
 * Cukup meniru bagian yang dipakai resources/js/lab.js, ui.js, dan renderer.js.
 */

export function buatElemenPalsu(id = "", opsi = {}) {
    const kelas = new Set(opsi.kelas ?? []);
    const catatan = { toggle: 0, setAttribute: 0, tulisTeks: 0 };
    const elemen = {
        id,
        catatan,
        disabled: false,
        checked: false,
        title: "",
        className: opsi.className ?? "",
        readyState: opsi.readyState ?? 4,
        videoWidth: opsi.videoWidth ?? 640,
        videoHeight: opsi.videoHeight ?? 480,
        width: opsi.width ?? 640,
        height: opsi.height ?? 480,
        currentTime: 0,
        srcObject: null,
        _teks: opsi.teks ?? "",
        _handler: new Map(),
        get textContent() {
            return this._teks;
        },
        set textContent(nilai) {
            catatan.tulisTeks += 1;
            this._teks = String(nilai);
        },
        classList: {
            add: (k) => kelas.add(k),
            remove: (k) => kelas.delete(k),
            contains: (k) => kelas.has(k),
            toggle: (k, paksa) => {
                catatan.toggle += 1;
                const nilai = paksa === undefined ? !kelas.has(k) : Boolean(paksa);
                if (nilai) {
                    kelas.add(k);
                } else {
                    kelas.delete(k);
                }
                return nilai;
            }
        },
        setAttribute: () => {
            catatan.setAttribute += 1;
        },
        getAttribute: () => null,
        addEventListener: (nama, fn) => {
            if (!elemen._handler.has(nama)) {
                elemen._handler.set(nama, []);
            }
            elemen._handler.get(nama).push(fn);
        },
        removeEventListener: (nama, fn) => {
            const daftar = elemen._handler.get(nama) ?? [];
            const i = daftar.indexOf(fn);
            if (i >= 0) {
                daftar.splice(i, 1);
            }
        },
        daftarHandler: (nama) => elemen._handler.get(nama) ?? [],
        play: async () => {},
        getContext: () => ({
            clearRect: () => {},
            save: () => {},
            restore: () => {},
            translate: () => {},
            scale: () => {},
            fillText: () => {},
            font: "",
            fillStyle: ""
        })
    };
    return elemen;
}

export const DAFTAR_ID_LAB = [
    "webcam",
    "overlay",
    "toggleCameraBtn",
    "showNumbersCheckbox",
    "cameraPlaceholder",
    "statusDot",
    "statusText",
    "handCountTag",
    "gestureName",
    "gestureDesc",
    "fingerCount",
    "speakResultBtn",
    "modeBasicBtn",
    "modeBisindoBtn",
    "guideBasic",
    "guideBisindo",
    "pill-jempol",
    "pill-telunjuk",
    "pill-tengah",
    "pill-manis",
    "pill-kelingking"
];

/**
 * Memasang document/window palsu berisi seluruh elemen halaman lab.
 */
export function pasangDomLab() {
    const elemen = new Map(DAFTAR_ID_LAB.map((id) => [id, buatElemenPalsu(id)]));
    globalThis.document = {
        getElementById: (id) => elemen.get(id) ?? null,
        addEventListener: () => {}
    };
    globalThis.window = {
        isSecureContext: true,
        addEventListener: () => {},
        removeEventListener: () => {}
    };
    globalThis.requestAnimationFrame = () => 1;
    globalThis.cancelAnimationFrame = () => {};
    return elemen;
}
