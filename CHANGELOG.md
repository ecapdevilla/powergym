# Changelog

Todos los cambios relevantes de PowerGym se documentan en este archivo. Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado [SemVer](https://semver.org/lang/es/).

## [Sin publicar] - 2026-12-18 — Migración a full-stack real

### Añadido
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
