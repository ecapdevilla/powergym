# Backups y recuperación — PowerGym

Estado: diseño inicial (F0–F1, 2026-12-18). Los scripts y el drill se completan en F3.

## Objetivos
| Métrica | Objetivo |
|---|---|
| RPO (pérdida máxima de datos) | ≤ 24 h (backup lógico diario) + backups gestionados de Supabase |
| RTO (tiempo de recuperación) | ≤ 4 h para datos; ≤ 8 h para pérdida total del proyecto |

## Estrategia
- **Supabase gestionado:** backups automáticos según plan del proyecto compartido; habilitar PITR si el plan lo permite.
- **Respaldo lógico propio:** script `web/scripts/backup-supabase.mjs` (F3) que exporte las tablas del esquema `powergym` vía PostgREST con service role a `../backups/` (ignorado por Git), con checksum SHA-256 y metadatos (fecha, conteo de filas).
- **Restore:** script `restore-supabase.mjs` (F3) con dry-run por defecto, validación de checksum, orden de dependencias y guard que impide aplicar contra producción sin confirmación explícita.
- **Seguridad:** los backups contienen datos personales de miembros; almacenar cifrados y fuera del repositorio; borrar copias temporales tras el drill.

## Procedimiento de restore
1. Crear proyecto/base de pruebas en Supabase o PostgreSQL local (nunca restaurar sobre producción sin aprobación).
2. Aplicar `supabase/tests/local_auth_stub.sql` (solo local) y las migraciones `0001..N`.
3. Ejecutar `npm run restore -- ../backups/powergym-backup-<fecha>.json --database-url "postgresql://..."`.
4. Verificar conteos por tabla, RLS con `rls_isolation.sql`, login y métricas del Dashboard.
5. Si es recuperación real: rotar llaves comprometidas, actualizar variables en Vercel y verificar con `npm run check:prod`.

## Drill pendiente (F3)
- [ ] Implementar `backup-supabase.mjs` y `restore-supabase.mjs`.
- [ ] Drill local en cluster temporal PostgreSQL 17 con `local_auth_stub.sql`.
- [ ] Repetir el drill en un proyecto Supabase de pruebas (no en el compartido de producción).
