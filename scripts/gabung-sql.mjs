import fs from "fs";
import path from "path";

const root = process.cwd();
const modeCek = process.argv.includes("--cek");

const BERKAS_SUMBER = [
  "supabase/schema.sql",
  "supabase/migrasi-fase-8.sql",
  "supabase/migrasi-fase-9.sql",
  "supabase/migrasi-fase-10.sql",
  "supabase/migrasi-installer.sql",
];

const TARGET_OUTPUT = path.join(root, "src/lib/install-sql.generated.ts");

function bangunIsiOutput() {
  const potongan = BERKAS_SUMBER.map((rel) => {
    const full = path.join(root, rel);
    if (!fs.existsSync(full)) {
      throw new Error(`[gabung-sql] Berkas SQL tidak ditemukan: ${rel}`);
    }
    const isi = fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n").trim();
    return `-- >>> SUMBER: ${rel}\n${isi}`;
  });

  const sqlGabungan = potongan.join("\n\n") + "\n";

  return [
    "// BERKAS INI DIHASILKAN OTOMATIS OLEH scripts/gabung-sql.mjs.",
    "// Jangan edit manual — ubah berkas sumber di folder supabase/ lalu jalankan: node scripts/gabung-sql.mjs",
    "",
    'export const VERSI_SKEMA_TERBARU = "0001_skema_awal";',
    "",
    `export const SQL_INSTALASI_LENGKAP = ${JSON.stringify(sqlGabungan)};`,
    "",
  ].join("\n");
}

try {
  const isiBaru = bangunIsiOutput();

  if (modeCek) {
    if (!fs.existsSync(TARGET_OUTPUT)) {
      console.error(
        "[gabung-sql] src/lib/install-sql.generated.ts belum ada. Jalankan: node scripts/gabung-sql.mjs"
      );
      process.exit(1);
    }
    const isiSaatIni = fs
      .readFileSync(TARGET_OUTPUT, "utf8")
      .replace(/\r\n/g, "\n");
    if (isiSaatIni !== isiBaru) {
      console.error(
        "[gabung-sql] src/lib/install-sql.generated.ts tidak sinkron dengan supabase/*.sql. Jalankan: node scripts/gabung-sql.mjs"
      );
      process.exit(1);
    }
    console.log("✓ src/lib/install-sql.generated.ts sinkron dengan supabase/*.sql.");
    process.exit(0);
  }

  fs.writeFileSync(TARGET_OUTPUT, isiBaru, "utf8");
  console.log(
    `✓ Berhasil menghasilkan src/lib/install-sql.generated.ts (${BERKAS_SUMBER.length} berkas SQL).`
  );
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
