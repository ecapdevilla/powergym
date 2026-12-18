#!/usr/bin/env node
// Restaura un backup lógico de PowerGym en una base PostgreSQL (dry-run por defecto).
// Uso local: node scripts/restore-supabase.mjs ../backups/powergym-backup-<fecha>.json \
//   --database-url "postgresql://postgres@127.0.0.1:55432/powergym_drill" --apply --local-auth-stub
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--") && !args[args.indexOf(a) - 1]?.startsWith("--database-url"));
const apply = args.includes("--apply");
const localAuthStub = args.includes("--local-auth-stub");
const dbIdx = args.indexOf("--database-url");
const databaseUrl = dbIdx >= 0 ? args[dbIdx + 1] : process.env.DATABASE_URL || "";

function fail(msg) {
  console.error("FALLO:", msg);
  process.exit(1);
}

if (!file || !fs.existsSync(file)) fail("Uso: node scripts/restore-supabase.mjs <backup.json> [--database-url URL] [--apply] [--local-auth-stub]");
const backup = JSON.parse(fs.readFileSync(file, "utf8"));
if (backup?.meta?.service !== "powergym" || backup?.meta?.schema !== "powergym" || backup?.meta?.format !== 1) {
  fail("Backup no reconocido (se esperaba service/schema powergym y format 1).");
}
const data = backup.data;
if (!data || typeof data !== "object") fail("Backup sin bloque data.");
const checksum = crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");
if (checksum !== backup.meta.checksum) fail(`Checksum no coincide: esperado ${backup.meta.checksum}, calculado ${checksum}.`);
const totalRows = Object.values(data).reduce((s, rows) => s + (Array.isArray(rows) ? rows.length : 0), 0);
if (totalRows !== backup.meta.total_rows) fail(`Conteo total no coincide: meta ${backup.meta.total_rows}, real ${totalRows}.`);

console.log(`Backup válido: ${path.basename(file)} · ${totalRows} filas · checksum OK (${checksum.slice(0, 12)}…)`);
if (!apply) {
  console.log("Modo dry-run: no se modificó ninguna base. Agrega --apply y --database-url para restaurar.");
  process.exit(0);
}
if (!databaseUrl) fail("Falta --database-url (o variable DATABASE_URL).");
let host = "";
try {
  host = new URL(databaseUrl).hostname;
} catch {
  fail("URL de base de datos inválida.");
}
const isLocal = ["127.0.0.1", "localhost", "::1", "[::1]"].includes(host);
if (!isLocal && process.env.ALLOW_REMOTE_RESTORE !== "1") {
  fail("Restore remoto bloqueado por seguridad. Usa una base local o define ALLOW_REMOTE_RESTORE=1 con aprobación.");
}
if (localAuthStub && !isLocal) fail("--local-auth-stub solo se permite contra localhost/127.0.0.1.");

const ORDER = [
  "perfiles",
  "configuracion",
  "planes",
  "coaches",
  "miembros",
  "asistencias",
  "rutinas",
  "productos",
  "ventas",
  "venta_items",
  "pagos",
  "gastos",
  "recordatorios",
];

function dollarQuote(text) {
  let tag = "pgymjson";
  let i = 0;
  while (text.includes(`$${tag}$`)) tag = `pgymjson${++i}`;
  return `$${tag}$${text}$${tag}$`;
}

const sql = ["begin;"];
if (localAuthStub) {
  const stubs = (data.perfiles || []).map((p) => ({ id: p.id, email: p.email || "" }));
  sql.push(
    `insert into auth.users (id, email) select (r->>'id')::uuid, nullif(r->>'email','') from jsonb_array_elements(${dollarQuote(JSON.stringify(stubs))}::jsonb) r on conflict (id) do nothing;`
  );
}
sql.push(`truncate table ${ORDER.slice().reverse().map((t) => `powergym.${t}`).join(", ")} restart identity cascade;`);
for (const table of ORDER) {
  const rows = data[table] || [];
  if (!Array.isArray(rows) || rows.length === 0) continue;
  sql.push(
    `insert into powergym.${table} select * from jsonb_populate_recordset(null::powergym.${table}, ${dollarQuote(JSON.stringify(rows))}::jsonb);`
  );
}
sql.push("commit;");

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "powergym-restore-"));
const tmpFile = path.join(tmpDir, "restore.sql");
fs.writeFileSync(tmpFile, sql.join("\n") + "\n", { encoding: "utf8", mode: 0o600 });
try {
  const res = spawnSync("psql", [databaseUrl, "-v", "ON_ERROR_STOP=1", "-q", "-f", tmpFile], { encoding: "utf8" });
  if (res.error) fail(`No se pudo ejecutar psql: ${res.error.message}`);
  if (res.status !== 0) {
    console.error(res.stderr || res.stdout);
    fail(`psql terminó con código ${res.status}.`);
  }
  console.log(`Restore aplicado en ${host}: ${ORDER.length} tablas, ${totalRows} filas.`);
  for (const table of ORDER) console.log(`  ${table}: ${(data[table] || []).length}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
