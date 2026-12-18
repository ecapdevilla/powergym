# Handoff — PowerGym iteración 1 (2026-12-18)

## Estado
- Proyecto `app-Gym` reconstruido como full-stack en `web/` (Next.js 16 + React 19 + TypeScript + Supabase).
- Repo GitHub público `ecapdevilla/powergym` y proyecto Vercel `powergym` (https://powergym-beige.vercel.app, root directory `web`, auto-deploy conectado) activos; health, CSP estricta y cabeceras verificados en producción.
- Repo Git local inicializado en `main`; prototipo original en `legacy/` (ignorado por Git; copia de seguridad en temp local).
- Esquema `powergym` definido en `web/supabase/migrations/0001_powergym_schema.sql` y probado en PostgreSQL 17 local con `rls_isolation.sql`.
- Implementado en F1: login/logout con Supabase Auth, rechazo de perfiles inexistentes/inactivos, shell con navegación, Dashboard, CRUD de Miembros, Planes y Coaches (RLS y validación), modal accesible reutilizable, CSP con nonce y cabeceras estrictas.
- Pendiente de acción manual: aplicar la migración `0001` en el proyecto Supabase compartido y exponer `powergym` en PostgREST (Dashboard → API Settings); crear al menos un usuario de prueba y su perfil en `powergym.perfiles`.

## Evidencia local y producción
- `npm run verify` ✅: lint, typecheck, `check:secrets` (66 archivos), **15 tests Vitest**, build y presupuesto.
- `npm run test:e2e` ✅ **6/6** (Chrome local): 4 públicas + 2 panel con Supabase simulado; axe 0 violaciones en login, Dashboard, Miembros, Planes y Coaches; foco atrapado/Escape/restauración.
- PostgreSQL 17 temporal: stub Auth + migración `0001` + `rls_isolation.sql` ✅ (admin, coach, miembro, miembro2, admin inactivo, sin perfil, anon; RPC venta atómica con stock insuficiente y descuento inválido).
- Bundle `/`: 760 KB raw / 217 KB gzip; `/privacidad` 461 KB / 139 KB. 0 atributos `style` inline en TSX.
- **CI/CodeQL:** repo público `ecapdevilla/powergym`; CI `50310916809` ✅ (quality + job `rls` PostgreSQL 17 + SBOM + audit + E2E), CodeQL `50310916834` ✅ (0 alertas abiertas) sobre `e6c63d4`.
- **Producción:** https://powergym-beige.vercel.app (proyecto `powergym`, root `web`, auto-deploy GitHub conectado, variables Supabase configuradas); `check:prod` ✅ (health, CSP estricta, 0 estilos inline, cabeceras/HSTS) y `test:e2e:prod` **6/6** ✅ sobre `e6c63d4`.
- **Monitor:** workflow `Monitor de producción` cada 30 min contra `https://powergym-beige.vercel.app` (primer run manual `50311262639`).

## Cómo continuar (acción manual pendiente)
1. En Supabase Dashboard (proyecto compartido `uprtvsmxtrdjnwimiux`) → SQL Editor: pegar y ejecutar `web/supabase/migrations/0001_powergym_schema.sql`.
2. En Supabase Dashboard → Project Settings → API → **Exposed schemas**: añadir `powergym` (junto a las existentes) y guardar.
3. Crear un usuario de prueba en Authentication → Users y ejecutar `web/supabase/seed_admin.example.sql` reemplazando el correo por el del usuario (o insertar manualmente en `powergym.perfiles` con rol `admin`, `activo=true`).
4. Probar login en https://powergym-beige.vercel.app y verificar carga de Dashboard/Miembros/Planes/Coaches.
5. Implementar F2: Asistencia (UI), Rutinas, Inventario, Ventas POS (RPC `registrar_venta`), Pagos/Finanzas, Recordatorios y Configuración/usuarios (API route admin).
6. Completar F3/F4: backups/restore con drill, rendimiento de campo, documentación final, release `v1.0.0` y auditoría Playbook final.

## Rollback
- `git revert <sha>` o descartar el commit; el prototipo original está en `legacy/` y en la copia temporal de `AppData/Local/Temp/opencode/app-Gym-backup-2026-12-18`.
- No hay cambios en Supabase hasta que se aplique manualmente la migración; si se aplica, `drop schema powergym cascade` revierte todo el esquema (solo con aprobación).
