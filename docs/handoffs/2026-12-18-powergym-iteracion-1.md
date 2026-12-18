# Handoff — PowerGym iteración 1 (2026-12-18)

## Estado
- Proyecto `app-Gym` reconstruido como full-stack en `web/` (Next.js 16 + React 19 + TypeScript + Supabase).
- Repo GitHub `ecapdevilla/powergym` y proyecto Vercel `powergym` (https://powergym-beige.vercel.app, root directory `web`) conectados; health y CSP verificados en producción.
- Repo Git local inicializado en `main`; prototipo original en `legacy/` (ignorado por Git; copia de seguridad en temp local).
- Esquema `powergym` definido en `web/supabase/migrations/0001_powergym_schema.sql` y probado en PostgreSQL 17 local con `rls_isolation.sql`.
- Implementado en F1: login/logout con Supabase Auth, rechazo de perfiles inexistentes/inactivos, shell con navegación, Dashboard, CRUD de Miembros, Planes y Coaches (RLS y validación), modal accesible reutilizable, CSP con nonce y cabeceras estrictas.
- Pendiente de acción manual: aplicar la migración `0001` en el proyecto Supabase compartido y exponer `powergym` en PostgREST (Dashboard → API Settings); crear al menos un usuario de prueba y su perfil en `powergym.perfiles`.

## Evidencia local
- `npm run verify` ✅: lint, typecheck, `check:secrets` (66 archivos), **15 tests Vitest**, build y presupuesto.
- `npm run test:e2e` ✅ **6/6** (Chrome local): 4 públicas + 2 panel con Supabase simulado; axe 0 violaciones en login, Dashboard, Miembros, Planes y Coaches; foco atrapado/Escape/restauración.
- PostgreSQL 17 temporal: stub Auth + migración `0001` + `rls_isolation.sql` ✅ (admin, coach, miembro, miembro2, admin inactivo, sin perfil, anon; RPC venta atómica).
- Bundle `/`: 760 KB raw / 217 KB gzip; `/privacidad` 461 KB / 139 KB.
- CSP local: `script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self'`; 0 atributos `style` en TSX.

## Cómo continuar
1. Aplicar `web/supabase/migrations/0001_powergym_schema.sql` en Supabase SQL Editor (proyecto compartido `uprtvsmxtrdjnwimiux`), añadir `powergym` a los esquemas expuestos en API Settings y crear un perfil `admin` para el usuario de prueba.
2. Crear repo GitHub `powergym` (privado inicialmente) y proyecto Vercel con variables `NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_NAME`.
3. Implementar F2: Asistencia, Rutinas, Inventario, Ventas POS (RPC `registrar_venta`), Pagos/Finanzas, Recordatorios y Configuración/usuarios (API route admin).
4. Completar F3: backups/restore, monitor, `test:e2e:prod`, CI/CodeQL verdes, rendimiento de campo y documentación final.
5. Release `v1.0.0` con tag, GitHub Release y auditoría Playbook final.

## Rollback
- `git revert <sha>` o descartar el commit; el prototipo original está en `legacy/` y en la copia temporal de `AppData/Local/Temp/opencode/app-Gym-backup-2026-12-18`.
- No hay cambios en Supabase hasta que se aplique manualmente la migración; si se aplica, `drop schema powergym cascade` revierte todo el esquema (solo con aprobación).
