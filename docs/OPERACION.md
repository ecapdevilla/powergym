# Operación — PowerGym

Runbook para desplegar, verificar, monitorear y revertir PowerGym.

## Arquitectura operativa
- **App:** `web/` — Next.js 16 (App Router) + React 19 + TypeScript, desplegada en Vercel: https://powergym-beige.vercel.app (proyecto `powergym`, root directory `web`).
- **Datos/Auth:** Supabase (PostgreSQL 17 + Auth + RLS), esquema dedicado `powergym`.
- **Monitoreo:** `/api/health` + workflow `Monitor de producción` cada 30 min.
- **Costo:** plan gratuito de Vercel/Supabase; revisar límites antes de escalar.

## Variables de entorno
| Variable | Entorno | Uso |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Cliente/servidor | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Cliente/servidor | Anon key protegida por RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **Solo servidor** | API admin (crear usuarios); nunca en `NEXT_PUBLIC_*` |
| `NEXT_PUBLIC_APP_URL` | Cliente/servidor | URL pública de la app |
| `NEXT_PUBLIC_APP_NAME` | Cliente | Nombre visible (PowerGym) |
| `CHECK_TIMEOUT_MS` / `CHECK_ATTEMPTS` | Servidor/CI | Ajustes de `check:prod` |
| `UPSTASH_REDIS_REST_URL`/`TOKEN` o `KV_REST_API_URL`/`TOKEN` | Opcional servidor | Rate limit compartido de `/api/admin/create-user` (si faltan o fallan usa memoria por instancia; configurar en Vercel para multi-instancia) |

`.env.local` está ignorado por Git; en Vercel se configuran en Production y Preview.

## Migraciones Supabase
1. Revisar el SQL en `web/supabase/migrations/`.
2. Hacer backup lógico (`cd web && npm run backup`) y backup de Supabase; para restore usar `scripts/restore-supabase.mjs` (dry-run por defecto).
3. Aplicar en Supabase SQL Editor o `psql` con `ON_ERROR_STOP=1`; para el esquema nuevo, añadir `powergym` a los esquemas expuestos por PostgREST en Dashboard → API Settings.
4. Verificar con `npm run check:prod` y login de prueba.

## Desarrollo local
```bash
cd web
npm ci
cp .env.local.example .env.local
npm run dev
```
Verificación: `npm run verify` y `npm run test:e2e` (sin Chromium local: `PW_CHANNEL=chrome npm run test:e2e`).

## Despliegue y rollback
- **Despliegue:** push a `main` o `vercel deploy --prod` en el proyecto de Vercel.
- **Verificación post-despliegue:** `cd web && npm run check:prod` (disponibilidad, health, CSP estricta, 0 estilos inline y cabeceras) y `npm run test:e2e:prod` si aplica.
- **Rollback de código:** `git revert <sha>` + push, o Vercel → Deployments → Promote/Rollback. **Rollback ensayado (2026-12-18):** promoción del deployment `c5760c3` (`dpl_GhMLmHi6nMtpBQGG9BkNsD6RTwPa`) con health/`check:prod` OK y re-promoción del release `50b80fa` (`dpl_DBBSioAddTiEJ9eCddHrKRhSEWsh`) con health/`check:prod` OK.
- **Rollback de datos:** restaurar backup solo con aprobación humana; detalle en `docs/BACKUPS_Y_RECUPERACION.md`.

## Incidentes frecuentes
| Síntoma | Causa probable | Acción |
|---|---|---|
| Login falla para todos | Variables Supabase o cuota | Revisar Vercel env y estado de Supabase |
| Usuario entra y ve "sin perfil" | Falta fila en `powergym.perfiles` o `activo=false` | Crear/activar perfil en Supabase |
| Datos no cargan | Esquema `powergym` no expuesto en PostgREST o RLS | Revisar API Settings y políticas RLS |
| Error de venta | Stock insuficiente o RPC no aplicada | Revisar mensaje de `registrar_venta` y migración |
| Monitor falla en CSP/cabeceras | Cambio en `proxy.ts` o `next.config.mjs` | Revisar cabeceras, revertir si aplica |

## Mantenimiento
- Semanal: revisar monitor y alertas de Dependabot/CodeQL.
- Trimestral: revisión de dependencias, RLS, backups y rotación de llaves.
- Responsable: Estiben Rafael Capdevilla Pacheco — estiben.capdevilla@gmail.com.
