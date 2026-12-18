# Matriz de requisitos — PowerGym

Documento vivo iniciado el 2026-12-18. Cada requisito tiene criterio de aceptación verificable y evidencia en código, pruebas o documentación.

## Requisitos funcionales (RF)
| ID | Requisito | Criterio de aceptación | Implementación / evidencia | Estado |
|---|---|---|---|---|
| RF-01 | Autenticación y roles | Usuario con cuenta Supabase Auth inicia sesión; perfil en `powergym.perfiles` con rol `admin`, `coach` o `miembro` y `activo=true`; inactivos o sin perfil son rechazados | `web/src/components/auth-screens.tsx`, `web/src/components/app-shell.tsx`, RLS `powergym.perfiles` | En curso |
| RF-02 | Autorización por rol | `admin` gestiona todo; `coach` gestiona operación (miembros, asistencias, rutinas, ventas); `miembro` solo consulta su información | Migración `0001`, helpers RLS, pruebas `rls_isolation.sql` | En curso |
| RF-03 | Dashboard | Muestra miembros activos, asistencias de hoy, ingresos del mes, stock bajo y miembros recientes | `DashboardView.tsx`, consultas Supabase | Pendiente |
| RF-04 | Miembros | Listar, buscar, crear, editar y eliminar miembros con plan, coach, contacto y estado | `MiembrosView.tsx`, `MiembroModal.tsx`, tabla `miembros` | En curso |
| RF-05 | Planes | CRUD de planes con precio, duración y características | `PlanesView.tsx`, `PlanModal.tsx`, tabla `planes` | En curso |
| RF-06 | Coaches | CRUD de coaches con especialidad, experiencia y horario | `CoachesView.tsx`, `CoachModal.tsx`, tabla `coaches` | En curso |
| RF-07 | Asistencia | Registrar entrada/salida de miembros, listar asistencias del día e historial | `AsistenciaView.tsx`, tabla `asistencias`; E2E panel F2 | ✅ |
| RF-08 | Rutinas | CRUD de rutinas con ejercicios y asignación a un miembro | `RutinasView.tsx`, tabla `rutinas`; E2E panel F2 | ✅ |
| RF-09 | Inventario | CRUD de productos con precio, costo, stock, stock mínimo y alerta | `InventarioView.tsx`, tabla `productos`; E2E panel F2 | ✅ |
| RF-10 | Ventas POS | Carrito de productos, miembro opcional, método de pago, descuento, total y descuento atómico de stock vía RPC | `VentasView.tsx`, RPC `registrar_venta`, tablas `ventas`/`venta_items`; E2E panel F2 (venta simulada) | ✅ |
| RF-11 | Pagos y finanzas | Registrar pagos de membresía y gastos; resumen de ingresos, gastos y utilidad por periodo | `FinanzasView.tsx`, tablas `pagos`/`gastos`; E2E panel F2 | ✅ |
| RF-12 | Recordatorios | CRUD de recordatorios con plantilla de mensaje, estado y enlace WhatsApp | `RecordatoriosView.tsx`, tabla `recordatorios`; E2E panel F2 | ✅ |
| RF-13 | Configuración y usuarios | Editar datos del gimnasio; `admin` crea usuarios de Auth + perfil vía API route con service role solo en servidor | `ConfiguracionView.tsx`, `/api/admin/create-user`, tabla `configuracion`; E2E panel F2 | ✅ |
| RF-14 | Respaldo y exportación | Exportar datos del gimnasio a JSON/CSV y respaldo lógico completo con restore verificado | `backup-supabase.mjs` (13 tablas/19 filas/checksum), `restore-supabase.mjs` (dry-run/apply/guard), drill local PostgreSQL 17; `docs/BACKUPS_Y_RECUPERACION.md` | ✅ |

## Requisitos no funcionales (RNF)
| ID | Requisito | Criterio de aceptación | Implementación / evidencia | Estado |
|---|---|---|---|---|
| RNF-01 | Seguridad de aplicación | CSP con nonce y `strict-dynamic`, `style-src 'self'` sin inline, cabeceras completas, service key solo servidor, RLS en todas las tablas, 0 secretos, SAST/SBOM/audit | `proxy.ts`, `next.config.mjs`, migraciones, CI/CodeQL (`50318947071`, 0 alertas), API admin 401/201 verificada | ✅ |
| RNF-02 | Privacidad | Política `/privacidad`, inventario de datos, logs sin PII, mínimo privilegio | `privacidad/page.tsx`, `docs/PRIVACIDAD.md`, `docs/SEGURIDAD.md` | ✅ |
| RNF-03 | Accesibilidad WCAG 2.2 AA | 0 violaciones axe en login y vistas; etiquetas, contraste, foco, modales con trampa de foco/Escape | E2E Playwright + axe-core (7/7, 0 violaciones) | ✅ |
| RNF-04 | Rendimiento | Presupuesto de bundle en CI; vistas pesadas con carga diferida; LCP/CLS medidos | `check-budget.mjs` (772/221 KB), `next/dynamic`, `docs/RENDIMIENTO.md` (LCP 940–1360 ms, CLS ≤0,0045) | ✅ |
| RNF-05 | Disponibilidad y operación | `/api/health`, monitor programado, `check:prod`, logs estructurados, runbook | `api/health`, `check-production.mjs`, monitor workflow, `docs/OPERACION.md` | ✅ |
| RNF-06 | Calidad y CI/CD | `verify` + E2E + job RLS PostgreSQL 17 + CodeQL + audit + SBOM en verde antes de integrar; SemVer y rollback | CI/CodeQL verdes, release `v1.0.0`, `docs/RELEASE.md` | ✅ |
| RNF-07 | Mantenimiento | Dependabot semanal, política de parches y revisión trimestral | `.github/dependabot.yml`, `docs/RELEASE.md`, `docs/OPERACION.md` | ✅ |
