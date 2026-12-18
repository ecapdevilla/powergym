#!/usr/bin/env node
// Exporta lógicamente el esquema `powergym` desde Supabase (PostgREST + service role).
// Salida: ../backups/powergym-backup-<timestamp>.json (ignorado por Git; contiene datos personales).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.resolve(SCRIPT_DIR, "..");
const OUT_DIR = path.resolve(WEB_DIR, "..", "backups");
const TABLES = [
  "configuracion",
  "perfiles",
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
const PAGE = 1000;

function loadEnv() {
  const env = { ...process.env };
  const file = path.join(WEB_DIR, ".env.local");
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
      const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!m || env[m[1]]) continue;
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      env[m[1]] = v;
    }
  }
  return env;
}

const env = loadEnv();
const base = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const key = env.SUPABASE_SERVICE_ROLE_KEY || "";
if (!base || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY (env o web/.env.local).");
  process.exit(1);
}

const headers = { apikey: key, Authorization: `Bearer ${key}`, "Accept-Profile": "powergym" };

async function fetchTable(table) {
  const rows = [];
  for (let offset = 0; ; offset += PAGE) {
    const url = `${base}/rest/v1/${table}?select=*&order=id.asc&limit=${PAGE}&offset=${offset}`;
    const res = await fetch(url, { headers });
    const text = await res.text();
    if (!res.ok) throw new Error(`${table}: HTTP ${res.status} ${text.slice(0, 200)}`);
    const data = JSON.parse(text);
    if (!Array.isArray(data)) throw new Error(`${table}: respuesta no es un arreglo`);
    rows.push(...data);
    if (data.length < PAGE) break;
  }
  return rows;
}

const data = {};
for (const table of TABLES) data[table] = await fetchTable(table);
const totalRows = Object.values(data).reduce((sum, rows) => sum + rows.length, 0);
const checksum = crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");
const createdAt = new Date().toISOString();
const backup = {
  meta: {
    service: "powergym",
    schema: "powergym",
    format: 1,
    created_at: createdAt,
    tables: TABLES.map((name) => ({ name, rows: data[name].length })),
    total_rows: totalRows,
    checksum,
  },
  data,
};

fs.mkdirSync(OUT_DIR, { recursive: true });
const stamp = createdAt.replace(/[:.]/g, "-");
const outFile = path.join(OUT_DIR, `powergym-backup-${stamp}.json`);
fs.writeFileSync(outFile, JSON.stringify(backup, null, 2) + "\n", { encoding: "utf8", mode: 0o600 });
console.log(`Backup lógico PowerGym: ${outFile}`);
console.log(`Tablas: ${TABLES.length} · filas: ${totalRows} · checksum SHA-256: ${checksum}`);
console.log("AVISO: el archivo contiene datos personales; está en backups/ (ignorado por Git) y debe almacenarse cifrado.");
