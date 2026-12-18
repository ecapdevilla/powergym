# Plan de fases y bitácora — PowerGym

Basado en el Playbook de Desarrollo de Alto Nivel v2. Fecha de inicio de la reconstrucción: 2026-12-18.

## Resumen de fases
| Fase | Objetivo | Estado |
|---|---|---|
| **F0 — Descubrimiento y fundación** | Auditoría del prototipo, requisitos, ADR, repo, esquema y herramientas | En curso |
| **F1 — Núcleo full-stack** | Auth real, RLS, shell, Dashboard, Miembros, Planes, Coaches, Asistencia | En curso |
| **F2 — Operación del gimnasio** | Rutinas, Inventario, Ventas POS con RPC atómica, Pagos, Finanzas, Recordatorios | Pendiente |
| **F3 — Endurecimiento y operación** | Seguridad (CSP/OWASP), accesibilidad axe, rendimiento, observabilidad, backups, CI/CD, deploy | Completada |
| **F4 — Release y auditoría** | Versión `v1.0.0`, handoff, scorecard Playbook y monitoreo | Completada |

## F0 — Descubrimiento y fundación
- [x] Auditoría del prototipo original (11 páginas, `localStorage`, contraseñas en texto plano) en `docs/LEGACY_AUDIT.md`; copia de seguridad local y `legacy/` ignorado por Git.
- [x] Requisitos funcionales/no funcionales en `docs/REQUISITOS.md`; ADR-001..005 en `docs/ADRS.md`.
- [x] Repositorio Git inicializado con `main`, `.gitignore`, `AGENTS.md`, `README.md`, `SECURITY.md`.
- [x] Migración `0001_powergym_schema.sql` creada y probada en PostgreSQL 17 local con `rls_isolation.sql` (RLS por rol, RPC `registrar_venta` atómica, stock y descuento).
- [x] Repositorio remoto en GitHub (`ecapdevilla/powergym`, público para habilitar CodeQL) y proyecto en Vercel (`powergym`, https://powergym-beige.vercel.app) con root directory `web` y auto-deploy conectado.
- [x] Migración `0001` aplicada en Supabase compartido (`uprtvsmxtrdjnwimiux`) el 2026-12-18 vía SQL Editor; esquema `powergym` expuesto en PostgREST (`pgrst.db_schemas` + `reload config/schema`); perfil `admin` activo para `demo@barberiaelcorte.com` y datos demo cargados (1 coach, 2 miembros, 1 asistencia, 1 pago, 1 gasto, 1 recordatorio); login real verificado en producción con usuario QA temporal (eliminado después).

## F1 — Núcleo full-stack
- [x] Scaffold Next.js 16 + React 19 + TypeScript + Tailwind con CSP por nonce y cabeceras de seguridad.
- [x] Cliente Supabase (`schema: "powergym"`) y flujo de sesión (login, perfil, rechazo de inactivos/sin perfil, logout).
- [x] Shell accesible con navegación y vista por rol (`admin`, `coach`, `miembro`).
- [x] Dashboard con métricas reales (miembros activos, asistencias hoy, ingresos/gastos/Utilidad del mes, stock bajo).
- [~] Vistas Miembros, Planes y Coaches con CRUD y validación; Asistencia pendiente (esquema listo).
- [x] Pruebas unitarias/componente (15) y E2E (6) con Supabase simulado; RLS local en PostgreSQL 17.

### Evidencia local iteración 1 (2026-12-18)
- `npm run verify` ✅: lint, typecheck, escaneo de secretos (66 archivos), **15/15 tests Vitest**, build y presupuesto OK.
- `npm run test:e2e` ✅ **6/6** (Chrome local): 4 públicas (CSP/axe/privacidad) + 2 panel (login simulado, Dashboard/Miembros/Planes/Coaches con axe 0 violaciones, modal con foco atrapado/Escape).
- PostgreSQL 17 temporal: migración `0001` aplicada + `rls_isolation.sql` ✅ (admin/coach/miembro/inactivo/sin perfil/anon + RPC venta atómica con stock insuficiente y descuento inválido).
- Bundle `/`: **760 KB raw / 217 KB gzip** (límite 850/240); `/privacidad` 461/139.
- HTML SSR: 0 atributos `style` inline; CSP `script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self'`; cabeceras COOP/CORP/X-Permitted/HSTS.

## F2 — Operación del gimnasio — Completada (2026-12-18)
- [x] Asistencia: registro de entrada/salida, listado del día y conteo de presentes (`AsistenciaView.tsx`).
- [x] Rutinas con ejercicios (`nombre | series | repeticiones | descanso`), tipo, dificultad, coach y asignación a miembros (`RutinasView.tsx`).
- [x] Inventario con categoría, SKU, precio/costo, stock mínimo, alerta de stock bajo y CRUD admin (`InventarioView.tsx`).
- [x] Ventas POS con carrito, miembro/cliente ocasional, método de pago, descuento, recibo detallado y RPC atómica `registrar_venta` (`VentasView.tsx`).
- [x] Finanzas con pagos de membresía, gastos, filtro por periodo, ingresos/utilidad y CRUD (`FinanzasView.tsx`).
- [x] Recordatorios con tipos, estados, enviado/programado, enlaces WhatsApp y marcado como enviado (`RecordatoriosView.tsx`).
- [x] Configuración del gimnasio, listado de perfiles y creación de usuarios (`ConfiguracionView.tsx` + `/api/admin/create-user` con verificación JWT + rol admin y service role solo en servidor).
- [x] Vistas F2 con carga diferida (`next/dynamic`), E2E de las 7 vistas con axe 0 violaciones y venta POS simulada (suite **7/7**); bundle `/` 772 KB raw / 221 KB gzip.

## F3 — Endurecimiento y operación — Completada (2026-12-18)
- [x] RLS probada en PostgreSQL 17 (local/CI) para tablas y roles.
- [x] CSP estricta sin `'unsafe-inline'` en scripts ni estilos, 0 atributos `style`, HSTS y cabeceras.
- [x] Axe sin violaciones en login, vistas F1 y módulos F2; teclado/foco en modales.
- [x] Presupuesto de rendimiento y lazy-loading de vistas F2 (`next/dynamic`); bundle `/` 772 KB raw / 221 KB gzip.
- [x] CI (lint, tipos, tests, build, audit, SBOM, E2E, job RLS) + CodeQL (0 alertas) + Dependabot.
- [x] `check:prod` endurecido y monitor programado.
- [x] Backups/restore con RPO/RTO: `backup-supabase.mjs` (13 tablas/19 filas/checksum) y `restore-supabase.mjs` (dry-run/apply/guard local) + drill en PostgreSQL 17 local (13 tablas/19 filas y RLS verificados).
- [x] Rendimiento de campo medido en producción: login LCP 1048 ms/CLS 0, privacidad LCP 940 ms/CLS 0, Dashboard autenticado LCP 1360 ms/CLS 0,0045.
- [x] API admin verificada en vivo: 401 sin token, 201 con admin + perfil `coach` y limpieza del usuario QA.

## F5 — Endurecimiento post-release v1.1.0 — Completada (2026-12-18)
- [x] Rate limit en `/api/admin/create-user` (20/min IP+admin, 429 + `Retry-After`, Upstash REST opcional con fallback memoria) y validación extraída a `lib/validation.ts`.
- [x] Contrato OpenAPI 3.1 (`docs/openapi.yaml`) y 10 tests nuevos (25 Vitest): validación, rate limit, contrato y health runtime.
- [x] Rollback drill formal en Vercel (`c5760c3` → `50b80fa`) con health y `check:prod` en ambos estados.
- [x] Dependabot: axe-core 4.14.1 aplicado; PRs de actualizaciones mayores cerrados con nota; 0 PRs abiertos.
- [x] Scorecard actualizado a **57/60 = 95,0 % (Avanzado)**.

## F4 — Release y auditoría — Completada (2026-12-18)
- [x] Versión `1.0.0` en `web/package.json` y `package-lock.json`.
- [x] Release notes en `CHANGELOG.md`, scorecard final en `docs/AUDITORIA_PLAYBOOK.md` (**54/60 = 90,0 %, Avanzado**) y handoff `docs/handoffs/2026-12-18-release-v1.0.0.md`.
- [x] Tag anotado `v1.0.0`, GitHub Release y verificación de monitor de producción.
- [x] Portafolio actualizado con PowerGym (19 proyectos) y publicado en GitHub Pages.

## Bitácora
| Fecha | Fase | Cambio | Commit | Evidencia |
|---|---|---|---|---|
| 2026-12-18 | F0 | Auditoría del prototipo y fundación documental | `34214b4` | `docs/LEGACY_AUDIT.md`, requisitos, ADR, repo Git `ecapdevilla/powergym` y proyecto Vercel `powergym` |
| 2026-12-18 | F1 | Scaffold Next.js, migración `0001_powergym_schema.sql`, RLS local y corte vertical (auth, Dashboard, Miembros, Planes, Coaches) | `34214b4` + `e6c63d4` + `33c503d` | Local: 15 tests, 6 E2E, verify ✅, RLS PG17 ✅, bundle 760/217 KB; CI `50310916809` ✅ (quality + rls), CodeQL `50310916834` ✅ (0 alertas); deploy `e6c63d4` en https://powergym-beige.vercel.app con `check:prod` OK, `test:e2e:prod` 6/6 ✅ y monitor `50311262639` ✅ |
| 2026-12-18 | F1 | Migración `0001` aplicada en Supabase compartido y esquema `powergym` expuesto; perfil demo admin + datos demo; login real verificado en producción | `42ac09e` | SQL Editor `Success. No rows returned`; PostgREST `powergym` 200 con 19 paths; RLS real y login demo verificados; usuario QA temporal eliminado |
| 2026-12-18 | F2 | Asistencia, Rutinas, Inventario, Ventas POS (RPC atómica), Finanzas (pagos/gastos), Recordatorios y Configuración/usuarios (API admin) | `2d64ae4` + `41077be` | Local: 15 tests, **7 E2E** (axe 0 en 7 vistas F2 + venta POS simulada), verify ✅, bundle `/` 772/221 KB; CI `50318947077` ✅ (quality + rls), CodeQL `50318947071` ✅ (0 alertas, tras corregir ReDoS en validación de email); deploy `41077be` con `check:prod` OK, `test:e2e:prod` 7/7 ✅ y smoke real de las 7 vistas F2 con la cuenta demo sin errores |
| 2026-12-18 | F3 | Backups/restore con checksum y guard local, drill PostgreSQL 17, rendimiento de campo y prueba de API admin en producción | `24a6e22` + `c5760c3` | Backup 13 tablas/19 filas/checksum `7d82421c55b2…`; restore local 13/19 + RLS OK; LCP 940–1360 ms, CLS ≤0,0045; API admin 401/201/limpieza OK; CI `50321494737` ✅, CodeQL `50321494127` ✅ 0 alertas (corregidos avisos `js/insecure-temporary-file` y `js/file-access-to-http` en scripts) |
| 2026-12-18 | F4 | Release `v1.0.0`, tag anotado, GitHub Release, monitor y scorecard final 54/60 (90,0 %) | tag `v1.0.0` | `verify` ✅, 15 tests, 7/7 E2E, CI/CodeQL en verde, `check:prod` y `test:e2e:prod` 7/7 ✅, scorecard final inicial 54/60 (90,0 %, Avanzado) |
| 2026-12-18 | F5 | Post-release: rate limit API admin + validación, OpenAPI 3.1, 25 tests, rollback drill Vercel, axe-core 4.14.1, PRs Dependabot cerrados, release v1.1.0 | tag `v1.1.0` (`b73eabd`) | Local: verify ✅ 25 tests, 7 E2E; rollback `c5760c3` ↔ `50b80fa` OK con `check:prod`; CI `50324474897` ✅, CodeQL `50324474873` ✅ 0 alertas; deploy `b73eabd` con `check:prod` OK y `test:e2e:prod` 7/7 ✅; corrección accesible axe 4.14 (`user-chip` y botones POS); scorecard **57/60 (95,0 %)** |
