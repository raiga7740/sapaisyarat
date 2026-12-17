#!/usr/bin/env node
/**
 * Evaluasi akurasi classifier memakai rekaman landmark nyata.
 *
 * Pemakaian:
 *   npm run evaluasi                 # membaca tests/fixtures/rekaman/*.json
 *   npm run evaluasi -- --verbose    # tampilkan rincian per berkas
 *
 * Berkas direkam lewat halaman /lab/rekaman. Exit code 1 bila ada rekaman yang
 * akurasinya di bawah ambang, sehingga bisa dipakai sebagai gerbang di CI.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { framesSiapPakai, ringkasRekaman, validasiRekaman } from "../resources/js/rekaman.js";
import { evaluasiRekaman, normalkanLabel, ringkasEvaluasi } from "../resources/js/evaluasi.js";

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR_FIXTURE = path.join(AKAR, "tests/fixtures/rekaman");
const AMBANG_AKURASI = 0.8;

const verbose = process.argv.includes("--verbose");

function bacaSemuaRekaman() {
    if (!fs.existsSync(DIR_FIXTURE)) {
        return { daftar: [], berkas: [] };
    }
    const berkas = fs
        .readdirSync(DIR_FIXTURE)
        .filter((nama) => nama.endsWith(".json"))
        .sort();

    const daftar = [];
    const dilewati = [];
    for (const nama of berkas) {
        const jalur = path.join(DIR_FIXTURE, nama);
        let data;
        try {
            data = JSON.parse(fs.readFileSync(jalur, "utf8"));
        } catch (err) {
            dilewati.push(`${nama}: JSON tidak valid (${err.message})`);
            continue;
        }
        const { valid, kesalahan } = validasiRekaman(data);
        if (!valid) {
            dilewati.push(`${nama}: ${kesalahan.join("; ")}`);
            continue;
        }
        const frames = framesSiapPakai(data);
        const evaluasi = evaluasiRekaman(frames, data.label, "bisindo", data.aspekRasio ?? 1);
        daftar.push({ berkas: nama, label: data.label, ringkas: ringkasRekaman(data), evaluasi });
    }
    return { daftar, dilewati };
}

function persen(n) {
    return `${(n * 100).toFixed(1)}%`;
}

const { daftar, dilewati } = bacaSemuaRekaman();

if (daftar.length === 0) {
    console.log("Tidak ada rekaman di tests/fixtures/rekaman/.");
    console.log("Rekam dulu lewat halaman /lab/rekaman, lalu simpan berkas JSON-nya ke folder itu.");
    if (dilewati?.length) {
        console.log("\nBerkas yang dilewati:");
        for (const pesan of dilewati) {
            console.log(`  - ${pesan}`);
        }
    }
    process.exit(0);
}

console.log("Evaluasi rekaman landmark\n");
console.log("berkas".padEnd(46), "label".padEnd(12), "frame", "benar", "ditolak", "akurasi");
for (const item of daftar) {
    console.log(
        item.berkas.slice(0, 45).padEnd(46),
        String(item.label).padEnd(12),
        String(item.evaluasi.total).padStart(5),
        String(item.evaluasi.benar).padStart(5),
        String(item.evaluasi.ditolak).padStart(7),
        persen(item.evaluasi.akurasi).padStart(8)
    );
    if (verbose) {
        const rincian = Object.entries(item.evaluasi.rincian);
        if (rincian.length > 0) {
            console.log("  salah dikenali sebagai:", rincian.map(([k, v]) => `${k}=${v}`).join(", "));
        }
    }
}

const total = ringkasEvaluasi(daftar.map((d) => ({ label: d.label, evaluasi: d.evaluasi })));
console.log(
    `\nTotal: ${total.totalFrame} frame, ${total.totalBenar} benar, akurasi ${persen(total.akurasi)} dari ${total.jumlahRekaman} rekaman`
);

console.log("\nPer label:");
for (const [label, angka] of Object.entries(total.perLabel).sort()) {
    const akurasi = angka.total > 0 ? angka.benar / angka.total : 0;
    console.log(
        `  ${normalkanLabel(label).padEnd(10)} ${String(angka.benar).padStart(4)}/${String(angka.total).padEnd(4)} ${persen(akurasi).padStart(7)}  ditolak ${angka.ditolak}`
    );
}

if (dilewati?.length) {
    console.log("\nBerkas yang dilewati:");
    for (const pesan of dilewati) {
        console.log(`  - ${pesan}`);
    }
}

const gagal = daftar.filter((d) => d.evaluasi.akurasi < AMBANG_AKURASI);
if (gagal.length > 0) {
    console.log(`\nGAGAL: ${gagal.length} rekaman di bawah ambang ${persen(AMBANG_AKURASI)}:`);
    for (const item of gagal) {
        console.log(`  - ${item.berkas} (${item.label}): ${persen(item.evaluasi.akurasi)}`);
    }
    process.exit(1);
}

console.log(`\nLULUS: semua rekaman >= ${persen(AMBANG_AKURASI)}.`);
