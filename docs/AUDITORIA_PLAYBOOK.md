# Auditoría Playbook de Desarrollo v2 — PowerGym

Evaluación inicial (2026-12-18) del prototipo HTML/localStorage antes de la reconstrucción full-stack. Se actualizará al cierre de cada fase.

## 1. Scorecard inicial
| # | Dimensión | Puntaje | Evidencia y brecha principal |
|---|---|---:|---|
| D1 | Requisitos y trazabilidad | 1 | 11 páginas funcionales identificadas; sin especificación formal. Ahora `docs/REQUISITOS.md`. |
| D2 | Diseño y arquitectura | 1 | Todo en cliente con `localStorage`; sin backend ni separación de capas. |
| D3 | Código y control de versiones | 0 | Sin Git, sin lint/tipos; ~7.400 líneas HTML/JS con `onclick` y `innerHTML`. |
| D4 | Pruebas y verificación | 0 | Sin pruebas ni CI. |
| D5 | CI/CD, releases y entornos | 0 | Sin repositorio remoto, pipeline ni despliegue. |
| D6 | Errores y resiliencia | 1 | `try/catch` aislados; sin manejo de errores de red ni reintentos. |
| D7 | Observabilidad y operación | 0 | Solo `console.log` (incluye credenciales); sin health ni monitoreo. |
| D8 | Datos, migraciones y calidad | 0 | JSON en `localStorage`, contraseñas en texto plano, sin integridad referencial. |
| D9 | Integraciones y contratos | 1 | Consumo de CDNs (Tailwind, Font Awesome, Chart.js) y `wa.me`; sin contratos propios. |
| D10 | Seguridad, privacidad y cumplimiento | 0 | Auth y autorización en cliente, credenciales demo visibles, XSS por `innerHTML`, sin CSP. |
| D11 | UX y accesibilidad | 1 | UI funcional pero sin axe, sin foco atrapado en modales ni etiquetas consistentes. |
| D12 | Rendimiento, escalabilidad y FinOps | 1 | Sin presupuesto; CDN externos; datos solo locales. |
| D13 | Backups y recuperación | 0 | Sin respaldo ni recuperación. |
| D14 | Documentación, contexto y agentes IA | 0 | Sin README ni documentación. |
| D15 | Mantenimiento y ciclo de vida | 0 | Sin versionado, dependencias fijadas ni mantenimiento. |

**Total inicial: 6 / 60 (10,0 %) — Inicial.**

## 2. Hallazgos priorizados
| # | Hallazgo | Severidad | Plan |
|---|---|---|---|
| 1 | Contraseñas en texto plano y auth en cliente | Crítica | ADR-001/002: Supabase Auth + RLS por rol; eliminar `localStorage` como fuente de verdad |
| 2 | Funciones destructivas/debug expuestas (`clearAllData`, `forceCreateUsers`) | Crítica | No migrar; nueva app sin herramientas de debug |
| 3 | Sin backend, respaldo ni multiusuario | Alta | PostgreSQL en esquema `powergym`, backups y restore probados |
| 4 | XSS por `innerHTML` + `onclick` inline | Alta | React (escape automático), CSP con nonce, sin `dangerouslySetInnerHTML` |
| 5 | CDNs sin control ni CSP | Media | Dependencias npm con lockfile; fuentes y estilos propios; CSP estricta |
| 6 | Sin pruebas, CI ni documentación | Alta | Vitest, Playwright+axe, job RLS PostgreSQL 17, CI/CodeQL/Dependabot |
| 7 | Accesibilidad incompleta | Media | Diseño accesible desde el inicio + axe E2E + foco en modales |
| 8 | Integridad de ventas/stock | Alta | RPC atómica `registrar_venta` (ADR-004) |
| 9 | Sin observabilidad | Media | `/api/health`, logs JSON sin PII, `check:prod` y monitor |
| 10 | Sin operación ni ciclo de vida | Media | Runbook, release SemVer, rollback, Dependabot y revisión trimestral |

