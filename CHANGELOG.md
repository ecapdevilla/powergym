# Changelog

Todos los cambios relevantes de PowerGym se documentan en este archivo. Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado [SemVer](https://semver.org/lang/es/).

## [1.1.0] - 2026-12-18 — Endurecimiento post-release: rate limit, OpenAPI y rollback drill

### Añadido
- **Rate limit en `/api/admin/create-user`:** 20 solicitudes/minuto por IP+admin con `Retry-After: 60` y respuesta 429; backend Upstash Redis REST opcional (`UPSTASH_REDIS_REST_*`/`KV_REST_API_*`) con fallback en memoria por instancia.
- **Contrato OpenAPI 3.1** (`docs/openapi.yaml`) para `/api/health` y `/api/admin/create-user` con esquemas, códigos 201/400/401/403/409/429/500 y seguridad bearer; **10 tests nuevos** (validación de payload/email, rate limit con ventana y fallback, contrato OpenAPI + health runtime) → **25 tests Vitest** + 7 E2E.
- **Validación extraída** a `web/src/lib/validation.ts` (email lineal, payload de creación de usuario, IP de cliente) reutilizada por la API route.
- **Rollback drill formal en Vercel:** promoción del deployment anterior (`c5760c3`, `dpl_GhMLmHi6nMtpBQGG9BkNsD6RTwPa`), health y `check:prod` OK; re-promoción del release `50b80fa` (`dpl_DBBSioAddTiEJ9eCddHrKRhSEWsh`), health `50b80fa` y `check:prod` OK.
- **Dependabot:** aplicado `@axe-core/playwright` 4.14.1; cerrados los PRs de actualizaciones mayores (TypeScript 7, ESLint 10, jest-dom 8, jsdom 31) pospuestas para ventana planificada; 0 PRs abiertos.
- **Accesibilidad axe 4.14:** corregidos nombres accesibles de `user-chip` y botones de producto POS (`b73eabd`); E2E 7/7 en local y producción con 0 violaciones.

### Cambios
- **Scorecard Playbook v2:** **57/60 = 95,0 % (Avanzado)** (D5, D6 y D9 suben a 4 con rollback drill, rate limit y contrato OpenAPI).

## [1.0.0] - 2026-12-18 — Release inicial full-stack

Primer release gestionado de PowerGym tras migrar el prototipo local a una aplicación full-stack con Next.js + Supabase y aplicar el Playbook v2 (F0–F4).

### Añadido
- **Backups y recuperación:** `npm run backup` (13 tablas, 19 filas, checksum SHA-256) y `scripts/restore-supabase.mjs` (dry-run por defecto, `--apply`, guard local/remoto, `--local-auth-stub`); drill verificado en PostgreSQL 17 local restaurando 13 tablas/19 filas y RLS.
- **Rendimiento de campo:** login LCP 1048 ms/CLS 0, privacidad LCP 940 ms/CLS 0, Dashboard autenticado LCP 1360 ms/CLS 0,0045; bundle `/` 772 KB raw / 221 KB gzip.
- **Verificación de seguridad en vivo:** `/api/admin/create-user` devuelve 401 sin token, crea usuario `coach` + perfil con admin (201) y se limpió el usuario QA; CodeQL 0 alertas tras corregir `js/polynomial-redos` con validación lineal de email.
- **Release `v1.0.0`:** tag anotado, GitHub Release, handoff y scorecard Playbook final **54/60 (90,0 %, Avanzado)**; monitor de producción activo.
- **Repositorio y documentación base:** `README.md`, `AGENTS.md`, `SECURITY.md`, `docs/PLAN_FASES.md`, `docs/REQUISITOS.md`, `docs/ADRS.md`, `docs/OPERACION.md`, `docs/SEGURIDAD.md`, `docs/PRIVACIDAD.md`, `docs/AUDITORIA_PLAYBOOK.md` y `docs/LEGACY_AUDIT.md`.
- **Diagnóstico del prototipo original:** auditoría del sistema HTML/localStorage (12 archivos, 11 páginas) conservado en `legacy/` solo como referencia local.
- **Aplicación Next.js 16 + React 19 + TypeScript + Tailwind** en `web/` con CSP por nonce, cabeceras de seguridad, error boundaries y pantalla de login accesible conectada a Supabase Auth.
- **Esquema `powergym` en Supabase** con tablas de perfiles, miembros, planes, coaches, asistencias, rutinas, productos, ventas, pagos, gastos, recordatorios y configuración; RLS por rol (`admin`, `coach`, `miembro`); RPC atómica `registrar_venta`; triggers de `updated_at`.
- **Pruebas RLS en PostgreSQL 17 local/CI** y pruebas unitarias/componente con Vitest.
- **Primer corte funcional:** login/logout, Dashboard con métricas, CRUD de Miembros, Planes y Coaches.
- **Producción real:** migración `0001` aplicada en Supabase compartido y esquema `powergym` expuesto en PostgREST; cuentas demo `demo@barberiaelcorte.com` y `powergym.demo@barberiaelcorte.com` con perfil `admin` activo y datos de ejemplo (coach, 2 miembros, asistencia, pago, gasto y recordatorio); deploy en https://powergym-beige.vercel.app verificado con `check:prod`, login real y E2E.
- **Fase 2 — Operación del gimnasio:** nuevas vistas con carga diferida (`next/dynamic`): **Asistencia** (entrada/salida), **Rutinas** (ejercicios, dificultad, asignación), **Inventario** (stock mínimo, alerta, valor), **Ventas POS** (carrito, descuento, recibo y RPC atómica `registrar_venta`), **Finanzas** (pagos, gastos, utilidad, filtro de periodo), **Recordatorios** (estados, WhatsApp, marcar enviado) y **Configuración** (datos del gimnasio, perfiles y creación de usuarios vía `/api/admin/create-user` con JWT admin + service role solo servidor). 7/7 E2E con axe 0 violaciones; bundle `/` 772 KB raw / 221 KB gzip.

### Eliminado (del prototipo, pendiente de paridad funcional)
- Contraseñas en texto plano en `localStorage`, credenciales demo visibles en login, botones de depuración (`forceCreateUsers`, `debugAuth`, `clearAllData`) y dependencia de CDNs para la lógica de datos.
