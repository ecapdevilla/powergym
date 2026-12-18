# Registro de decisiones de arquitectura (ADR) — PowerGym

## ADR-001 — Next.js + Supabase con esquema dedicado `powergym`
- **Contexto:** el prototipo es HTML/JS con datos en `localStorage` y contraseñas en texto plano; se requiere multiusuario real, seguridad y despliegue gestionado. El proyecto Supabase de la cuenta es compartido por varios esquemas (`barberia`, `public`, `manillas`, `reservas`).
- **Decisión:** construir la aplicación en `web/` con Next.js 16 + React 19 + TypeScript y Supabase (`@supabase/supabase-js`, schema `powergym`). Las tablas viven en el esquema `powergym` con RLS y se exponen por PostgREST; Auth usa el proyecto compartido.
- **Consecuencias:** se reutiliza infraestructura y backups existentes sin mezclar tablas con otros productos. Requiere aplicar la migración SQL en el proyecto compartido y añadir `powergym` a los esquemas expuestos. El cliente solo usa anon key; la service role vive únicamente en API routes del servidor.

## ADR-002 — Gimnasio único con autorización por rol y RLS
- **Contexto:** el prototipo gestiona un solo gimnasio con roles `admin`, `coach` y `member`; no existe requisito de múltiples organizaciones.
- **Decisión:** modelar un gimnasio único (tabla `configuracion` de una fila) con perfiles de rol `admin`, `coach`, `miembro` y políticas RLS basadas en helpers `SECURITY DEFINER` (`current_role`, `is_admin`, `is_staff`, `my_member_id`). `admin` gestiona todo; `coach` gestiona miembros/asistencias/rutinas/ventas; `miembro` solo lee su perfil, su membresía, sus asistencias, sus rutinas y sus pagos.
- **Consecuencias:** menor complejidad que multi-tenant y permisos explícitos por tabla. Si en el futuro se requiere multi-gimnasio, se añadirá `gimnasio_id` con migración expand–contract.

## ADR-003 — CSP con nonce por petición y estilos sin inline
- **Contexto:** Playbook v2 exige CSP fuerte y el proyecto de referencia ya validó el patrón con Next.js 16.
- **Decisión:** generar nonce por petición en `web/src/proxy.ts` y emitir `script-src 'self' 'nonce-…' 'strict-dynamic'`, `style-src 'self'` sin `'unsafe-inline'` ni `style-src-attr`, `frame-ancestors 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` y `connect-src`/`img-src` limitados a self y `*.supabase.co`. Las páginas usan `await connection()` para renderizado dinámico.
- **Consecuencias:** todas las páginas son dinámicas; los estilos dinámicos deben aplicarse por CSSOM/refs y las clases CSS viven en `globals.css`. `next.config.mjs` mantiene las cabeceras estáticas de seguridad.

## ADR-004 — Venta atómica mediante RPC `registrar_venta`
- **Contexto:** una venta descuenta stock de varios productos y registra cabecera e ítems; hacerlo con múltiples llamadas desde el navegador permite inconsistencias y carreras.
- **Decisión:** función `powergym.registrar_venta(p_items jsonb, p_miembro_id uuid, p_metodo_pago text, p_descuento numeric)` `SECURITY DEFINER` con `search_path` fijo que valida `is_staff()`, verifica stock, inserta `ventas` + `venta_items`, descuenta stock y devuelve el ID de la venta. `EXECUTE` revocado de `public`/`anon` y concedido solo a `authenticated`.
- **Consecuencias:** la operación es atómica y auditable; los precios se leen de la base de datos, no se confía en el precio enviado por el cliente.

## ADR-005 — Pruebas, CI y verificación de producción
- **Contexto:** se busca paridad con Barbería El Corte (Playbook v2).
- **Decisión:** Vitest + Testing Library para lógica/componentes/contratos; Playwright + axe para E2E y accesibilidad con Supabase simulado; PostgreSQL 17 local/CI con `local_auth_stub.sql` y `rls_isolation.sql`; CI con lint, tipos, secretos, audit, SBOM, tests, build, presupuesto y E2E; CodeQL y Dependabot; `check:prod` y monitor cada 30 minutos.
- **Consecuencias:** cada cambio relevante exige evidencia local y CI antes de integrar. El deploy y las migraciones remotas requieren aprobación humana cuando tocan datos productivos.