## 3. Avance iteración 1 (2026-12-18)
- **D1/D2/D3/D14:** requisitos, ADR-001..005, repo Git, `AGENTS.md`, documentación base y arquitectura Next.js + Supabase (`powergym`).
- **D4:** 15 tests Vitest (utilidades, login, CSP proxy, validadores `check-production`) + 6 E2E Playwright/axe + `rls_isolation.sql` en PostgreSQL 17.
- **D8:** esquema `powergym` con 13 tablas, RLS por rol, funciones `SECURITY DEFINER` con `search_path` fijo, RPC `registrar_venta` atómica y seed de catálogo; prueba local de aislamiento y RPC superada.
- **D10:** CSP con nonce, `style-src 'self'`, 0 atributos `style` en TSX, cabeceras COOP/CORP/X-Permitted, escaneo de secretos, auth real Supabase y contraseñas fuera de la app.
- **D11:** login y vistas principales con axe 0 violaciones; modal con `role=dialog`, foco atrapado, Escape y restauración.
- **D12:** bundle `/` 760 KB raw / 217 KB gzip con presupuesto en CI/verify.
- **CI/CD:** repo público `ecapdevilla/powergym`, Vercel `powergym` (https://powergym-beige.vercel.app, root `web`); CI `50310916809` ✅ (quality con 15 tests + 6 E2E, SBOM, audit y job `rls` PostgreSQL 17), CodeQL `50310916834` ✅ (0 alertas); `check:prod` OK y `test:e2e:prod` 6/6 ✅ sobre `e6c63d4`; monitor programado activo.
- **Supabase producción:** migración `0001` aplicada vía SQL Editor (2026-12-18), esquema `powergym` expuesto en PostgREST (19 paths), perfil admin para `demo@barberiaelcorte.com` y datos demo cargados; login real y Dashboard con datos verificados en producción con usuario QA temporal eliminado después.
- **Fase 2 completada (2026-12-18):** Asistencia, Rutinas, Inventario, Ventas POS con RPC atómica, Finanzas (pagos/gastos), Recordatorios y Configuración/usuarios (API admin con JWT + service role en servidor); vistas con `next/dynamic`, 7/7 E2E con axe 0 violaciones, 15 tests Vitest, bundle `/` 772 KB raw / 221 KB gzip. CI `50318947077` ✅ (quality + job `rls`), CodeQL `50318947071` ✅ (0 alertas tras corregir `js/polynomial-redos` en la validación de email), deploy `41077be` en producción con `check:prod` OK, `test:e2e:prod` 7/7 y smoke real de las 7 vistas F2 con datos de Supabase sin errores.
- **Pendiente:** backups/restore con drill, release `v1.0.0` formal, medición de campo y revisión con usuarios/pentest.

## 4. Objetivo
Llevar el proyecto a **≥ 50/60 (Avanzado)** con foco en seguridad, datos, pruebas y operación, replicando las prácticas de Barbería El Corte (CSP estricta, RLS probada en CI, E2E axe, backups, monitoreo, documentación viva).

## 5. Evaluación final v1.0.0 (2026-12-18)
| # | Dimensión | Puntaje | Evidencia principal |
|---|---|---:|---|
| D1 | Requisitos y trazabilidad | 4 | `docs/REQUISITOS.md` (14 RF + 7 RNF con evidencia) |
| D2 | Diseño y arquitectura | 4 | ADR-001..005, Next.js 16 + Supabase `powergym`, vistas modulares y `next/dynamic` |
| D3 | Código y control de versiones | 3 | TypeScript estricto, ESLint, repo limpio; sin revisión por pares (proyecto unipersonal) |
| D4 | Pruebas y verificación | 4 | 15 Vitest + 7 E2E Playwright/axe + job `rls` PostgreSQL 17 + smoke real de 7 vistas F2; brecha: E2E en proyecto Supabase de pruebas separado |
| D5 | CI/CD, releases y entornos | 4 | CI quality+rls, CodeQL, Vercel auto-deploy, releases `v1.0.0` y `v1.1.0`, rollback drill formal `c5760c3` ↔ `50b80fa` con `check:prod` OK |
| D6 | Errores y resiliencia | 4 | RPC atómica, restricciones/stock, validación, rate limit 20/min en API admin (429 + `Retry-After`, Upstash opcional con fallback memoria); sin pruebas de carga formales |
| D7 | Observabilidad y operación | 3 | `/api/health`, monitor 30 min, `check:prod`, runbook; sin APM/RUM de terceros (decisión de privacidad) |
| D8 | Datos, migraciones y calidad | 4 | Migración `0001` aplicada/verificada, RLS por rol, drill de restore 13 tablas/19 filas |
| D9 | Integraciones y contratos | 4 | Supabase Auth/PostgREST/RPC, contrato **OpenAPI 3.1** (`docs/openapi.yaml`) para health y API admin con pruebas runtime/estructura, API admin verificada 401/201 |
| D10 | Seguridad, privacidad y cumplimiento | 4 | CSP estricta con nonce, 0 estilos inline, headers COOP/CORP/HSTS, RLS, API admin 401/201, CodeQL 0 alertas; brecha: pentest externo |
| D11 | UX y accesibilidad | 4 | 0 violaciones axe en login, 10 vistas y modales; foco atrapado/Escape/restauración; brecha: revisión manual con usuarios |
| D12 | Rendimiento, escalabilidad y FinOps | 4 | Presupuesto CI 772/221 KB, lazy-loading, LCP 940–1360 ms, CLS ≤0,0045; sin pruebas de carga formales |
| D13 | Backups y recuperación (DR) | 4 | `npm run backup` + `restore-supabase.mjs` + drill local; brecha: drill en proyecto Supabase remoto de pruebas |
| D14 | Documentación, contexto y agentes IA | 3 | README, AGENTS, ADR, requisitos, operación, seguridad, privacidad, backups, release, handoffs y changelog |
| D15 | Mantenimiento y ciclo de vida | 4 | Release `v1.0.0`, Dependabot semanal, política de parches y revisión trimestral 2027-03-18; brecha: SLA formal |

**Total final (v1.1.0): 57 / 60 = 95,0 % — Avanzado.**

### Cierre y trazabilidad de release
- **CI/CodeQL finales:** CI `50321494737` ✅ (quality + job `rls` PostgreSQL 17), CodeQL `50321494127` ✅ **0 alertas** sobre `c5760c3` (se corrigieron avisos `js/polynomial-redos` en la validación de email de la API admin y `js/insecure-temporary-file` / `js/file-access-to-http` en los scripts de backup/restore).
- **Producción:** https://powergym-beige.vercel.app con `check:prod` OK, `test:e2e:prod` 7/7 y smoke real de las 7 vistas F2 con la cuenta demo.
- **Drill de restore:** 13 tablas / 19 filas / RLS verificada en PostgreSQL 17 local.
- **Release:** `v1.0.0` con tag anotado y GitHub Release; portafolio actualizado en https://ecapdevilla.github.io/portafolio-ecapdevilla/ (19 proyectos).
