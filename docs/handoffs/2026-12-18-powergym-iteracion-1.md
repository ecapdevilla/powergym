# Handoff — PowerGym iteración 1 (2026-12-18)

## Estado
- Proyecto `app-Gym` reconstruido como full-stack en `web/` (Next.js 16 + React 19 + TypeScript + Supabase).
- Repo GitHub público `ecapdevilla/powergym` y proyecto Vercel `powergym` (https://powergym-beige.vercel.app, root directory `web`, auto-deploy conectado) activos; health, CSP estricta y cabeceras verificados en producción.
- Repo Git local inicializado en `main`; prototipo original en `legacy/` (ignorado por Git; copia de seguridad en temp local).
- Esquema `powergym` definido en `web/supabase/migrations/0001_powergym_schema.sql` y probado en PostgreSQL 17 local con `rls_isolation.sql`.
- Implementado en F1: login/logout con Supabase Auth, rechazo de perfiles inexistentes/inactivos, shell con navegación, Dashboard, CRUD de Miembros, Planes y Coaches (RLS y validación), modal accesible reutilizable, CSP con nonce y cabeceras estrictas.
- **Supabase producción (aplicado el 2026-12-18):** migración `0001` ejecutada en SQL Editor del proyecto compartido `uprtvsmxtrdjnwimiux` (`Success. No rows returned`); esquema `powergym` expuesto en PostgREST (`alter role authenticator set pgrst.db_schemas = 'public, storage, graphql_public, manillas, reservas, barberia, powergym'` + `notify pgrst, 'reload config'` y `'reload schema'`); verificado `powergym` responde 200 con 19 paths (13 tablas + RPCs).
- **Perfil y datos demo:** perfil `admin` activo en `powergym.perfiles` para la cuenta `demo@barberiaelcorte.com` (misma contraseña actual que ya conoces; no se modificó). Datos demo insertados: coach Carlos Rodríguez, miembros Ana García (Plan Mensual Básico) y Luis Martínez (Plan Premium), 1 asistencia de hoy, 1 pago de $80.000, 1 gasto de $20.000 y 1 recordatorio. El login real se verificó en producción con un usuario QA temporal que se eliminó al terminar (sin dejar credenciales).

## Evidencia local y producción
- `npm run verify` ✅: lint, typecheck, `check:secrets` (66 archivos), **15 tests Vitest**, build y presupuesto.
- `npm run test:e2e` ✅ **6/6** (Chrome local): 4 públicas + 2 panel con Supabase simulado; axe 0 violaciones en login, Dashboard, Miembros, Planes y Coaches; foco atrapado/Escape/restauración.
- PostgreSQL 17 temporal: stub Auth + migración `0001` + `rls_isolation.sql` ✅ (admin, coach, miembro, miembro2, admin inactivo, sin perfil, anon; RPC venta atómica con stock insuficiente y descuento inválido).
- Bundle `/`: 760 KB raw / 217 KB gzip; `/privacidad` 461 KB / 139 KB. 0 atributos `style` inline en TSX.
- **CI/CodeQL:** repo público `ecapdevilla/powergym`; CI `50310916809` ✅ (quality + job `rls` PostgreSQL 17 + SBOM + audit + E2E), CodeQL `50310916834` ✅ (0 alertas abiertas) sobre `e6c63d4`.
- **Producción:** https://powergym-beige.vercel.app (proyecto `powergym`, root `web`, auto-deploy GitHub conectado, variables Supabase configuradas); `check:prod` ✅ (health, CSP estricta, 0 estilos inline, cabeceras/HSTS) y `test:e2e:prod` **6/6** ✅ sobre `e6c63d4`.
- **Monitor:** workflow `Monitor de producción` cada 30 min contra `https://powergym-beige.vercel.app` (primer run manual `50311262639`).

## Cómo continuar
1. Probar login en https://powergym-beige.vercel.app con la cuenta demo `demo@barberiaelcorte.com` (misma contraseña actual) y verificar Dashboard/Miembros/Planes/Coaches con datos reales; el flujo ya fue validado con un usuario QA temporal eliminado después.
2. Implementar F2: Asistencia (UI), Rutinas, Inventario, Ventas POS (RPC `registrar_venta`), Pagos/Finanzas, Recordatorios y Configuración/usuarios (API route admin).
3. Completar F3/F4: backups/restore con drill, rendimiento de campo, documentación final, release `v1.0.0` y auditoría Playbook final.
4. Para futuros administradores: crear el usuario en Supabase Auth y ejecutar `web/supabase/seed_admin.example.sql` cambiando el correo (o insertar en `powergym.perfiles` con rol `admin`, `activo=true`).

## Rollback
- `git revert <sha>` o descartar el commit; el prototipo original está en `legacy/` y en la copia temporal de `AppData/Local/Temp/opencode/app-Gym-backup-2026-12-18`.
- No hay cambios en Supabase hasta que se aplique manualmente la migración; si se aplica, `drop schema powergym cascade` revierte todo el esquema (solo con aprobación).
