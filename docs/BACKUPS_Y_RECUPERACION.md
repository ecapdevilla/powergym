# Backups y recuperación — PowerGym

Estado: implementado y probado al release v1.0.0 (2026-12-18).

## Objetivos
| Métrica | Objetivo |
|---|---|
| RPO (pérdida máxima de datos) | ≤ 24 h (backup lógico diario) + backups gestionados de Supabase |
| RTO (tiempo de recuperación) | ≤ 4 h para datos; ≤ 8 h para pérdida total del proyecto |

## Scripts
- **Backup lógico:** `cd web && npm run backup` (`scripts/backup-supabase.mjs`) exporta las 13 tablas de `powergym` vía PostgREST con service role, paginado, a `../backups/powergym-backup-<timestamp>.json` (ignorado por Git), con checksum SHA-256, conteo por tabla y total; permisos `0600` donde el SO lo permite.
- **Restore:** `node scripts/restore-supabase.mjs <backup.json> --database-url "postgresql://..." [--apply] [--local-auth-stub]` (`npm run restore -- ...`): valida formato, checksum y conteo; **dry-run por defecto**; exige `--apply`; bloquea hosts remotos salvo `ALLOW_REMOTE_RESTORE=1`; `--local-auth-stub` solo en localhost; restaura con `jsonb_populate_recordset` en orden de dependencias tras truncar las tablas de `powergym`.
- **Seguridad:** los backups contienen datos personales; almacenar cifrados y fuera del repositorio; borrar copias temporales tras el drill.

## Evidencia del drill (2026-12-18)
- **Backup real de producción:** `powergym-backup-2026-12-18T14-52-53-935Z.json` (9.974 bytes), **13 tablas, 19 filas**, checksum SHA-256 `7d82421c55b23742e7d04e14f580b66e5bac50b2cf5aea82cfe657028561df22`; archivo en `backups/` (ignorado por Git).
- **Restore en PostgreSQL 17 local** (cluster temporal puerto 55436, base `powergym_drill`): `local_auth_stub.sql` + migración `0001`; dry-run ✅; `--apply --local-auth-stub` ✅ → **13 tablas / 19 filas** restauradas (perfiles 2, configuración 1, planes 5, coaches 1, miembros 2, asistencias 1, rutinas 0, productos 4, ventas 0, venta_items 0, pagos 1, gastos 1, recordatorios 1) y 2 stubs de `auth.users`.
- **Verificación:** total 19 filas; RLS como usuario admin (`a0000000-...-0002`) devuelve 5 planes y 2 miembros; cluster temporal detenido y eliminado.
- **Pendiente no bloqueante:** repetir el drill en un proyecto Supabase de pruebas separado (no en el compartido de producción).

## Recuperación total en producción
1. Crear proyecto/base de pruebas o restaurar backup gestionado de Supabase según `docs/OPERACION.md`.
2. Aplicar `local_auth_stub.sql` solo si es base local; en Supabase real los usuarios Auth se recrean/invitan aparte.
3. Aplicar migraciones `0001..N` y ejecutar `restore-supabase.mjs` con `--apply` y `--database-url` (con aprobación humana y backup previo).
4. Verificar conteos, `rls_isolation.sql`, login y `npm run check:prod`.
