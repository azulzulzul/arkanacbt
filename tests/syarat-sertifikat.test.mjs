import test from "node:test";
import assert from "node:assert/strict";
import { hitungSyaratKelas, teksSisaSyarat } from "../src/lib/syarat-sertifikat.ts";

const coba = (ujian_id, nilai, lulus = true, status = "selesai") => ({ ujian_id, nilai, lulus, status });
const dasar = {
  syarat: "simak_kuis",
  materiIds: ["m1", "m2"],
  materiSelesai: new Set(["m1", "m2"]),
  kuisIds: ["k1", "k2"],
  ujianAkhirId: null,
  percobaan: [coba("k1", 80), coba("k2", 90)],
};
const hitung = (ubah = {}) => hitungSyaratKelas({ ...dasar, ...ubah });

test("lulus bila semua materi selesai dan semua kuis lulus", () => {
  const h = hitung();
  assert.equal(h.terpenuhi, true);
  assert.equal(h.nilaiRataRata, 85);
  assert.deepEqual(h.ujianDipakai, ["k1", "k2"]);
});

test("rata-rata memakai nilai lulus tertinggi tiap kuis", () => {
  assert.equal(hitung({ percobaan: [coba("k1", 70), coba("k1", 100), coba("k2", 90)] }).nilaiRataRata, 95);
});

test("anulir, pelanggaran, dan gagal tidak dihitung", () => {
  for (const p of [coba("k2", 90, true, "dianulir"), coba("k2", 90, true, "auto_submit_pelanggaran"), coba("k2", 40, false)]) {
    assert.equal(hitung({ percobaan: [coba("k1", 80), p] }).terpenuhi, false);
  }
  assert.equal(hitung({ percobaan: [coba("k1", 80), coba("k2", 90, true, "auto_submit_waktu")] }).terpenuhi, true);
});

test("materi belum selesai menahan kelulusan", () => {
  const h = hitung({ materiSelesai: new Set(["m1"]) });
  assert.equal(h.terpenuhi, false);
  assert.equal(teksSisaSyarat(h, "simak_kuis"), "selesaikan 1 materi lagi");
});

test("syarat simak mengabaikan kuis", () => {
  const h = hitung({ syarat: "simak", percobaan: [] });
  assert.equal(h.terpenuhi, true);
  assert.equal(h.nilaiRataRata, null);
  assert.deepEqual(h.ujianDipakai, []);
});

test("ujian akhir wajib lulus, dan tidak masuk rata-rata", () => {
  const belum = hitung({ syarat: "ujian_akhir", ujianAkhirId: "ua" });
  assert.equal(belum.terpenuhi, false);
  assert.equal(teksSisaSyarat(belum, "ujian_akhir"), "lulus ujian akhir");
  const sudah = hitung({ syarat: "ujian_akhir", ujianAkhirId: "ua", percobaan: [...dasar.percobaan, coba("ua", 100)] });
  assert.equal(sudah.terpenuhi, true);
  assert.equal(sudah.nilaiRataRata, 85);
  assert.deepEqual(sudah.ujianDipakai, ["k1", "k2", "ua"]);
});

test("ujian akhir yang hilang tidak melonggarkan syarat", () => {
  assert.equal(hitung({ syarat: "ujian_akhir", ujianAkhirId: null }).terpenuhi, false);
});

test("kelas tanpa materi terbit tidak pernah lulus", () => {
  assert.equal(hitung({ materiIds: [], kuisIds: [] }).terpenuhi, false);
});
